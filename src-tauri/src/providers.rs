use std::{future::Future, pin::Pin};
use serde::Serialize;

/// The only providers currently in Vynora's product scope.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ProviderId {
    Spotify,
    VkMusic,
    YandexMusic,
    SoundCloud,
    YouTubeMusic,
}

#[derive(Debug, Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderCapabilities {
    pub account_linking: bool,
    pub catalog_search: bool,
    pub playback: bool,
    pub playback_control: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderInfo {
    pub id: ProviderId,
    pub name: &'static str,
    pub status: &'static str,
    pub capabilities: ProviderCapabilities,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrackMetadata {
    pub provider: ProviderId,
    pub provider_track_id: String,
    pub title: String,
    pub artists: Vec<String>,
    pub album: Option<String>,
    pub duration_ms: Option<u64>,
    pub artwork_url: Option<String>,
    pub external_url: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProviderError {
    pub code: &'static str,
    pub message: String,
}

pub type ProviderFuture<'a, T> =
    Pin<Box<dyn Future<Output = Result<T, ProviderError>> + Send + 'a>>;

/// Common contract implemented by official provider adapters.
/// Adapters must use documented provider APIs and respect playback/region/account limits.
pub trait MusicProvider: Send + Sync {
    fn id(&self) -> ProviderId;
    fn capabilities(&self) -> ProviderCapabilities;

    fn search<'a>(&'a self, _query: &'a str) -> ProviderFuture<'a, Vec<TrackMetadata>> {
        Box::pin(async {
            Err(ProviderError {
                code: "not_implemented",
                message: "This provider adapter is not implemented yet.".to_string(),
            })
        })
    }
}

/// Public capability/status registry for the Platforms screen.
#[tauri::command]
pub fn list_music_providers() -> Vec<ProviderInfo> {
    let not_ready = ProviderCapabilities {
        account_linking: false,
        catalog_search: false,
        playback: false,
        playback_control: false,
    };

    [
        (ProviderId::Spotify, "Spotify"),
        (ProviderId::VkMusic, "VK Музыка"),
        (ProviderId::YandexMusic, "Яндекс Музыка"),
        (ProviderId::SoundCloud, "SoundCloud"),
        (ProviderId::YouTubeMusic, "YouTube Music"),
    ]
    .into_iter()
    .map(|(id, name)| ProviderInfo {
        id,
        name,
        status: "planned",
        capabilities: not_ready,
    })
    .collect()
}
