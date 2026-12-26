import { useEffect, useRef, useState } from "react";
import {
  AudioLines, Disc3, Headphones, Heart, Home, ListMusic, Music2,
  Pause, Play, Plus, Search, Settings2, SkipBack, SkipForward,
  SlidersHorizontal, Volume2, Waves, X, Upload, Radio, ShieldCheck
} from "lucide-react";

type Track = {
  id: string;
  name: string;
  artist: string;
  url: string;
  file: File;
};

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};

export default function App() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("Home");
  const [showSettings, setShowSettings] = useState(false);
  const [accent, setAccent] = useState("#b78aff");
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const activeTrack = tracks[current];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    audio.src = activeTrack.url;
    audio.load();
    if (playing) void audio.play().catch(() => setPlaying(false));
    return () => audio.pause();
  }, [activeTrack]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
  }, [accent]);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const audioFiles = Array.from(files).filter(file =>
      file.type.startsWith("audio/") || /\.(mp3|wav|flac|ogg|m4a|aac|opus)$/i.test(file.name)
    );
    const added = audioFiles.map(file => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      name: file.name.replace(/\.[^.]+$/, ""),
      artist: "Local file",
      url: URL.createObjectURL(file),
      file
    }));
    setTracks(previous => [...previous, ...added]);
    if (tracks.length === 0 && added.length > 0) {
      setCurrent(0);
      setPlaying(true);
    }
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) {
      fileRef.current?.click();
      return;
    }
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); }
      catch { setPlaying(false); }
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const selectTrack = (index: number) => {
    setCurrent(index);
    setPlaying(true);
  };

  const nextTrack = () => {
    if (tracks.length) selectTrack((current + 1) % tracks.length);
  };

  const previousTrack = () => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    if (tracks.length) selectTrack((current - 1 + tracks.length) % tracks.length);
  };

  const visibleTracks = tracks.filter(track =>
    `${track.name} ${track.artist}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <aside className="sidebar glass">
        <div className="brand">
          <div className="brand-mark"><AudioLines size={22} /></div>
          <span>vynora</span>
          <span className="version">0.7.0</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {[
            { name: "Home", icon: Home },
            { name: "Your library", icon: Disc3 },
            { name: "Playlists", icon: ListMusic },
            { name: "Favorites", icon: Heart }
          ].map(item => (
            <button key={item.name} className={section === item.name ? "nav-item active" : "nav-item"} onClick={() => setSection(item.name)}>
              <item.icon size={18} /><span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="nav-label platform-label">YOUR PLATFORMS</div>
        <div className="platform-empty">
          <div className="platform-icon"><Radio size={18} /></div>
          <div><strong>No platforms yet</strong><span>Connect services you use</span></div>
        </div>
        <button className="connect-button" onClick={() => setSection("Platforms")}><Plus size={16} /> Connect a platform</button>

        <div className="sidebar-bottom">
          <div className="privacy-note"><ShieldCheck size={17} /><span><b>Private by design</b><small>No analytics. No tracking.</small></span></div>
          <button className="nav-item settings-link" onClick={() => setShowSettings(true)}><Settings2 size={18} /> Settings</button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb"><span>Vynora</span><span className="slash">/</span><b>{section}</b></div>
          <div className="top-actions">
            <label className="search-box"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your library" /></label>
            <button className="icon-button" title="Settings" onClick={() => setShowSettings(true)}><SlidersHorizontal size={18} /></button>
            <div className="avatar">V</div>
          </div>
        </header>

        {section === "Platforms" ? (
          <div className="content-area">
            <div className="eyebrow"><Waves size={14} /> YOUR MUSIC ECOSYSTEM</div>
            <h1>Bring your music <span>together.</span></h1>
            <p className="page-subtitle">Choose the services you want in your Vynora workspace.</p>
            <div className="platform-coming glass">
              <div className="coming-icon"><Radio size={24} /></div>
              <div><h3>Platform integrations are being built</h3><p>Vynora will use supported connection methods for each service. Availability depends on each platform's API and playback rules.</p></div>
              <span className="status-pill">IN DEVELOPMENT</span>
            </div>
            <div className="info-card glass"><ShieldCheck size={19} /><p>Vynora does not collect listening history or send analytics. Any future account connection will be explicit and controlled by you.</p></div>
          </div>
        ) : (
          <div className="content-area">
            <div className="hero-card">
              <div className="hero-copy">
                <div className="eyebrow"><Waves size={14} /> YOUR PERSONAL MUSIC SPACE</div>
                <h1>Sound feels<br /><span>better here.</span></h1>
                <p>A calmer place for everything you listen to.</p>
                <button className="primary-button" onClick={() => fileRef.current?.click()}><Plus size={17} /> Add your music</button>
              </div>
              <div className="hero-art">
                <div className="orb orb-back" />
                <div className="orb orb-front"><AudioLines size={66} strokeWidth={1.1} /></div>
                <div className="art-ring ring-one" /><div className="art-ring ring-two" />
                <div className="art-caption">YOUR SOUND / YOUR SPACE</div>
              </div>
              <div className="hero-glow" />
            </div>

            <div className="section-heading">
              <div><span className="eyebrow">YOUR COLLECTION</span><h2>{section === "Home" ? "Recently added" : section}</h2></div>
              <button className="text-button" onClick={() => fileRef.current?.click()}><Upload size={15} /> Import files</button>
            </div>

            {visibleTracks.length === 0 ? (
              <div className="empty-state glass">
                <div className="empty-icon"><Music2 size={25} /></div>
                <h3>Your library is waiting</h3>
                <p>Import audio files from your device to start building your collection.</p>
                <button className="secondary-button" onClick={() => fileRef.current?.click()}><Plus size={16} /> Choose audio files</button>
                <span className="supported-formats">MP3 · FLAC · WAV · OGG · M4A · AAC</span>
              </div>
            ) : (
              <div className="track-list glass">
                {visibleTracks.map(track => {
                  const index = tracks.findIndex(item => item.id === track.id);
                  return <button className={index === current ? "track-row selected" : "track-row"} key={track.id} onClick={() => selectTrack(index)}>
                    <div className="track-art"><Music2 size={17} /></div>
                    <div className="track-info"><b>{track.name}</b><span>{track.artist}</span></div>
                    <span className="track-type">LOCAL AUDIO</span>
                    {index === current && playing ? <AudioLines className="playing-mark" size={17} /> : <Play className="row-play" size={16} />}
                  </button>;
                })}
              </div>
            )}
          </div>
        )}
      </section>

      <footer className="player glass">
        <div className="now-playing">
          <div className="mini-art"><Music2 size={19} /></div>
          <div className="now-info"><b>{activeTrack?.name ?? "Nothing playing yet"}</b><span>{activeTrack?.artist ?? "Choose something to listen to"}</span></div>
          {activeTrack && <Heart size={16} className="subtle-heart" />}
        </div>
        <div className="player-center">
          <div className="player-controls">
            <button className="control-button" onClick={previousTrack} title="Previous"><SkipBack size={18} /></button>
            <button className="play-button" onClick={() => void togglePlayback()} title={playing ? "Pause" : "Play"}>{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
            <button className="control-button" onClick={nextTrack} title="Next"><SkipForward size={18} /></button>
          </div>
          <div className="timeline"><span>{formatTime(progress)}</span><input aria-label="Track position" type="range" min="0" max={duration || 0} value={Math.min(progress, duration || 0)} onChange={event => { const value = Number(event.target.value); setProgress(value); if (audioRef.current) audioRef.current.currentTime = value; }} /><span>{formatTime(duration)}</span></div>
        </div>
        <div className="player-volume"><Volume2 size={18} /><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} /></div>
      </footer>

      {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}>
        <section className="settings-modal glass" onClick={event => event.stopPropagation()}>
          <div className="modal-heading"><div><span className="eyebrow">PERSONALIZE</span><h2>Settings</h2></div><button className="icon-button" onClick={() => setShowSettings(false)}><X size={18} /></button></div>
          <div className="setting-row"><div><b>Accent color</b><span>Choose your Vynora highlight</span></div><div className="color-options">{["#b78aff", "#e39acb", "#8da9ff", "#83d8c0"].map(color => <button key={color} aria-label={`Set accent ${color}`} className={accent === color ? "color-dot chosen" : "color-dot"} style={{ background: color }} onClick={() => setAccent(color)} />)}</div></div>
          <div className="setting-row"><div><b>Privacy</b><span>Analytics and telemetry are not included.</span></div><ShieldCheck size={20} className="privacy-check" /></div>
          <p className="settings-footnote">More appearance and playback settings will arrive as Vynora develops.</p>
        </section>
      </div>}

      <input ref={fileRef} className="hidden-input" type="file" accept="audio/*,.flac,.opus" multiple onChange={event => addFiles(event.target.files)} />
      <audio ref={audioRef} onTimeUpdate={event => setProgress(event.currentTarget.currentTime)} onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onEnded={nextTrack} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    </main>
  );
}