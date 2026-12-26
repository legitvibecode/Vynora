# Vynora

**Your music. Your rules.** 💜

Vynora is an open-source, portable music player concept built around a customizable purple Liquid Glass interface, local playback, and user-controlled music integrations.

> Current development version: **0.7.0** — early development. Features and integrations are still being built.

## What is in 0.7.0

- Purple Liquid Glass-inspired desktop interface.
- Local audio import and playback.
- Basic playback controls, seeking, and volume.
- Initial library view.
- Appearance accent customization.
- Tauri 2 + React + TypeScript foundation.
- No analytics or telemetry code included.

## Privacy principles

- No hidden telemetry, analytics, advertising trackers, or remote font dependencies.
- No listening-history uploads.
- Network connections should only be introduced when required for a user-requested feature, such as a music provider integration or an explicit update check.
- Provider authentication must be explicit and documented.
- Credentials and tokens must not be logged or committed.
- Privacy claims must be verifiable from the source code.

Vynora aims to keep personal music and settings on the user's device. A future integration may communicate with its selected provider; each such connection will be documented before it is introduced.

## Music providers

Vynora is being designed around independent provider integrations. Each provider must use an officially supported API, SDK, embed, or other permitted playback method. Provider availability, account requirements, and playback capabilities depend on that service.

Vynora will not bypass DRM, subscriptions, access controls, or platform restrictions.

## Development

Requirements:
- Node.js 20.19+ (or a compatible newer release)
- npm
- Rust stable
- Tauri 2 prerequisites for your operating system

Install dependencies:

```bash
npm install
```

Run the desktop development build:

```bash
npm run tauri dev
```

Build the frontend:

```bash
npm run build
```

## Project status

Vynora 0.7.0 is an early foundation, not a finished music aggregator. Local playback and the initial interface are the first milestone. Provider integrations, persistent library management, portable Windows packaging, and expanded customization will follow.

## License

Vynora is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).

---

**Vynora — Your music. Your rules.**