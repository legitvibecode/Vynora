mod audio;
mod rpc;
mod providers;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .manage(Mutex::new(audio::AudioEngine::default()))
        .manage(Mutex::new(rpc::RpcEngine::default()))
        .invoke_handler(tauri::generate_handler![
            audio::play_track, audio::pause_track, audio::resume_track, audio::stop_track,
            audio::seek_track, audio::set_volume, audio::get_playback_state,
            rpc::set_discord_rpc, rpc::update_discord_rpc,
            providers::list_music_providers
        ])
        .run(tauri::generate_context!())
        .expect("Vynora failed to start");
}