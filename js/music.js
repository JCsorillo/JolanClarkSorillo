export function initMusic() {
  const playlist = document.querySelector("[data-local-playlist]");
  if (!playlist) return;

  const playerUI = playlist.querySelector("[data-player-ui]");
  const tracks = [...playlist.querySelectorAll("[data-src]")];
  if (!playerUI || tracks.length === 0) return;

  const icon = {
    shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5M4 20l5.5-5.5M21 3l-7.5 7.5M14 14l2 2 5 5m0-5v5h-5M4 4l5 5"/></svg>',
    previous: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6l-9 6 9 6z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM15 5h3v14h-3z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 6l9 6-9 6z"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/></svg>',
    repeatOne: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3M12 10v5m-1-4 1-1"/></svg>',
    volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/></svg>',
  };
  playerUI.classList.add("rebuilt-player-container");
  playerUI.innerHTML = `
    <div class="rebuilt-player-top">
      <div class="vinyl-disc-wrapper" data-vinyl aria-hidden="true"><span class="vinyl-center-badge"></span></div>
      <div class="player-track-info">
        <span class="local-player-label">NOW PLAYING</span>
        <strong class="player-track-title" data-player-title>Choose a track</strong>
        <span class="player-track-subtitle" data-player-track-number>Track — of ${tracks.length}</span>
      </div>
      <button class="player-favorite-button" type="button" data-player-favorite aria-label="Choose a track to save" aria-pressed="false" disabled>♡</button>
      <div class="equalizer-wrapper" data-equalizer aria-hidden="true">${"<span class=\"eq-bar\"></span>".repeat(7)}</div>
    </div>
    <div class="player-seekbar-row">
      <span class="player-time-text" data-player-current>0:00</span>
      <input class="player-seekbar" data-player-seek type="range" min="0" max="1000" value="0" aria-label="Seek through track" disabled>
      <span class="player-time-text" data-player-duration>0:00</span>
    </div>
    <div class="player-btn-controls" role="group" aria-label="Music controls">
      <button class="icon-btn-toggle" type="button" data-shuffle-btn aria-label="Shuffle off" aria-pressed="false">${icon.shuffle}</button>
      <button class="player-skip-button" type="button" data-player-previous aria-label="Previous track">${icon.previous}</button>
      <button class="round-btn-main" type="button" data-player-toggle aria-label="Play">${icon.play}</button>
      <button class="player-skip-button" type="button" data-player-next aria-label="Next track">${icon.next}</button>
      <button class="icon-btn-toggle" type="button" data-repeat-btn data-mode="off" aria-label="Repeat off" aria-pressed="false">${icon.repeat}</button>
      <label class="player-volume-control">
        <span class="visually-hidden">Volume</span>
        <span class="player-volume-icon">${icon.volume}</span>
        <input type="range" min="0" max="1" step="0.01" value="0.8" data-player-volume aria-label="Volume">
      </label>
    </div>
    <p class="player-live-status" data-player-status aria-live="polite">Choose a track to start listening.</p>
    <audio data-music-player aria-label="Local music playback" preload="metadata" hidden></audio>
  `;

  const audio = playerUI.querySelector("[data-music-player]");
  const title = playerUI.querySelector("[data-player-title]");
  const trackNumber = playerUI.querySelector("[data-player-track-number]");
  const playButton = playerUI.querySelector("[data-player-toggle]");
  const shuffleButton = playerUI.querySelector("[data-shuffle-btn]");
  const repeatButton = playerUI.querySelector("[data-repeat-btn]");
  const seek = playerUI.querySelector("[data-player-seek]");
  const currentTime = playerUI.querySelector("[data-player-current]");
  const duration = playerUI.querySelector("[data-player-duration]");
  const volume = playerUI.querySelector("[data-player-volume]");
  const vinyl = playerUI.querySelector("[data-vinyl]");
  const equalizer = playerUI.querySelector("[data-equalizer]");
  const status = playerUI.querySelector("[data-player-status]");
  const favoriteButton = playerUI.querySelector("[data-player-favorite]");
  const searchInput = playlist.querySelector("[data-track-search]");
  const favoritesOnlyButton = playlist.querySelector("[data-favorites-only]");
  const favoritesCount = playlist.querySelector("[data-favorites-count]");
  const resultsLabel = playlist.querySelector("[data-track-results]");
  const emptyState = playlist.querySelector("[data-track-empty]");

  const storageKey = "jcs_local_music_player_v2";
  const favoritesStorageKey = "jcs_music_favorites_v1";
  let favorites = new Set();
  try {
    const savedFavorites = JSON.parse(localStorage.getItem(favoritesStorageKey) || "[]");
    if (Array.isArray(savedFavorites)) favorites = new Set(savedFavorites.map(String));
  } catch {
    favorites = new Set();
  }
  let savedState = {};
  try {
    savedState = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem("jcs_local_music_player_v1") || "{}") || {};
  } catch {}
  const savedVolume = Number(savedState.volume);
  volume.value = String(Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : 0.8);
  audio.volume = Number(volume.value);
  let shuffle = Boolean(savedState.shuffle);
  // Playlist repeat is opt-in. Migrate the old default "all" to off.
  let repeatMode = savedState.repeatMode === "one" ? "one" : "off";
  let activeIndex = -1;
  let previousIndex = -1;
  let shuffleQueue = [];
  let pendingSeek = Number.isFinite(Number(savedState.currentTime)) ? Math.max(0, Number(savedState.currentTime)) : 0;
  let lastSavedAt = 0;
  const savePlayerState = () => {
    try { localStorage.setItem(storageKey, JSON.stringify({ index: activeIndex, currentTime: audio.currentTime || 0, volume: audio.volume, shuffle, repeatMode })); } catch {}
  };
  shuffleButton.setAttribute("aria-pressed", String(shuffle));
  shuffleButton.setAttribute("aria-label", `Shuffle ${shuffle ? "on" : "off"}`);
  shuffleButton.classList.toggle("is-active", shuffle);
  repeatButton.dataset.mode = repeatMode;
  repeatButton.innerHTML = repeatMode === "one" ? icon.repeatOne : icon.repeat;
  repeatButton.setAttribute("aria-pressed", String(repeatMode !== "off"));
  repeatButton.setAttribute("aria-label", `Repeat ${repeatMode}`);
  repeatButton.classList.toggle("is-active", repeatMode !== "off");

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  };

  const updateFavoriteButton = () => {
    const activeTrack = activeIndex >= 0 ? tracks[activeIndex] : null;
    const trackId = activeTrack?.dataset.track || "";
    const isFavorite = Boolean(trackId && favorites.has(trackId));
    favoriteButton.disabled = !activeTrack;
    favoriteButton.textContent = isFavorite ? "♥" : "♡";
    favoriteButton.classList.toggle("is-active", isFavorite);
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.setAttribute(
      "aria-label",
      activeTrack
        ? `${isFavorite ? "Remove" : "Add"} ${activeTrack.querySelector(".music-track-name").textContent.trim()} ${isFavorite ? "from" : "to"} favorites`
        : "Choose a track to save"
    );
  };

  const saveFavorites = () => {
    try { localStorage.setItem(favoritesStorageKey, JSON.stringify([...favorites])); } catch {}
  };

  const applyTrackFilters = () => {
    const query = (searchInput?.value || "").trim().toLocaleLowerCase();
    const favoritesOnly = favoritesOnlyButton?.getAttribute("aria-pressed") === "true";
    let visibleCount = 0;
    tracks.forEach((track) => {
      const name = track.querySelector(".music-track-name").textContent.trim().toLocaleLowerCase();
      const matchesQuery = !query || name.includes(query);
      const matchesFavorites = !favoritesOnly || favorites.has(track.dataset.track);
      track.hidden = !(matchesQuery && matchesFavorites);
      if (!track.hidden) visibleCount += 1;
      track.classList.toggle("is-favorite", favorites.has(track.dataset.track));
    });
    if (favoritesCount) favoritesCount.textContent = String(favorites.size);
    if (resultsLabel) resultsLabel.textContent = `${visibleCount} ${visibleCount === 1 ? "track" : "tracks"}`;
    if (emptyState) emptyState.hidden = visibleCount > 0;
    if (favoritesOnlyButton) favoritesOnlyButton.classList.toggle("is-active", favoritesOnly);
    updateFavoriteButton();
  };

  const updateSeekProgress = () => {
    const min = Number(seek.min) || 0;
    const max = Number(seek.max);
    const value = Number(seek.value);
    const progress = max > min ? ((value - min) / (max - min)) * 100 : 0;
    seek.style.setProperty("--seek-progress", `${progress}%`);
  };

  const syncPlaybackState = () => {
    const isPlaying = !audio.paused && !audio.ended;
    playButton.innerHTML = isPlaying ? icon.pause : icon.play;
    playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
    vinyl.classList.toggle("is-spinning", isPlaying);
    equalizer.classList.toggle("is-active", isPlaying);
    playlist.dataset.playing = String(isPlaying);
    if (activeIndex >= 0) {
      const activeTrack = tracks[activeIndex];
      activeTrack.querySelector(".music-track-action").textContent = isPlaying ? "Playing" : "Play";
    }
  };

  const updateMediaSession = () => {
    if (!("mediaSession" in navigator) || activeIndex < 0) return;
    if ("MediaMetadata" in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: tracks[activeIndex].querySelector(".music-track-name").textContent.trim(),
        artist: "Jolan Clark A. Sorillo",
        album: "Jolan’s music collection",
      });
    }
    const handlers = {
      play: () => { void startPlayback(); },
      pause: () => audio.pause(),
      previoustrack: () => playPrevious(),
      nexttrack: () => playNext(),
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Browsers may not implement every Media Session action.
      }
    });
  };

  const startPlayback = () => {
    audio.play().then(() => {
      status.textContent = "Now playing.";
    }).catch((error) => {
      if (error.name !== "AbortError") {
        status.textContent = "Playback could not start. Try pressing play again.";
      }
    });
  };

  const selectTrack = (index, autoplay = true) => {
    if (index < 0 || index >= tracks.length) return;
    if (activeIndex !== index) previousIndex = activeIndex;
    activeIndex = index;
    if (shuffle) {
      if (shuffleQueue.length === 0) refillShuffleQueue();
      else shuffleQueue = shuffleQueue.filter((queuedIndex) => queuedIndex !== index);
    }
    const track = tracks[index];
    tracks.forEach((item, trackIndex) => {
      const selected = trackIndex === activeIndex;
      item.classList.toggle("is-playing", selected);
      item.setAttribute("aria-current", selected ? "true" : "false");
      item.querySelector(".music-track-action").textContent = selected && !audio.paused ? "Playing" : "Play";
    });
    title.textContent = track.querySelector(".music-track-name").textContent.trim();
    trackNumber.textContent = `Track ${index + 1} of ${tracks.length}`;
    updateFavoriteButton();
    audio.dataset.activeTrack = track.dataset.track;
    audio.src = track.dataset.src;
    audio.load();
    seek.value = "0";
    updateSeekProgress();
    seek.disabled = false;
    currentTime.textContent = "0:00";
    duration.textContent = "0:00";
    playButton.disabled = false;
    status.textContent = autoplay ? "Loading track…" : "Track ready.";
    updateMediaSession();
    if (autoplay) startPlayback();
    else syncPlaybackState();
    savePlayerState();
  };

  const playPrevious = () => {
    if (activeIndex < 0) return selectTrack(0);
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      if (audio.paused) startPlayback();
      return;
    }
    // In normal playlist mode, Previous follows playlist order and wraps
    // from the first track back to the final track. In shuffle mode, return
    // to the previously played track when that history is available.
    const index = shuffle && previousIndex >= 0
      ? previousIndex
      : (activeIndex - 1 + tracks.length) % tracks.length;
    selectTrack(index);
  };

  const refillShuffleQueue = () => {
    shuffleQueue = tracks.map((_, index) => index).filter((index) => index !== activeIndex);
    for (let i = shuffleQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffleQueue[i], shuffleQueue[j]] = [shuffleQueue[j], shuffleQueue[i]];
    }
  };

  const playNext = () => {
    if (activeIndex < 0) return selectTrack(0);
    if (shuffle) {
      if (shuffleQueue.length === 0) {
        if (repeatMode === "off") {
          status.textContent = "Playlist finished.";
          syncPlaybackState();
          return;
        }
        refillShuffleQueue();
      }
      const nextIndex = shuffleQueue.shift();
      if (Number.isInteger(nextIndex)) selectTrack(nextIndex);
      return;
    }
    if (activeIndex === tracks.length - 1) {
      if (repeatMode === "off") {
        status.textContent = "Playlist finished.";
        syncPlaybackState();
        return;
      }
      selectTrack(0);
      return;
    }
    selectTrack(activeIndex + 1);
  };

  shuffleButton.addEventListener("click", () => {
    shuffle = !shuffle;
    shuffleQueue = [];
    if (shuffle && activeIndex >= 0) refillShuffleQueue();
    savePlayerState();
    shuffleButton.setAttribute("aria-pressed", String(shuffle));
    shuffleButton.setAttribute("aria-label", `Shuffle ${shuffle ? "on" : "off"}`);
    shuffleButton.classList.toggle("is-active", shuffle);
  });

  repeatButton.addEventListener("click", () => {
    repeatMode = repeatMode === "all" ? "one" : repeatMode === "one" ? "off" : "all";
    savePlayerState();
    repeatButton.dataset.mode = repeatMode;
    repeatButton.innerHTML = repeatMode === "one" ? icon.repeatOne : icon.repeat;
    repeatButton.setAttribute("aria-pressed", String(repeatMode !== "off"));
    repeatButton.setAttribute("aria-label", `Repeat ${repeatMode}`);
    repeatButton.classList.toggle("is-active", repeatMode !== "off");
  });

  playerUI.querySelector("[data-player-previous]").addEventListener("click", playPrevious);
  playerUI.querySelector("[data-player-next]").addEventListener("click", playNext);
  playButton.addEventListener("click", () => {
    if (activeIndex < 0) return selectTrack(0);
    if (audio.paused) startPlayback();
    else audio.pause();
  });
  volume.addEventListener("input", () => { audio.volume = Number(volume.value); savePlayerState(); });
  favoriteButton.addEventListener("click", () => {
    if (activeIndex < 0) return;
    const track = tracks[activeIndex];
    const trackId = track.dataset.track;
    const name = track.querySelector(".music-track-name").textContent.trim();
    if (favorites.has(trackId)) {
      favorites.delete(trackId);
      status.textContent = `Removed ${name} from favorites.`;
    } else {
      favorites.add(trackId);
      status.textContent = `Saved ${name} to favorites.`;
    }
    saveFavorites();
    applyTrackFilters();
  });
  searchInput?.addEventListener("input", applyTrackFilters);
  favoritesOnlyButton?.addEventListener("click", () => {
    const enabled = favoritesOnlyButton.getAttribute("aria-pressed") !== "true";
    favoritesOnlyButton.setAttribute("aria-pressed", String(enabled));
    applyTrackFilters();
  });
  seek.addEventListener("input", () => {
    updateSeekProgress();
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
    }
  });

  tracks.forEach((track, index) => {
    track.setAttribute("aria-current", "false");
    track.addEventListener("click", () => {
      if (activeIndex === index) {
        if (audio.paused) startPlayback();
        else audio.pause();
      } else {
        selectTrack(index);
      }
    });
  });

  audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
    seek.disabled = false;
    if (pendingSeek > 0 && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Math.min(pendingSeek, Math.max(0, audio.duration - 1));
      pendingSeek = 0;
    }
    updateSeekProgress();
    savePlayerState();
  });
  audio.addEventListener("timeupdate", () => {
    currentTime.textContent = formatTime(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0 && !seek.matches(":active")) {
      seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    }
    updateSeekProgress();
    const now = Date.now();
    if (now - lastSavedAt > 5000) { lastSavedAt = now; savePlayerState(); }
  });
  audio.addEventListener("play", () => { syncPlaybackState(); savePlayerState(); });
  audio.addEventListener("pause", () => { syncPlaybackState(); savePlayerState(); });
  audio.addEventListener("ended", () => {
    if (repeatMode === "one") {
      audio.currentTime = 0;
      startPlayback();
    } else {
      // Normal playback advances through the playlist, then stops at the end.
      // Playlist repeat is opt-in; single-track repeat is handled above.
      playNext();
    }
  });
  audio.addEventListener("error", () => {
    status.textContent = "This local track could not be loaded.";
    syncPlaybackState();
  });
  applyTrackFilters();
  const restoredIndex = Number(savedState.index);
  if (Number.isInteger(restoredIndex) && restoredIndex >= 0 && restoredIndex < tracks.length) {
    selectTrack(restoredIndex, false);
    status.textContent = "Last selected track restored. Press play to continue.";
  }
  window.addEventListener("pagehide", savePlayerState);

}

initMusic();
