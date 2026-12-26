use std::{fs::File, path::Path, sync::Mutex, time::Duration};
use rodio::{Decoder, DeviceSinkBuilder, Player, Source};
use serde::Serialize;
use tauri::State;

pub struct AudioEngine {
    device: Option<rodio::MixerDeviceSink>,
    player: Option<Player>,
    current_path: Option<String>,
    duration_ms: u64,
    volume: f32,
}

impl Default for AudioEngine {
    fn default() -> Self {
        Self { device: None, player: None, current_path: None, duration_ms: 0, volume: 0.72 }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaybackState {
    position_ms: u64,
    duration_ms: u64,
    is_playing: bool,
    finished: bool,
    current_path: Option<String>,
}

#[tauri::command]
pub fn play_track(path: String, engine: State<'_, Mutex<AudioEngine>>) -> Result<u64, String> {
    let file = File::open(Path::new(&path)).map_err(|e| format!("Cannot open audio file: {e}"))?;
    let decoder = Decoder::try_from(file).map_err(|e| format!("Unsupported or damaged audio file: {e}"))?;
    let duration_ms = decoder.total_duration().map(|d| d.as_millis() as u64).unwrap_or(0);
    let mut engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    if engine.device.is_none() {
        engine.device = Some(DeviceSinkBuilder::open_default_sink().map_err(|e| format!("Cannot open audio output: {e}"))?);
    }
    engine.player = None;
    let volume = engine.volume;
    let mixer = engine.device.as_ref().expect("audio device was initialized").mixer();
    let player = Player::connect_new(mixer);
    player.set_volume(volume);
    player.append(decoder);
    engine.player = Some(player);
    engine.current_path = Some(path);
    engine.duration_ms = duration_ms;
    Ok(duration_ms)
}

#[tauri::command]
pub fn pause_track(engine: State<'_, Mutex<AudioEngine>>) -> Result<(), String> {
    let engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    if let Some(player) = &engine.player { player.pause(); }
    Ok(())
}
#[tauri::command]
pub fn resume_track(engine: State<'_, Mutex<AudioEngine>>) -> Result<(), String> {
    let engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    if let Some(player) = &engine.player { player.play(); }
    Ok(())
}
#[tauri::command]
pub fn stop_track(engine: State<'_, Mutex<AudioEngine>>) -> Result<(), String> {
    let mut engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    engine.player = None; engine.current_path = None; engine.duration_ms = 0; Ok(())
}
#[tauri::command]
pub fn seek_track(position_ms: u64, engine: State<'_, Mutex<AudioEngine>>) -> Result<(), String> {
    let engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    let player = engine.player.as_ref().ok_or_else(|| "No track is loaded".to_string())?;
    player.try_seek(Duration::from_millis(position_ms)).map_err(|e| format!("Seeking is not supported: {e}"))
}
#[tauri::command]
pub fn set_volume(volume: f32, engine: State<'_, Mutex<AudioEngine>>) -> Result<(), String> {
    let mut engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    engine.volume = volume.clamp(0.0, 1.0);
    let volume = engine.volume;
    if let Some(player) = &engine.player { player.set_volume(volume); }
    Ok(())
}
#[tauri::command]
pub fn get_playback_state(engine: State<'_, Mutex<AudioEngine>>) -> Result<PlaybackState, String> {
    let engine = engine.lock().map_err(|_| "Audio engine is unavailable".to_string())?;
    let position_ms = engine.player.as_ref().map(|p| p.get_pos().as_millis() as u64).unwrap_or(0);
    let finished = engine.player.as_ref().is_some_and(|p| p.empty()) && engine.current_path.is_some();
    let is_playing = engine.player.as_ref().is_some_and(|p| !p.is_paused() && !p.empty());
    Ok(PlaybackState { position_ms, duration_ms: engine.duration_ms, is_playing, finished, current_path: engine.current_path.clone() })
}