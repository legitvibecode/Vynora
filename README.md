# Vynora

**Your music. Your rules.** 💜

An open-source Windows music player with a purple Liquid Glass interface, a local-first library, and optional integrations you control.

[English](#english) · [Русский](#русский)

---

## English

### What is Vynora?

Vynora brings your local music into one customizable desktop player. The first development milestone focuses on reliable local playback, a clean Liquid Glass interface, privacy, and an extensible foundation for future music-provider integrations.

### Version 0.7.0

- Rust desktop core powered by Tauri 2.
- Local audio playback using Rodio and Symphonia.
- Native file picker for MP3, FLAC, WAV, OGG, M4A/AAC, and Opus.
- Play, pause, next, previous, seek, and volume controls.
- Local library and favorites.
- Adjustable purple accent color.
- Optional Discord Rich Presence, disabled by default.
- Automatic English/Russian interface language based only on the operating-system locale.

### Language detection and privacy

At startup, Vynora reads **only the operating-system locale** to choose the interface language:
- Russian system locale → Russian interface.
- Any other locale → English interface.

The app uses Tauri's OS plugin with the single permission `os:allow-locale`. It does not request the plugin's broad `os:default` permission set and does not read the computer name, OS version, device model, or other system details for language selection. The locale is used locally and is not sent to Vynora or any server. There is no manual language selector; the operating-system locale determines the interface language.

Vynora follows a **zero-telemetry, no-tracking** approach:

- Vynora does not collect or transmit usage analytics, diagnostics, advertising identifiers, or personal profile data to the developer.
- There are no Vynora user accounts and no Vynora-operated user-data servers.
- The music library, favorites, and preferences are stored locally. Any future nickname and avatar settings will also remain local to the device.
- No advertising trackers or remotely loaded fonts are included.

Optional integrations are separate: when Discord Rich Presence is enabled, the current track information is sent directly to the local Discord desktop app, and Discord may process it under its own terms. Future music-provider integrations may send the information needed for the feature directly to the selected provider; this will be disclosed before use. Vynora does not receive this information.

See [Privacy](PRIVACY.md) for the full project privacy statement.

### Discord Rich Presence

Discord Rich Presence is optional and off by default. To use it, enter your Discord Application ID in Settings and enable the feature. When enabled, the current track title and artist are sent through local IPC to the Discord desktop app. Disabling the feature clears the activity and closes the connection. Vynora does not send this information to a Vynora server.

### Music providers

Streaming-provider integrations are not implemented yet. Future integrations will use officially supported APIs, SDKs, or embeds and will explain what data is shared with the selected provider. Vynora will not bypass DRM, subscriptions, or access controls.

### Build on Windows x64

Requirements: Windows 10/11 x64, Node.js 22, Rust stable (1.94 or newer), Microsoft C++ Build Tools (MSVC), and the Microsoft Edge WebView2 Runtime.

```powershell
npm install
npm run dev:desktop
```

Create the Windows ZIP:

```powershell
npm run build:win64
```

The packaging script creates `vynora-win64.zip` containing the built `Vynora.exe` and documentation. WebView2 Runtime is required on the target PC.

### License

GNU General Public License v3.0. See [LICENSE](LICENSE).

---

## Русский

### Что такое Vynora?

Vynora собирает локальную музыку в одном настраиваемом настольном плеере. Первая версия разработки сосредоточена на локальном воспроизведении, интерфейсе Liquid Glass, приватности и основе для будущих интеграций с музыкальными площадками.

### Версия 0.7.0

- Настольное ядро на Rust и Tauri 2.
- Локальное воспроизведение на Rodio и Symphonia.
- Встроенный выбор аудиофайлов: MP3, FLAC, WAV, OGG, M4A/AAC и Opus.
- Управление воспроизведением, переключение треков, перемотка и громкость.
- Локальная медиатека и избранное.
- Настройка фиолетового акцентного цвета.
- Необязательный Discord Rich Presence, выключенный по умолчанию.
- Автоматический выбор русского или английского интерфейса только по языку операционной системы.

### Определение языка и приватность

При запуске Vynora считывает **только системную локаль**, чтобы выбрать язык интерфейса:
- Русская системная локаль → русский интерфейс.
- Любая другая локаль → английский интерфейс.

Для этого используется OS-плагин Tauri с единственным разрешением `os:allow-locale`. Приложение не запрашивает широкое разрешение `os:default` и не считывает имя компьютера, версию ОС, модель устройства или другие системные сведения для выбора языка. Локаль используется только внутри приложения и никуда не отправляется. Ручного переключателя языка нет: язык интерфейса определяется системной локалью.

Vynora придерживается принципов **Zero Telemetry и No Tracking**:

- Vynora не собирает и не отправляет разработчику аналитику использования, диагностические данные, рекламные идентификаторы или данные локального профиля.
- В Vynora нет пользовательских аккаунтов и собственных серверов для хранения пользовательских данных.
- Медиатека, избранное, настройки, никнейм и аватар хранятся локально на устройстве.
- В приложении нет рекламных трекеров и удалённой загрузки шрифтов.

Необязательные интеграции работают отдельно: при включённом Discord Rich Presence сведения о текущем треке передаются локальному настольному приложению Discord, которое может обрабатывать их по собственным правилам. Будущие интеграции с музыкальными площадками могут напрямую передавать выбранному сервису данные, необходимые для работы функции; это будет объяснено до её использования. Vynora не получает эти сведения.

Полное описание приведено в документе [Privacy](PRIVACY.md).

### Discord Rich Presence

Discord Rich Presence — необязательная функция, выключенная по умолчанию. Чтобы включить её, введи Discord Application ID в настройках. При включении название текущего трека и исполнитель передаются через локальный IPC настольному приложению Discord. При отключении активность очищается, соединение закрывается. Vynora не отправляет эти сведения на собственные серверы.

### Музыкальные площадки

Интеграции со стриминговыми площадками пока не реализованы. В будущем будут использоваться официально поддерживаемые API, SDK или встроенные плееры с объяснением того, какие данные получает выбранный сервис. Vynora не будет обходить DRM, подписки или ограничения доступа.

### Сборка для Windows x64

Требования: Windows 10/11 x64, Node.js 22, Rust stable (1.94 или новее), Microsoft C++ Build Tools (MSVC) и Microsoft Edge WebView2 Runtime.

```powershell
npm install
npm run dev:desktop
```

Создание Windows ZIP:

```powershell
npm run build:win64
```

Скрипт сборки создаёт `vynora-win64.zip` с готовым `Vynora.exe` и документацией. На компьютере, где запускается программа, требуется WebView2 Runtime.

### Лицензия

GNU General Public License v3.0. См. [LICENSE](LICENSE).

---

**Vynora — твоя музыка, твои правила.** 💜
