
/* Nhạc Giáng Sinh: tự thử phát khi mở trang */
(() => {
  const audio = document.getElementById("christmasAudio");
  const toggle = document.getElementById("musicToggle");
  const label = document.getElementById("musicLabel");
  if (!audio || !toggle) return;

  let available = true;
  let userTurnedOff = false;
  let userHasInteracted = false;

  audio.volume = 0.35;
  audio.loop = true;

  const setPlayingUI = (playing) => {
    toggle.classList.toggle("is-playing", playing);
    if (label) label.textContent = playing ? "Tắt nhạc" : "Bật nhạc";
    toggle.setAttribute("aria-pressed", String(playing));
  };

  const playMusic = async () => {
    if (!available || userTurnedOff) return false;
    try {
      await audio.play();
      setPlayingUI(true);
      return true;
    } catch (error) {
      return false;
    }
  };

  // Thử tự phát khi mở trang
  playMusic();

  // Nếu trình duyệt chặn, thử lại sau tương tác đầu tiên
  const retryAfterInteraction = (event) => {
    if (userHasInteracted || !available || userTurnedOff) return;
    if (event.target?.closest?.("#musicToggle")) return;
    userHasInteracted = true;
    playMusic();
  };

  document.addEventListener("pointerdown", retryAfterInteraction, { once: true });
  document.addEventListener("keydown", retryAfterInteraction, { once: true });

  toggle.addEventListener("click", async () => {
    if (!available) return;

    if (!audio.paused) {
      userTurnedOff = true;
      audio.pause();
      setPlayingUI(false);
    } else {
      userTurnedOff = false;
      userHasInteracted = true;
      await playMusic();
    }
  });

  audio.addEventListener("play", () => setPlayingUI(true));
  audio.addEventListener("pause", () => setPlayingUI(false));

  audio.addEventListener("error", () => {
    available = false;
    setPlayingUI(false);
    if (label) label.textContent = "Thêm nhạc";
    toggle.title = "Chưa tìm thấy audio/christmas-music.mp3.";
  });
})();
