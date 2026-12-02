// All backend calls live here. app.js never talks to Supabase directly.
const API = (() => {
  const cfg = window.REBORN_CONFIG || {};
  const live = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const sb = live ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const BUCKET = "skins";
  const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

  const fileUrl = (path, downloadName) =>
    sb.storage.from(BUCKET).getPublicUrl(path, downloadName ? { download: downloadName } : undefined).data.publicUrl;

  async function listSkins() {
    if (!live) return SKINS; // demo data from data.js
    const { data, error } = await sb.rpc("list_skins");
    if (error) throw error;
    return data.map(r => ({
      id: r.id,
      name: r.name,
      author: r.author_name,
      images: r.images.map(p => fileUrl(p)),
      file: fileUrl(r.file_path, `${r.name}.zip`),
      liked: r.liked,
      likes: { all: +r.likes_all, month: +r.likes_month, week: +r.likes_week, day: +r.likes_day },
      downloads: { all: +r.downloads_all, month: +r.downloads_month, week: +r.downloads_week, day: +r.downloads_day }
    }));
  }

  function onAuth(cb) {
    if (!live) return cb(null);
    sb.auth.onAuthStateChange((_event, session) => cb(session ? session.user : null));
  }

  const userInfo = u => u && ({
    id: u.id,
    name: u.user_metadata.user_name || u.user_metadata.preferred_username || "GitHub user",
    avatar: u.user_metadata.avatar_url || ""
  });

  return {
    live, userInfo, listSkins, onAuth,

    signIn: () => sb.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: location.origin + location.pathname }
    }),
    signOut: () => sb.auth.signOut(),

    async setLike(skinId, on, userId) {
      const q = on
        ? sb.from("likes").insert({ skin_id: skinId })
        : sb.from("likes").delete().eq("skin_id", skinId).eq("user_id", userId);
      const { error } = await q;
      if (error && error.code !== "23505") throw error; // 23505 = already liked, fine
    },

    async recordDownload(skinId) {
      if (live) await sb.rpc("record_download", { p_skin: skinId });
    },

    async submitSkin({ name, images, zip, userId }) {
      const folder = `${userId}/${crypto.randomUUID()}`;
      const uploaded = [];
      try {
        const imagePaths = [];
        for (let i = 0; i < images.length; i++) {
          const path = `${folder}/screenshot-${i + 1}.${EXT[images[i].type]}`;
          const { error } = await sb.storage.from(BUCKET).upload(path, images[i], { contentType: images[i].type });
          if (error) throw error;
          uploaded.push(path); imagePaths.push(path);
        }
        const zipPath = `${folder}/skin.zip`;
        const { error: zipErr } = await sb.storage.from(BUCKET).upload(zipPath, zip, { contentType: "application/zip" });
        if (zipErr) throw zipErr;
        uploaded.push(zipPath);

        const { error } = await sb.from("skins").insert({ name, images: imagePaths, file_path: zipPath });
        if (error) throw error;
      } catch (e) {
        if (uploaded.length) await sb.storage.from(BUCKET).remove(uploaded); // clean up partial uploads
        throw e;
      }
    }
  };
})();
