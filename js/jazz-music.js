(function () {
  if (window.__UNINDRA_JAZZ_READY__) return;
  window.__UNINDRA_JAZZ_READY__ = true;

  // =========================================================
  // SIMPAN FILE MP3 DI: assets/audio/bg-music.mp3
  // =========================================================
  const isSubPage = window.location.pathname.includes("/pages/");
const AUDIO_SRC = isSubPage ? "../../assets/audio/bg-music.mp3" : "assets/audio/bg-music.mp3";

  const KEY_PLAYING = "unindra_music_playing";
  const KEY_TIME = "unindra_music_time";

  let isPlaying = sessionStorage.getItem(KEY_PLAYING) === "1";
  let audioEl = null;
  let noteTimer = null;

  function initAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio(AUDIO_SRC);
    audioEl.loop = true;
    audioEl.volume = 0.6;

    // Kembalikan posisi detik terakhir saat pindah halaman
    const savedTime = parseFloat(sessionStorage.getItem(KEY_TIME) || "0");
    if (!Number.isNaN(savedTime) && savedTime > 0) {
      audioEl.addEventListener("loadedmetadata", () => {
        try {
          audioEl.currentTime = savedTime % (audioEl.duration || savedTime);
        } catch (_) {}
      }, { once: true });
    }

    // Simpan detik lagu secara berkala
    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.paused) {
        sessionStorage.setItem(KEY_TIME, String(audioEl.currentTime));
      }
    });

    return audioEl;
  }

  // Simpan posisi tepat sebelum browser pindah halaman
  window.addEventListener("beforeunload", () => {
    if (audioEl) {
      sessionStorage.setItem(KEY_TIME, String(audioEl.currentTime));
    }
    sessionStorage.setItem(KEY_PLAYING, isPlaying ? "1" : "0");
  });

  function injectNoteStyles() {
    if (document.getElementById("musicNoteEffectStyle")) return;
    const style = document.createElement("style");
    style.id = "musicNoteEffectStyle";
    style.textContent = `
      @keyframes floatMusicNote {
        0% {
          opacity: 0;
          transform: translate(0, 0) scale(0.6) rotate(0deg);
        }
        20% { opacity: 1; }
        100% {
          opacity: 0;
          transform: translate(var(--tx, -24px), var(--ty, -65px)) scale(1.25) rotate(var(--rot, 20deg));
        }
      }
      .floating-music-note {
        position: fixed;
        right: 36px;
        bottom: 42px;
        z-index: 9997;
        pointer-events: none;
        user-select: none;
        font-weight: 800;
        text-shadow: 0 2px 6px rgba(0, 40, 85, 0.45);
        animation: floatMusicNote 1.45s ease-out forwards;
      }
    `;
    document.head.appendChild(style);
  }

  function spawnMusicNote() {
    const btn = document.getElementById("jazzFloatBtn");
    if (!btn || document.hidden) return;

    const notes = ["♪", "♫", "♬", "♩"];
    const colors = ["#fbb03b", "#fde047", "#38bdf8", "#ffffff"];

    const el = document.createElement("span");
    el.className = "floating-music-note";
    el.textContent = notes[Math.floor(Math.random() * notes.length)];
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.style.fontSize = `${16 + Math.floor(Math.random() * 10)}px`;
    el.style.setProperty("--tx", `${-42 + Math.floor(Math.random() * 58)}px`);
    el.style.setProperty("--ty", `${-55 - Math.floor(Math.random() * 38)}px`);
    el.style.setProperty("--rot", `${-25 + Math.floor(Math.random() * 50)}deg`);

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }

  function startNoteEffect() {
    if (noteTimer) return;
    spawnMusicNote();
    noteTimer = setInterval(spawnMusicNote, 520);
  }

  function stopNoteEffect() {
    if (noteTimer) {
      clearInterval(noteTimer);
      noteTimer = null;
    }
  }

  function updateButtonUI(btn, playing) {
    if (!btn) return;
    if (playing) {
      btn.classList.add("jazz-playing");
      btn.innerHTML = '<span class="music-symbol-icon">🔊</span>';
    } else {
      btn.classList.remove("jazz-playing");
      btn.innerHTML = '<span class="music-symbol-icon">🎵</span>';
    }
  }

  function initPlayer() {
    if (document.getElementById("jazzFloatBtn")) return;
    injectNoteStyles();

    const btn = document.createElement("button");
    btn.id = "jazzFloatBtn";
    btn.type = "button";
    btn.className = "jazz-float-player";
    btn.title = "Putar / Hentikan Musik";
    btn.innerHTML = '<span class="music-symbol-icon">🎵</span>';
    document.body.appendChild(btn);

    // Jika sebelumnya sedang memutar, otomatis lanjutkan lagu di detik terakhir
    if (isPlaying) {
      const audio = initAudio();
      audio.play()
        .then(() => {
          startNoteEffect();
          updateButtonUI(btn, true);
        })
        .catch(() => {
          // Jika browser menahan autoplay, lanjut begitu user klik di mana saja
          const resumeOnInteract = () => {
            if (!isPlaying) return;
            audio.play().then(() => {
              startNoteEffect();
              updateButtonUI(btn, true);
            }).catch(() => {});
          };
          document.addEventListener("click", resumeOnInteract, { once: true });
        });
    }

    btn.addEventListener("click", async () => {
      const audio = initAudio();
      if (!isPlaying) {
        try {
          await audio.play();
          isPlaying = true;
          sessionStorage.setItem(KEY_PLAYING, "1");
          startNoteEffect();
          updateButtonUI(btn, true);
        } catch (_) {
          alert("File audio tidak ditemukan atau gagal diputar. Pastikan file assets/audio/bg-music.mp3 sudah ada.");
        }
      } else {
        audio.pause();
        isPlaying = false;
        sessionStorage.setItem(KEY_PLAYING, "0");
        stopNoteEffect();
        updateButtonUI(btn, false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlayer);
  } else {
    initPlayer();
  }
})();
