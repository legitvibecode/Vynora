# Vynora

**Your music. Your rules.** 💜

Vynora is an open-source Windows music player built around a purple Liquid Glass interface, a local-first library, and optional integrations you control.

> Development version: **0.7.0**. This is an early development build, not a finished multi-platform streaming client.

## Included in 0.7.0

- Rust desktop core using Tauri 2.
- Local audio playback using Rodio and Symphonia.
- Native file picker for MP3, FLAC, WAV, OGG, M4A/AAC and Opus.
- Play, pause, next, previous, seek and volume.
- Local library and favorites.
- Adjustable purple accent color.
- Optional Discord Rich Presence, off by default.
- Windows x64 packaging script producing `vynora-win64.zip`.

## Discord Rich Presence

Create a Discord application, copy its numeric Application ID into Settings, and enable Rich Presence. Discord's desktop app must be running. When enabled, the current title and artist are sent to the local Discord client through IPC. Turning the setting off clears the activity and closes the connection. Vynora does not send this information to a Vynora server.

## Privacy

- No analytics, telemetry, advertising trackers, or remote font loading are included.
- No listening history or local audio files are uploaded by Vynora.
- Discord Rich Presence is optional and disabled by default.
- Future provider integrations must be explicit, use permitted APIs/SDKs/embeds, and document what each provider receives.
- Vynora will not bypass DRM, subscriptions, access controls, or platform restrictions.

A provider integration may communicate with the provider selected by the user. This is separate from hidden Vynora telemetry, which is not part of this project.

## Build on Windows x64

Requirements: Windows 10/11 x64, Node.js 22, Rust stable, Microsoft C++ Build Tools (MSVC), and WebView2 Runtime.

```powershell
npm install
npm run dev:desktop
```

Build the portable Windows ZIP:

```powershell
npm run build:win64
```

The archive contains Vynora.exe, README, and LICENSE. The WebView2 Runtime is required on the target system.

## Current limitations

- 0.7.0 plays local audio files; streaming providers are not implemented yet.
- Track names currently come from file names; embedded tags and cover art will follow.
- The library stores local paths. Moving a file can break its library entry.
- Discord RPC requires a Discord Application ID and the Discord desktop app.

## Releases

Release titles use only the version (starting with `0.7.0`). Windows asset name: `vynora-win64.zip`. Pushing a `0.7.*` tag triggers the Windows release workflow.

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).

**Vynora — Your music. Your rules.**

### Windows ZIP packaging

Run `npm run build:win64` in PowerShell. This invokes `scripts/package-win64.ps1`, builds the native executable and writes `vynora-win64.zip` at the repository root. The release workflow runs the same script for `0.7.*` tags.
