import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import {
  AudioLines, Disc3, Heart, Home, ListMusic, Music2, Pause, Play,
  Plus, Search, Settings2, SkipBack, SkipForward, SlidersHorizontal,
  Volume2, Waves, X, Upload, Radio, ShieldCheck, FolderOpen, Headphones
} from "lucide-react";

type Track = { id: string; path: string; title: string; artist: string; favorite: boolean };
type Playback = { positionMs: number; durationMs: number; isPlaying: boolean; finished: boolean };
type Preferences = { accent: string; volume: number; discordEnabled: boolean; discordAppId: string };
const PREF_KEY = "vynora.preferences.v1";
const LIB_KEY = "vynora.library.v1";
const DEFAULT_PREFS: Preferences = { accent: "#b78aff", volume: 0.72, discordEnabled: false, discordAppId: "" };
const ACCENTS = ["#b78aff", "#e39acb", "#8da9ff", "#83d8c0", "#f0b879"];
const desktop = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
const time = (ms: number) => { const s = Math.floor(Math.max(0, ms) / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const localName = (path: string) => path.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") || "Unknown track";

export default function App() {
  const [tracks, setTracks] = useState<Track[]>(() => { try { return JSON.parse(localStorage.getItem(LIB_KEY) || "[]") as Track[]; } catch { return []; } });
  const [prefs, setPrefs] = useState<Preferences>(() => { try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREF_KEY) || "{}") }; } catch { return DEFAULT_PREFS; } });
  const [current, setCurrent] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("Home");
  const [settings, setSettings] = useState(false);
  const [rpcStatus, setRpcStatus] = useState("Discord Rich Presence is off");
  const [error, setError] = useState("");
  const track = tracks.find(x => x.id === current) || null;
  const visible = useMemo(() => (section === "Favorites" ? tracks.filter(x => x.favorite) : tracks).filter(x => (x.title + " " + x.artist).toLowerCase().includes(query.toLowerCase())), [tracks, section, query]);

  useEffect(() => { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); document.documentElement.style.setProperty("--accent", prefs.accent); }, [prefs]);
  useEffect(() => { localStorage.setItem(LIB_KEY, JSON.stringify(tracks)); }, [tracks]);
  useEffect(() => { if (desktop()) void invoke("set_volume", { volume: prefs.volume }).catch(() => undefined); }, []);
  useEffect(() => {
    if (!desktop() || !prefs.discordEnabled || !prefs.discordAppId) return;
    void invoke<string>("set_discord_rpc", { enabled: true, appId: prefs.discordAppId }).then(setRpcStatus).catch(e => { setRpcStatus(String(e)); setPrefs(p => ({ ...p, discordEnabled: false })); });
  }, []);
  useEffect(() => {
    if (!desktop() || !prefs.discordEnabled) return;
    void invoke("update_discord_rpc", { title: track?.title || "Browsing music", artist: track?.artist || "Vynora", playing: Boolean(playing && track) }).catch(e => setRpcStatus(String(e)));
  }, [current, playing, prefs.discordEnabled]);

  useEffect(() => {
    if (!desktop()) return;
    let active = true;
    const poll = async () => {
      try {
        const s = await invoke<Playback>("get_playback_state");
        if (!active) return;
        setPosition(s.positionMs); setDuration(s.durationMs); setPlaying(s.isPlaying);
        if (s.finished) {
          const i = tracks.findIndex(x => x.id === current);
          if (i >= 0 && i < tracks.length - 1) void play(tracks[i + 1]);
          else void invoke("stop_track");
        }
      } catch { /* Player is idle. */ }
    };
    const id = window.setInterval(() => { void poll(); }, 500);
    return () => { active = false; window.clearInterval(id); };
  }, [tracks, current]);

  const patch = (p: Partial<Preferences>) => setPrefs(v => ({ ...v, ...p }));
  const play = async (item: Track) => {
    if (!desktop()) { setError("Run Vynora as the desktop app to use the native Rust audio engine."); return; }
    try { setError(""); const ms = await invoke<number>("play_track", { path: item.path }); setCurrent(item.id); setDuration(ms); setPosition(0); setPlaying(true); }
    catch (e) { setError(String(e)); setPlaying(false); }
  };
  const importMusic = async () => {
    if (!desktop()) { setError("The native file picker is available in the Windows desktop build."); return; }
    try {
      const selection = await open({ multiple: true, title: "Add music to Vynora", filters: [{ name: "Audio", extensions: ["mp3", "flac", "wav", "ogg", "m4a", "aac", "opus"] }] });
      if (!selection) return;
      const paths = Array.isArray(selection) ? selection : [selection];
      const known = new Set(tracks.map(x => x.path.toLowerCase()));
      const added = paths.filter(p => !known.has(p.toLowerCase())).map(p => ({ id: p, path: p, title: localName(p), artist: "Local file", favorite: false }));
      if (added.length) { setTracks(old => [...old, ...added]); setSection("Library"); if (!current) void play(added[0]); }
    } catch (e) { setError(String(e)); }
  };
  const toggle = async () => {
    if (!track) { await importMusic(); return; }
    try { await invoke(playing ? "pause_track" : "resume_track"); setPlaying(!playing); } catch (e) { setError(String(e)); }
  };
  const move = (delta: number) => {
    if (!tracks.length) return;
    const i = tracks.findIndex(x => x.id === current);
    void play(tracks[(Math.max(0, i) + delta + tracks.length) % tracks.length]);
  };
  const volume = (v: number) => { patch({ volume: v }); if (desktop()) void invoke("set_volume", { volume: v }).catch(e => setError(String(e))); };
  const toggleRpc = async () => {
    if (!desktop()) { setRpcStatus("Discord RPC is available in the desktop app."); return; }
    const enabled = !prefs.discordEnabled;
    if (enabled && !/^\d{17,20}$/.test(prefs.discordAppId.trim())) { setRpcStatus("Enter the numeric Discord Application ID first."); return; }
    try {
      const msg = await invoke<string>("set_discord_rpc", { enabled, appId: prefs.discordAppId.trim() || null });
      patch({ discordEnabled: enabled }); setRpcStatus(msg);
    } catch (e) { patch({ discordEnabled: false }); setRpcStatus(String(e)); }
  };
  const seek = async (ms: number) => { setPosition(ms); try { await invoke("seek_track", { positionMs: Math.round(ms) }); } catch (e) { setError(String(e)); } };
  const favorite = (id: string) => setTracks(old => old.map(t => t.id === id ? { ...t, favorite: !t.favorite } : t));
  const nav = [{ name: "Home", icon: Home }, { name: "Library", icon: Disc3 }, { name: "Playlists", icon: ListMusic }, { name: "Favorites", icon: Heart }, { name: "Platforms", icon: Radio }];

  return <main className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <aside className="sidebar glass">
      <div className="brand"><div className="brand-mark"><AudioLines size={22}/></div><span>vynora</span><span className="version">0.7.0</span></div>
      <div className="nav-label">YOUR SPACE</div>
      <nav className="nav-list">{nav.map(n => <button key={n.name} className={section === n.name ? "nav-item active" : "nav-item"} onClick={() => setSection(n.name)}><n.icon size={18}/><span>{n.name}</span>{n.name === "Library" && <small>{tracks.length}</small>}</button>)}</nav>
      <div className="nav-label platform-label">QUICK ACTION</div>
      <button className="connect-button" onClick={() => void importMusic()}><Plus size={16}/> Add local music</button>
      <div className="sidebar-bottom"><div className="privacy-note"><ShieldCheck size={17}/><span><b>Private by design</b><small>No analytics. No tracking.</small></span></div><button className="nav-item settings-link" onClick={() => setSettings(true)}><Settings2 size={18}/> Settings</button></div>
    </aside>
    <section className="main-panel">
      <header className="topbar"><div className="breadcrumb"><span>Vynora</span><span className="slash">/</span><b>{section}</b></div><div className="top-actions"><label className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your library"/></label><button className="icon-button" onClick={() => setSettings(true)}><SlidersHorizontal size={18}/></button><div className="avatar">V</div></div></header>
      {section === "Platforms" ? <div className="content-area"><div className="eyebrow"><Waves size={14}/> YOUR MUSIC ECOSYSTEM</div><h1>One place for <span>your sound.</span></h1><p className="page-subtitle">Connect only the services you choose.</p><div className="platform-coming glass"><div className="coming-icon"><Radio size={24}/></div><div><h3>Provider integrations are in development</h3><p>Vynora will use supported APIs, SDKs and embeds. Availability depends on each service.</p></div><span className="status-pill">IN DEVELOPMENT</span></div><div className="info-card glass"><ShieldCheck size={19}/><p>No DRM, subscription or access-control bypasses. Provider connections will be explicit and documented.</p></div></div> :
      <div className="content-area">
        {section === "Home" && <div className="hero-card"><div className="hero-copy"><div className="eyebrow"><Waves size={14}/> YOUR PERSONAL MUSIC SPACE</div><h1>Music, without<br/><span>the noise.</span></h1><p>Your sound. Your space. Your rules.</p><button className="primary-button" onClick={() => void importMusic()}><Plus size={17}/> Add your music</button></div><div className="hero-art"><div className="orb orb-back"/><div className="orb orb-front"><AudioLines size={64}/></div><div className="art-ring ring-one"/><div className="art-ring ring-two"/></div></div>}
        <div className="section-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h2>{section === "Favorites" ? "Your favorites" : section === "Home" ? "Recently added" : "Music library"}</h2></div><button className="text-button" onClick={() => void importMusic()}><Upload size={15}/> Import files</button></div>
        {visible.length === 0 ? <div className="empty-state glass"><div className="empty-icon"><Music2 size={25}/></div><h3>{section === "Favorites" ? "Nothing saved yet" : "Your library is waiting"}</h3><p>Import audio from your device to start building your collection.</p><button className="secondary-button" onClick={() => void importMusic()}><FolderOpen size={16}/> Choose audio files</button><span className="supported-formats">MP3 · FLAC · WAV · OGG · M4A · AAC</span></div> :
          <div className="track-list glass">{visible.map((t, i) => <div className={t.id === current ? "track-row selected" : "track-row"} key={t.id}><button className="track-main" onClick={() => void play(t)}><div className="track-art"><Music2 size={17}/></div><div className="track-info"><b>{t.title}</b><span>{t.artist}</span></div><span className="track-type">LOCAL AUDIO</span>{t.id === current && playing ? <AudioLines className="playing-mark" size={17}/> : <Play className="row-play" size={16}/>}</button><button className={t.favorite ? "favorite-button saved" : "favorite-button"} onClick={() => favorite(t.id)} title="Toggle favorite"><Heart size={16} fill={t.favorite ? "currentColor" : "none"}/></button><span className="track-index">{String(i + 1).padStart(2, "0")}</span></div>)}</div>}
        {error && <div className="error-banner">{error}<button onClick={() => setError("")}><X size={14}/></button></div>}
      </div>}
    </section>
    <footer className="player glass"><div className="now-playing"><div className="mini-art"><Music2 size={19}/></div><div className="now-info"><b>{track?.title || "Nothing playing yet"}</b><span>{track?.artist || "Choose something to listen to"}</span></div>{track && <button className={track.favorite ? "favorite-button saved" : "favorite-button"} onClick={() => favorite(track.id)}><Heart size={16} fill={track.favorite ? "currentColor" : "none"}/></button>}</div><div className="player-center"><div className="player-controls"><button className="control-button" onClick={() => move(-1)}><SkipBack size={18}/></button><button className="play-button" onClick={() => void toggle()}>{playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}</button><button className="control-button" onClick={() => move(1)}><SkipForward size={18}/></button></div><div className="timeline"><span>{time(position)}</span><input aria-label="Track position" type="range" min="0" max={duration || 0} value={Math.min(position, duration || 0)} onChange={e => void seek(Number(e.target.value))}/><span>{time(duration)}</span></div></div><div className="player-volume"><Volume2 size={18}/><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={prefs.volume} onChange={e => volume(Number(e.target.value))}/></div></footer>
    {settings && <div className="modal-backdrop" onClick={() => setSettings(false)}><section className="settings-modal glass" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">MAKE IT YOURS</span><h2>Settings</h2></div><button className="icon-button" onClick={() => setSettings(false)}><X size={18}/></button></div>
      <div className="settings-section-label">APPEARANCE</div><div className="setting-row"><div><b>Accent color</b><span>Choose your Vynora highlight</span></div><div className="color-options">{ACCENTS.map(c => <button key={c} className={prefs.accent === c ? "color-dot chosen" : "color-dot"} style={{background:c}} onClick={() => patch({accent:c})}/>)}</div></div>
      <div className="setting-row"><div><b>Volume</b><span>{Math.round(prefs.volume * 100)}%</span></div><input type="range" min="0" max="1" step="0.01" value={prefs.volume} onChange={e => volume(Number(e.target.value))}/></div>
      <div className="settings-section-label">DISCORD RICH PRESENCE</div><div className="rpc-intro"><Headphones size={20}/><span><b>Share what you're listening to</b><small>Off by default. When enabled, title and artist are sent to the local Discord app.</small></span></div>
      <div className="setting-row"><div><b>Discord Application ID</b><span>Numeric ID from your Discord developer application</span></div><input className="app-id-input" value={prefs.discordAppId} onChange={e => patch({discordAppId:e.target.value.replace(/\D/g, "").slice(0,20)})} placeholder="Application ID"/></div>
      <div className="rpc-actions"><button className={prefs.discordEnabled ? "rpc-toggle enabled" : "rpc-toggle"} onClick={() => void toggleRpc()}>{prefs.discordEnabled ? "Disable Rich Presence" : "Enable Rich Presence"}</button><span>{rpcStatus}</span></div>
      <p className="settings-footnote">Track title and artist are shared with Discord only when enabled. Vynora has no analytics or telemetry.</p><button className="done-button" onClick={() => setSettings(false)}>Done</button>
    </section></div>}
  </main>;
}