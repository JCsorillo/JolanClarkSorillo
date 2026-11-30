export function initMusic() {
  const playlist = document.querySelector("[data-local-playlist]");
  if (!playlist) return;

  const player = playlist.querySelector("[data-music-player]");
  const nowPlaying = playlist.querySelector("[data-now-playing]");
  const shuffleBtn = playlist.querySelector("[data-shuffle-btn]");
  const tracks = [...playlist.querySelectorAll("[data-src]")];

  let isShuffle = false;

  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", () => {
      isShuffle = !isShuffle;
      shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
      if (isShuffle) {
        shuffleBtn.classList.remove("button-secondary");
        shuffleBtn.classList.add("button");
        shuffleBtn.innerHTML = "🔀 Shuffle: ON";
      } else {
        shuffleBtn.classList.remove("button");
        shuffleBtn.classList.add("button-secondary");
        shuffleBtn.innerHTML = "🔀 Shuffle: OFF";
      }
    });
  }

  const selectTrack = (track, autoplay = true) => {
    tracks.forEach((item) => item.classList.remove("is-playing"));
    track.classList.add("is-playing");
    nowPlaying.textContent = track.querySelector(".music-track-name")?.textContent.trim() || "Unknown track";
    playlist.querySelectorAll(".music-track-action").forEach((label) => { label.textContent = "Play"; });
    const actionEl = track.querySelector(".music-track-action");
    if (actionEl) actionEl.textContent = "Playing";
    player.dataset.activeTrack = track.dataset.track;
    player.src = track.dataset.src;
    player.load();
    if (autoplay) player.play().catch(() => {});
  };

  tracks.forEach((track) => {
    track.addEventListener("click", () => {
      if (player.dataset.activeTrack === track.dataset.track) {
        if (player.paused) player.play().catch(() => {});
        else player.pause();
        return;
      }
      selectTrack(track);
    });
  });

  player.addEventListener("pause", () => {
    const active = playlist.querySelector(`[data-track="${player.dataset.activeTrack || ""}"]`);
    if (active) {
      const actionEl = active.querySelector(".music-track-action");
      if (actionEl) actionEl.textContent = "Play";
    }
  });

  player.addEventListener("play", () => {
    const active = playlist.querySelector(`[data-track="${player.dataset.activeTrack || ""}"]`);
    if (active) {
      const actionEl = active.querySelector(".music-track-action");
      if (actionEl) actionEl.textContent = "Playing";
    }
  });

  player.addEventListener("ended", () => {
    const currentIndex = tracks.findIndex((track) => track.dataset.track === player.dataset.activeTrack);
    if (isShuffle && tracks.length > 1) {
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * tracks.length);
      } while (nextIndex === currentIndex);
      selectTrack(tracks[nextIndex]);
    } else {
      // Sequential playback with ENDLESS LOOP back to Track 01
      const nextIndex = (currentIndex + 1) % tracks.length;
      selectTrack(tracks[nextIndex]);
    }
  });
}

initMusic();
