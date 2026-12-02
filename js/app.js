(() => {
  const state = { query: "", filter: "name", period: "all" };
  const likedKey = "reborn.skins.liked";
  let liked = new Set();
  try { liked = new Set(JSON.parse(localStorage.getItem(likedKey) || "[]")); } catch (e) {}

  const $grid = document.getElementById("grid");
  const $status = document.getElementById("status");
  const periodLabel = { all: "all time", month: "this month", week: "this week", day: "today" };

  const ICON = {
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 2.8 4.5 6.4 4.5c2.1 0 3.8 1.1 5.6 3.2 1.8-2.1 3.5-3.2 5.6-3.2 3.6 0 5.5 3.8 4 7.2C19.5 16.4 12 21 12 21z"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>'
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n);

  // Likes shown include the visitor's own like (local only, until you add a backend)
  const likeCount = (s, p) => s.likes[p] + (liked.has(s.id) ? 1 : 0);

  function visibleSkins() {
    const q = state.query.trim().toLowerCase();
    const p = state.period;
    const list = SKINS.filter(s => !q || s.name.toLowerCase().includes(q) || s.author.toLowerCase().includes(q));
    const by = {
      name: (a, b) => a.name.localeCompare(b.name),
      author: (a, b) => a.author.localeCompare(b.author) || a.name.localeCompare(b.name),
      likes: (a, b) => likeCount(b, p) - likeCount(a, p),
      downloads: (a, b) => b.downloads[p] - a.downloads[p]
    };
    return list.sort(by[state.filter]);
  }

  function cardHTML(s) {
    const p = state.period;
    const multi = s.images.length > 1;
    const isLiked = liked.has(s.id);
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
            <button class="like" aria-pressed="${isLiked}" aria-label="Like ${esc(s.name)}">${ICON.heart}<span>${fmt(likeCount(s, p))}</span></button>
            <span class="dl-count" title="Downloads">${ICON.down}${fmt(s.downloads[p])}</span>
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
      : `<p class="empty">No skins match “${esc(state.query)}”. Try a different name or author.</p>`;
    const stat = state.filter === "likes" || state.filter === "downloads" ? ` · ${state.filter} ${periodLabel[state.period]}` : "";
    $status.textContent = `${list.length} skin${list.length === 1 ? "" : "s"}${stat}`.replace(" · ", " – ");
  }

  function go(card, dir) {
    const skin = SKINS.find(s => s.id === card.dataset.id);
    const n = skin.images.length;
    const i = (Number(card.dataset.index) + dir + n) % n;   // wraps around
    card.dataset.index = i;
    card.querySelector(".track").style.transform = `translateX(${-100 * i}%)`;
    card.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  }

  // Card interactions (event delegation)
  $grid.addEventListener("click", e => {
    const card = e.target.closest(".card");
    if (!card) return;
    const arrow = e.target.closest(".arrow");
    if (arrow) return go(card, Number(arrow.dataset.dir));
    const like = e.target.closest(".like");
    if (like) {
      const id = card.dataset.id;
      liked.has(id) ? liked.delete(id) : liked.add(id);
      try { localStorage.setItem(likedKey, JSON.stringify([...liked])); } catch (err) {}
      const skin = SKINS.find(s => s.id === id);
      like.setAttribute("aria-pressed", liked.has(id));
      like.querySelector("span").textContent = fmt(likeCount(skin, state.period));
    }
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

  // Keyboard: left/right arrows while focus is inside a card's image area
  $grid.addEventListener("keydown", e => {
    const card = e.target.closest(".card");
    if (card && (e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target.closest(".media")) {
      go(card, e.key === "ArrowLeft" ? -1 : 1);
    }
  });

  // Header controls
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

  document.getElementById("year").textContent = new Date().getFullYear();
  render();
})();
