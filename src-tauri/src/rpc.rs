use std::sync::Mutex;
use discord_rich_presence::{activity, DiscordIpc, DiscordIpcClient};
use tauri::State;

#[derive(Default)]
pub struct RpcEngine {
    client: Option<DiscordIpcClient>,
    enabled: bool,
}

#[tauri::command]
pub fn set_discord_rpc(enabled: bool, app_id: Option<String>, rpc: State<'_, Mutex<RpcEngine>>) -> Result<String, String> {
    let mut rpc = rpc.lock().map_err(|_| "Discord RPC state is unavailable".to_string())?;
    if !enabled {
        if let Some(mut client) = rpc.client.take() { let _ = client.clear_activity(); let _ = client.close(); }
        rpc.enabled = false;
        return Ok("Discord Rich Presence is off".to_string());
    }
    let app_id = app_id.unwrap_or_default().trim().to_string();
    if app_id.is_empty() || !app_id.chars().all(|c| c.is_ascii_digit()) {
        return Err("Enter the numeric Application ID from Discord Developer Portal".to_string());
    }
    if let Some(mut old) = rpc.client.take() { let _ = old.clear_activity(); let _ = old.close(); }
    let mut client = DiscordIpcClient::new(&app_id);
    client.connect().map_err(|e| format!("Could not connect to Discord desktop: {e}"))?;
    client.set_activity(activity::Activity::new().details("Vynora is ready").state("Music is one click away"))
        .map_err(|e| format!("Could not publish Discord activity: {e}"))?;
    rpc.client = Some(client);
    rpc.enabled = true;
    Ok("Discord Rich Presence connected".to_string())
}

#[tauri::command]
pub fn update_discord_rpc(title: String, artist: String, playing: bool, rpc: State<'_, Mutex<RpcEngine>>) -> Result<(), String> {
    let mut rpc = rpc.lock().map_err(|_| "Discord RPC state is unavailable".to_string())?;
    if !rpc.enabled { return Ok(()); }
    let client = rpc.client.as_mut().ok_or_else(|| "Discord RPC is not connected".to_string())?;
    let title: String = title.chars().take(120).collect();
    let artist: String = artist.chars().take(120).collect();
    let state = if playing { format!("{} · Listening", artist) } else { format!("{} · Paused", artist) };
    client.set_activity(activity::Activity::new()
        .details(if title.is_empty() { "Browsing music" } else { &title })
        .state(if artist.is_empty() { "Vynora" } else { &state }))
        .map_err(|e| format!("Could not update Discord activity: {e}"))
}