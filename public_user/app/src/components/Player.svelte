<script>
  import { onMount, onDestroy } from 'svelte';
  import { currentTrack, isPlaying, duration, currentTime, volume, token } from '../stores.js';

  let audio = null;
  let seekValue = 0;
  let isMuted = false;
  let prevVolume = 0.8;

  // Subscribe to store changes to keep HTML5 Audio in sync
  const unsubscribeTrack = currentTrack.subscribe(async (track) => {
    if (!track) return;
    
    // Save to localStorage
    localStorage.setItem('vibe_current', JSON.stringify(track));

    try {
      // Fetch the authenticated/stream URL from backend (logging history if token exists)
      const headers = {};
      if ($token) {
        headers['Authorization'] = `Bearer ${$token}`;
      }
      
      const res = await fetch(`http://localhost:4000/api/episodes/${track.id}/stream`, { headers });
      const body = await res.json();
      
      if (audio) {
        audio.pause();
        audio.src = body.audio_url;
        audio.load();
      } else {
        createAudioElement(body.audio_url);
      }
      
      audio.play();
      isPlaying.set(true);
    } catch (e) {
      console.error('Playback setup failed:', e);
    }
  });

  const unsubscribePlaying = isPlaying.subscribe(playing => {
    if (!audio) return;
    if (playing) {
      audio.play().catch(() => isPlaying.set(false));
    } else {
      audio.pause();
    }
  });

  const unsubscribeVolume = volume.subscribe(v => {
    if (!audio) return;
    audio.volume = v;
  });

  function createAudioElement(url) {
    audio = new Audio(url);
    audio.volume = $volume;
    
    audio.addEventListener('loadedmetadata', () => {
      duration.set(audio.duration);
    });
    
    audio.addEventListener('timeupdate', () => {
      currentTime.set(audio.currentTime);
      seekValue = audio.currentTime;
    });
    
    audio.addEventListener('ended', () => {
      isPlaying.set(false);
      currentTime.set(0);
    });
  }

  function handlePlayPause() {
    if (!$currentTrack) return;
    isPlaying.update(p => !p);
  }

  function handleSeek(e) {
    if (!audio) return;
    const targetTime = parseFloat(e.target.value);
    audio.currentTime = targetTime;
    currentTime.set(targetTime);
  }

  function skipForward() {
    if (!audio) return;
    audio.currentTime = Math.min(audio.duration, audio.currentTime + 30);
  }

  function skipBackward() {
    if (!audio) return;
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  }

  function toggleMute() {
    if (isMuted) {
      volume.set(prevVolume);
      isMuted = false;
    } else {
      prevVolume = $volume;
      volume.set(0);
      isMuted = true;
    }
  }

  function formatTime(sec) {
    if (isNaN(sec) || sec === null) return '0:00';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  onMount(() => {
    // Restore last track if saved in localStorage
    const saved = localStorage.getItem('vibe_current');
    if (saved) {
      try {
        const t = JSON.parse(saved);
        currentTrack.set(t);
        // Initially paused to not startle user
        isPlaying.set(false);
      } catch(e){}
    }
  });

  onDestroy(() => {
    unsubscribeTrack();
    unsubscribePlaying();
    unsubscribeVolume();
    if (audio) {
      audio.pause();
      audio.src = '';
    }
  });
</script>

{#if $currentTrack}
  <div class="persistent-player">
    <!-- Left Pane: Artwork & Titles -->
    <div class="player-left">
      <img src={$currentTrack.artwork || 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=100'} alt="artwork" class="player-art" />
      <div class="player-details">
        <span class="player-title">{$currentTrack.title}</span>
        <span class="player-subtitle">{$currentTrack.podcast_title || 'Podcast Show'}</span>
      </div>
    </div>

    <!-- Center Pane: Controls & Progress bar -->
    <div class="player-center">
      <div class="playback-controls">
        <button class="control-btn" on:click={skipBackward} title="Skip back 10s">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <polyline points="3 3 3 8 8 8"/>
            <text x="7" y="15" font-size="8" font-weight="bold" fill="currentColor">10</text>
          </svg>
        </button>

        <button class="play-pause-circle" on:click={handlePlayPause}>
          {#if $isPlaying}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          {:else}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="transform: translate(2px, 0);"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          {/if}
        </button>

        <button class="control-btn" on:click={skipForward} title="Skip forward 30s">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
            <polyline points="21 3 21 8 16 8"/>
            <text x="9" y="15" font-size="8" font-weight="bold" fill="currentColor">30</text>
          </svg>
        </button>
      </div>

      <div class="progress-bar-container">
        <span class="time-stamp">{formatTime($currentTime)}</span>
        <input 
          type="range" 
          min="0" 
          max={$duration || 100} 
          value={seekValue} 
          on:input={handleSeek}
          class="progress-slider"
        />
        <span class="time-stamp">{formatTime($duration)}</span>
      </div>
    </div>

    <!-- Right Pane: Volume control -->
    <div class="player-right">
      <button class="volume-btn" on:click={toggleMute}>
        {#if isMuted || $volume === 0}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="1" x2="23" y1="1" y2="23"/><path d="M9 9v6a3 3 0 0 0 3 3h1.586l4.707 4.707A1 1 0 0 0 20 22V4a1 1 0 0 0-1.707-.707L13.586 8H12a3 3 0 0 0-3 1z"/></svg>
        {:else if $volume < 0.4}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
        {:else}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
        {/if}
      </button>
      <input 
        type="range" 
        min="0" 
        max="1" 
        step="0.01" 
        bind:value={$volume}
        class="volume-slider"
      />
    </div>
  </div>
{/if}

<style>
  .persistent-player {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: 90px;
    background-color: #0b0b0b;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2rem;
    z-index: 100;
  }

  /* Left details block */
  .player-left {
    display: flex;
    align-items: center;
    gap: 1rem;
    width: 30%;
  }

  .player-art {
    width: 56px;
    height: 56px;
    border-radius: 6px;
    object-fit: cover;
    background-color: #222;
  }

  .player-details {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .player-title {
    font-size: 0.92rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #fff;
  }

  .player-subtitle {
    font-size: 0.8rem;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Center Controls Block */
  .player-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: 40%;
  }

  .playback-controls {
    display: flex;
    align-items: center;
    gap: 1.5rem;
  }

  .control-btn {
    color: var(--text-secondary);
  }

  .control-btn:hover {
    color: var(--text-primary);
  }

  .play-pause-circle {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background-color: var(--accent-light);
    color: #000;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .play-pause-circle:hover {
    background-color: var(--accent-white);
    transform: scale(1.05);
  }

  .progress-bar-container {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
  }

  .time-stamp {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-family: monospace;
    width: 32px;
    text-align: center;
  }

  .progress-slider {
    flex: 1;
    height: 4px;
    -webkit-appearance: none;
    background: #333;
    border-radius: 2px;
    outline: none;
    cursor: pointer;
  }

  .progress-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--accent-light);
    cursor: pointer;
    transition: background 0.15s;
  }

  .progress-slider::-webkit-slider-thumb:hover {
    background: #fff;
  }

  /* Right Volume Block */
  .player-right {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    justify-content: flex-end;
    width: 30%;
  }

  .volume-btn {
    color: var(--text-secondary);
  }

  .volume-btn:hover {
    color: #fff;
  }

  .volume-slider {
    width: 100px;
    height: 4px;
    -webkit-appearance: none;
    background: #333;
    border-radius: 2px;
    outline: none;
  }

  .volume-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--accent-light);
    cursor: pointer;
  }
</style>
