(() => {
  const $ = (id) => document.getElementById(id);
  const homeView = $("homeView"), cardView = $("cardView");
  const form = $("teacherForm"), input = $("teacherName");
  const message = $("searchMessage"), choices = $("matchChoices");
  const personalCard = $("personalCard"), invalidView = $("invalidView");
  const envelope = $("envelope"), typed = $("typedGreeting");
  const showFull = $("showFullGreeting");
  let currentTeacher = null, typingTimer = null, typingIndex = 0;

  const normalize = (value) => value.toLocaleLowerCase("vi")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ").trim();

  function findMatches(query) {
    const q = normalize(query);
    if (!q || q.length < 2 || ["thay", "giao vien"].includes(q)) return [];
    const exact = teachers.filter(t =>
      [t.name, ...(t.aliases || [])].some(alias => normalize(alias) === q)
    );
    if (exact.length) return exact;
    return teachers.filter(t =>
      [t.name, ...(t.aliases || [])].some(alias => {
        const a = normalize(alias);
        return a.includes(q) || q.includes(a);
      })
    );
  }

  function showHome() {
    stopTyping();
    cardView.hidden = true;
    homeView.hidden = false;
    history.pushState({}, "", location.pathname + location.search.replace(/([?&])teacher=[^&]*/i, "").replace(/[?&]$/, ""));
  }

  function showCard(teacher, updateUrl = true) {
    currentTeacher = teacher;
    homeView.hidden = true;
    cardView.hidden = false;
    invalidView.hidden = true;
    personalCard.hidden = false;
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set("teacher", teacher.id);
      history.pushState({ teacher: teacher.id }, "", url);
    }
    renderTeacher(teacher);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showInvalid() {
    homeView.hidden = true;
    cardView.hidden = false;
    personalCard.hidden = true;
    invalidView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderTeacher(t) {
    document.documentElement.style.setProperty("--teacher-primary", t.theme.primary);
    document.documentElement.style.setProperty("--teacher-secondary", t.theme.secondary);
    document.documentElement.style.setProperty("--teacher-accent", t.theme.accent);
    $("teacherTitle").textContent = t.displayTitle || `KÍNH GỬI ${t.name.toLocaleUpperCase("vi")}`;
    $("letterName").textContent = `Dear ${t.name}`;
    $("photoCaption").textContent = t.name;
    $("teacherPhoto").style.objectPosition = t.imagePosition || "center";
    $("teacherPhoto").hidden = true;
    $("photoPlaceholder").hidden = false;
    $("teacherPhotoWrap").hidden = true;
    $("openControls").hidden = false;
    envelope.classList.remove("opened");
    typed.textContent = "";
    showFull.hidden = true;
    const img = $("teacherPhoto");
    img.onload = () => { img.hidden = false; $("photoPlaceholder").hidden = true; };
    img.onerror = () => { img.hidden = true; $("photoPlaceholder").hidden = false; };
    img.src = t.image;
  }

  function stopTyping() {
    if (typingTimer) clearTimeout(typingTimer);
    typingTimer = null;
  }
  function typeGreeting() {
    stopTyping();
    const full = currentTeacher.greeting;
    typingIndex = 0;
    typed.textContent = "";
    showFull.hidden = false;
    const step = () => {
      if (!currentTeacher || typingIndex >= full.length) {
        typed.textContent = full;
        return;
      }
      typed.textContent += full.charAt(typingIndex++);
      typingTimer = setTimeout(step, 25);
    };
    step();
  }

  function selectTeacher(t) {
    choices.innerHTML = "";
    message.textContent = "";
    showCard(t);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value;
    const matches = findMatches(query);
    choices.innerHTML = "";
    if (!normalize(query) || normalize(query).length < 2) {
      message.textContent = "Bạn hãy nhập tên Thầy (ít nhất 2 ký tự) nhé.";
      return;
    }
    if (!matches.length) {
      message.textContent = "Chúng mình chưa tìm thấy tấm thiệp dành cho tên này. Bạn thử nhập lại nhé!";
      return;
    }
    if (matches.length === 1) {
      selectTeacher(matches[0]);
      return;
    }
    message.textContent = "Có nhiều kết quả phù hợp. Bạn hãy chọn đúng người nhận nhé:";
    matches.forEach(t => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "match-choice";
      btn.textContent = t.name;
      btn.addEventListener("click", () => selectTeacher(t));
      choices.appendChild(btn);
    });
  });

  $("openCard").addEventListener("click", () => {
    if (!currentTeacher) return;
    envelope.classList.add("opened");
    $("openControls").hidden = true;
    $("teacherPhotoWrap").hidden = false;
    typeGreeting();
  });
  showFull.addEventListener("click", () => {
    stopTyping();
    if (currentTeacher) typed.textContent = currentTeacher.greeting;
    showFull.hidden = true;
  });
  $("backHome").addEventListener("click", showHome);
  $("invalidHome").addEventListener("click", showHome);
  $("replayCard").addEventListener("click", () => {
    if (!currentTeacher) return;
    renderTeacher(currentTeacher);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("copyLink").addEventListener("click", async () => {
    if (!currentTeacher) return;
    const url = new URL(location.href);
    url.searchParams.set("teacher", currentTeacher.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      $("copyLink").textContent = "✓ Đã sao chép";
      setTimeout(() => $("copyLink").textContent = "↗ Sao chép liên kết", 2200);
    } catch {
      window.prompt("Sao chép liên kết thiệp này:", url.toString());
    }
  });

  window.addEventListener("popstate", () => {
    const id = new URLSearchParams(location.search).get("teacher");
    const teacher = teachers.find(t => t.id === id);
    if (teacher) showCard(teacher, false);
    else { cardView.hidden = true; homeView.hidden = false; }
  });

  // Cho phép mở thiệp bằng ?teacher=thay-long hoặc đường dẫn cũ ?teacher=Long.
  const initialId = new URLSearchParams(location.search).get("teacher");
  if (initialId) {
    const normalizedId = normalize(initialId);
    const teacher = teachers.find(t => t.id === initialId) ||
      teachers.find(t => [t.name, ...(t.aliases || [])].some(a => normalize(a) === normalizedId));
    if (teacher) showCard(teacher, false);
    else showInvalid();
  }
})();
