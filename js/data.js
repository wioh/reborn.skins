/*
  Skin data. Add a new skin by adding an object to SKINS.

  images:   list of screenshots (file paths or URLs)
  file:     the downloadable skin (put it in /downloads)
  likes / downloads: { all, month, week, day } – counts for each time window
*/

// Placeholder screenshots so the site works before you add real ones.
// Delete this and use real paths like "images/midnight-1.png" when ready.
function placeholder(a, b, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="320" height="240" fill="url(#g)"/>
    <rect x="20" y="20" width="280" height="28" rx="6" fill="rgba(255,255,255,.18)"/>
    <rect x="20" y="70" width="280" height="20" rx="5" fill="rgba(255,255,255,.12)"/>
    <rect x="20" y="100" width="280" height="20" rx="5" fill="rgba(255,255,255,.28)"/>
    <rect x="20" y="130" width="280" height="20" rx="5" fill="rgba(255,255,255,.12)"/>
    <text x="160" y="205" font-family="sans-serif" font-size="16" fill="#fff" text-anchor="middle" opacity=".85">${label}</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const SKINS = [
  {
    id: "midnight", name: "Midnight", author: "schulzcode",
    images: [placeholder("#0f2027", "#2c5364", "Midnight · Now Playing"), placeholder("#141e30", "#243b55", "Midnight · Library"), placeholder("#0f2027", "#203a43", "Midnight · Settings")],
    file: "downloads/midnight.zip",
    likes: { all: 412, month: 38, week: 9, day: 2 },
    downloads: { all: 2310, month: 190, week: 61, day: 12 }
  },
  {
    id: "classic-wheel", name: "Classic Wheel", author: "pod_fan",
    images: [placeholder("#bdc3c7", "#2c3e50", "Classic Wheel · Now Playing"), placeholder("#d7dde8", "#757f9a", "Classic Wheel · Menu")],
    file: "downloads/classic-wheel.zip",
    likes: { all: 880, month: 52, week: 20, day: 5 },
    downloads: { all: 5120, month: 340, week: 110, day: 30 }
  },
  {
    id: "sunset-fm", name: "Sunset FM", author: "wavelength",
    images: [placeholder("#ff7e5f", "#feb47b", "Sunset FM · Now Playing"), placeholder("#fc5c7d", "#6a82fb", "Sunset FM · Library"), placeholder("#f12711", "#f5af19", "Sunset FM · Queue"), placeholder("#ee9ca7", "#ffdde1", "Sunset FM · Settings")],
    file: "downloads/sunset-fm.zip",
    likes: { all: 265, month: 61, week: 33, day: 14 },
    downloads: { all: 1480, month: 410, week: 180, day: 55 }
  },
  {
    id: "terminal", name: "Terminal", author: "bitrot",
    images: [placeholder("#000000", "#0b3d0b", "Terminal · Now Playing"), placeholder("#000000", "#134e13", "Terminal · Library")],
    file: "downloads/terminal.zip",
    likes: { all: 190, month: 12, week: 3, day: 0 },
    downloads: { all: 940, month: 60, week: 14, day: 1 }
  },
  {
    id: "paper", name: "Paper", author: "inkwell",
    images: [placeholder("#f5f0e6", "#cfc6b4", "Paper · Now Playing"), placeholder("#faf7f0", "#d9d0bd", "Paper · Library"), placeholder("#efe9da", "#c9bfa8", "Paper · Settings")],
    file: "downloads/paper.zip",
    likes: { all: 330, month: 25, week: 7, day: 1 },
    downloads: { all: 1760, month: 120, week: 40, day: 8 }
  },
  {
    id: "neon-grid", name: "Neon Grid", author: "synthwave99",
    images: [placeholder("#2b0057", "#ff00a8", "Neon Grid · Now Playing"), placeholder("#0d0221", "#00e5ff", "Neon Grid · Library")],
    file: "downloads/neon-grid.zip",
    likes: { all: 540, month: 90, week: 41, day: 18 },
    downloads: { all: 3050, month: 520, week: 230, day: 75 }
  }
];
