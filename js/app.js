(() => {
  const state = { query: "", filter: "name", period: "all", user: null };
  let skins = [];
  const PERIODS = ["all", "month", "week", "day"];

  const $grid = document.getElementById("grid");
  const $status = document.getElementById("status");
  const $auth = document.getElementById("auth");
  const $toast = document.getElementById("toast");
  const periodLabel = { all: "all time", month: "this month", week: "this week", day: "today" };

  const ICON = {
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 2.8 4.5 6.4 4.5c2.1 0 3.8 1.1 5.6 3.2 1.8-2.1 3.5-3.2 5.6-3.2 3.6 0 5.5 3.8 4 7.2C19.5 16.4 12 21 12 21z"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>'
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);

  let toastTimer;
  function toast(msg) {
    $toast.textContent = msg;
    $toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($toast.hidden = true), 3500);
  }

  /* ───── Account ───── */
  function renderAuth() {
    if (state.user) {
      $auth.innerHTML = `
        <button class="btn" id="open-submit">Submit a skin</button>
        <span class="me">${state.user.avatar ? `<img src="${esc(state.user.avatar)}" alt="">` : ""}${esc(state.user.name)}</span>
        <button class="btn ghost" id="sign-out">Sign out</button>`;
    } else {
      $auth.innerHTML = `
        <button class="btn ghost" id="open-submit">Submit a skin</button>
        <button class="btn dark" id="sign-in">${ICON.github}Sign in with GitHub</button>`;
    }
  }

  function requireBackend() {
    if (API.live) return true;
    toast("Demo mode: add your Supabase details in js/config.js to turn this on.");
    return false;
  }

  $auth.addEventListener("click", async e => {
    if (e.target.closest("#sign-in")) {
      if (requireBackend()) await API.signIn();
    } else if (e.target.closest("#sign-out")) {
      await API.signOut();
    } else if (e.target.closest("#open-submit")) {
      if (!requireBackend()) return;
      if (!state.user) return toast("Sign in with GitHub to submit a skin.");
      document.getElementById("submit-form").reset();
      setNote("New skins appear on the site after they've been reviewed.");
      document.getElementById("submit-dialog").showModal();
    }
  });

  /* ───── Listing ───── */
  function visibleSkins() {
    const q = state.query.trim().toLowerCase();
    const p = state.period;
    const list = skins.filter(s => !q || s.name.toLowerCase().includes(q) || s.author.toLowerCase().includes(q));
    const by = {
      name: (a, b) => a.name.localeCompare(b.name),
      author: (a, b) => a.author.localeCompare(b.author) || a.name.localeCompare(b.name),
      likes: (a, b) => b.likes[p] - a.likes[p],
      downloads: (a, b) => b.downloads[p] - a.downloads[p]
    };
    return list.sort(by[state.filter]);
  }

  function cardHTML(s) {
    const p = state.period;
    const multi = s.images.length > 1;
    return `
    <article class="card" data-id="${esc(s.id)}" data-index="0">
      <div class="media">
        <div class="track">${s.images.map((src, i) =>
          `<img src="${esc(src)}" alt="${esc(s.name)} screenshot ${i + 1} of ${s.images.length}" loading="lazy" draggable="false">`).join("")}</div>
        ${multi ? `
        <button class="arrow prev" data-dir="-1" aria-label="Previous image">${ICON.left}</button>
        <button class="arrow next" data-dir="1" aria-label="Next image">${ICON.right}</button>
        <div class="dots" aria-hidden="true">${s.images.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("")}</div>` : ""}
      </div>
      <div class="body">
        <div>
          <h2 class="title">${esc(s.name)}</h2>
          <p class="by">by ${esc(s.author)}</p>
        </div>
        <div class="row">
          <div class="stats">
            <button class="like" aria-pressed="${Boolean(s.liked)}" aria-label="Like ${esc(s.name)}">${ICON.heart}<span>${fmt(s.likes[p])}</span></button>
            <span class="dl-count" title="Downloads">${ICON.down}<span class="n">${fmt(s.downloads[p])}</span></span>
          </div>
          <a class="get" href="${esc(s.file)}" download>Download</a>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const list = visibleSkins();
    $grid.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="empty">${state.query ? `No skins match “${esc(state.query)}”. Try a different name or author.` : "No skins yet. Be the first to submit one."}</p>`;
    const stat = state.filter === "likes" || state.filter === "downloads" ? ` – ${state.filter} ${periodLabel[state.period]}` : "";
    $status.textContent = `${list.length} skin${list.length === 1 ? "" : "s"}${stat}`;
  }

  async function load() {
    $status.textContent = "Loading skins…";
    try {
      skins = await API.listSkins();
      render();
    } catch (err) {
      console.error(err);
      $status.textContent = "Couldn't load skins. Check your connection and refresh the page.";
    }
  }

  /* ───── Carousel ───── */
  function go(card, dir) {
    const skin = skins.find(s => s.id === card.dataset.id);
    const n = skin.images.length;
    const i = (Number(card.dataset.index) + dir + n) % n; // wraps around
    card.dataset.index = i;
    card.querySelector(".track").style.transform = `translateX(${-100 * i}%)`;
    card.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  }

  /* ───── Likes and downloads ───── */
  function setLikeUI(card, skin) {
    const btn = card.querySelector(".like");
    btn.setAttribute("aria-pressed", Boolean(skin.liked));
    btn.querySelector("span").textContent = fmt(skin.likes[state.period]);
  }
  function bump(obj, delta) { PERIODS.forEach(k => (obj[k] = Math.max(0, obj[k] + delta))); }

  async function toggleLike(card, btn) {
    if (!state.user) return toast(API.live ? "Sign in with GitHub to like skins." : "Demo mode: add your Supabase details in js/config.js to turn this on.");
    const skin = skins.find(s => s.id === card.dataset.id);
    const on = !skin.liked;
    skin.liked = on; bump(skin.likes, on ? 1 : -1); setLikeUI(card, skin);   // update instantly
    btn.disabled = true;
    try {
      await API.setLike(skin.id, on, state.user.id);
    } catch (err) {
      console.error(err);
      skin.liked = !on; bump(skin.likes, on ? -1 : 1); setLikeUI(card, skin);  // undo
      toast("Couldn't save your like. Try again.");
    }
    btn.disabled = false;
  }

  function countDownload(card) {
    const skin = skins.find(s => s.id === card.dataset.id);
    API.recordDownload(skin.id).catch(console.error);
    if (!API.live) return;
    bump(skin.downloads, 1);
    card.querySelector(".dl-count .n").textContent = fmt(skin.downloads[state.period]);
  }

  $grid.addEventListener("click", e => {
    const card = e.target.closest(".card");
    if (!card) return;
    const arrow = e.target.closest(".arrow");
    if (arrow) return go(card, Number(arrow.dataset.dir));
    const like = e.target.closest(".like");
    if (like) return toggleLike(card, like);
    if (e.target.closest(".get")) countDownload(card);
  });

  // Swipe on touch screens
  let startX = null;
  $grid.addEventListener("pointerdown", e => { if (e.target.closest(".media")) startX = e.clientX; });
  $grid.addEventListener("pointerup", e => {
    if (startX === null) return;
    const dx = e.clientX - startX, card = e.target.closest(".card");
    startX = null;
    if (card && Math.abs(dx) > 40) go(card, dx < 0 ? 1 : -1);
  });
  $grid.addEventListener("keydown", e => {
    const card = e.target.closest(".card");
    if (card && (e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target.closest(".media")) {
      go(card, e.key === "ArrowLeft" ? -1 : 1);
    }
  });

  /* ───── Submit dialog ───── */
  const $dialog = document.getElementById("submit-dialog");
  const $form = document.getElementById("submit-form");
  const $go = document.getElementById("submit-go");
  const $note = document.getElementById("submit-note");
  const MAX_IMG = 2 * 1024 * 1024, MAX_ZIP = 10 * 1024 * 1024;

  function setNote(msg, isError) { $note.textContent = msg; $note.classList.toggle("error", Boolean(isError)); }
  document.getElementById("submit-cancel").addEventListener("click", () => $dialog.close());

  $form.addEventListener("submit", async e => {
    e.preventDefault();
    const name = $form.elements.name.value.trim();
    const images = [...$form.elements.images.files];
    const zip = $form.elements.zip.files[0];

    if (!name) return setNote("Enter a name for your skin.", true);
    if (images.length < 1 || images.length > 6) return setNote("Choose between 1 and 6 screenshots.", true);
    if (images.some(f => !["image/png", "image/jpeg", "image/webp"].includes(f.type))) return setNote("Screenshots must be PNG, JPG or WebP.", true);
    if (images.some(f => f.size > MAX_IMG)) return setNote("Each screenshot must be 2 MB or smaller.", true);
    if (!zip || !/\.zip$/i.test(zip.name)) return setNote("The skin file must be a .zip.", true);
    if (zip.size > MAX_ZIP) return setNote("The skin file must be 10 MB or smaller.", true);

    $go.disabled = true; $go.textContent = "Uploading…"; setNote("Uploading your skin…");
    try {
      await API.submitSkin({ name, images, zip, userId: state.user.id });
      $dialog.close();
      toast("Skin submitted. It will show up once it's been reviewed.");
    } catch (err) {
      console.error(err);
      setNote("Upload failed. Check your files and try again.", true);
    }
    $go.disabled = false; $go.textContent = "Submit skin";
  });

  /* ───── Header controls ───── */
  document.getElementById("search").addEventListener("input", e => { state.query = e.target.value; render(); });

  function bindGroup(id, attr, key) {
    const group = document.getElementById(id);
    group.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn) return;
      state[key] = btn.dataset[attr];
      group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === btn));
      render();
    });
  }
  bindGroup("filters", "filter", "filter");
  bindGroup("periods", "period", "period");

  /* ───── Start ───── */
  document.getElementById("year").textContent = new Date().getFullYear();
  let started = false;
  API.onAuth(session => {
    const user = API.userInfo(session);
    const changed = (user && user.id) !== (state.user && state.user.id);
    state.user = user;
    renderAuth();
    if (!started || changed) {           // reload so "liked" hearts match who is signed in
      started = true;
      setTimeout(load, 0);
    }
  });
})();
