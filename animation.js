/* Hiệu ứng trang trí nhẹ, giới hạn số phần tử để phù hợp điện thoại. */
(() => {
  const snow = document.getElementById("snow");
  const sparkles = document.getElementById("sparkles");
  if (!snow || !sparkles) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const snowCount = reducedMotion ? 12 : (window.innerWidth < 600 ? 30 : 55);
  for (let i = 0; i < snowCount; i++) {
    const flake = document.createElement("i");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.55 ? "•" : "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${7 + Math.random() * 14}s`;
    flake.style.animationDelay = `${-Math.random() * 18}s`;
    flake.style.setProperty("--drift", `${-35 + Math.random() * 70}px`);
    flake.style.opacity = `${0.25 + Math.random() * 0.65}`;
    flake.style.fontSize = `${7 + Math.random() * 12}px`;
    snow.appendChild(flake);
  }
  const sparkleCount = reducedMotion ? 8 : 18;
  for (let i = 0; i < sparkleCount; i++) {
    const dot = document.createElement("i");
    dot.className = "sparkle";
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.top = `${Math.random() * 100}%`;
    dot.style.animationDelay = `${Math.random() * 5}s`;
    sparkles.appendChild(dot);
  }
})();
