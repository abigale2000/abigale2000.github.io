/* 首頁和作品頁共用的小工具 */
window.Kit = (() => {
  // content/ 資料夾裡的內容檔，以及讀不到時的預設值
  const FILES = {
    profile: {},
    works: [],
    categories: [],
    tools: [],
    services: { services: [], process: [] },
  };

  const $ = (id) => document.getElementById(id);

  // 把文字安全地放進 HTML
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // 一段文字依換行拆成多行，去掉空行
  const lines = (s) => String(s ?? "").split(/\n+/).map((l) => l.trim()).filter(Boolean);

  // "1920 × 600 px" → { w: 1920, h: 600, unit: "px" }
  function parseSize(size) {
    const m = /([\d.]+)\s*[×xX*]\s*([\d.]+)\s*(.*)/.exec(size || "");
    return m && +m[1] && +m[2] ? { w: +m[1], h: +m[2], unit: m[3].trim() } : null;
  }

  function ratioOf(work) {
    const s = parseSize(work.size);
    return s ? s.w / s.h : 1;
  }

  // 比例很長的圖（例如銷售頁）
  const isLong = (ratio) => ratio < 0.45;

  /* ---------- 讀取內容 ---------- */
  function notice(text) {
    const p = document.createElement("p");
    p.className = "notice";
    p.textContent = text;
    document.body.prepend(p);
  }

  async function readFile(name) {
    const path = `content/${name}.json`;
    let text;
    try {
      // no-cache：每次都向伺服器確認有沒有新版，更新後不用等快取過期
      const res = await fetch(path, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      text = await res.text();
    } catch {
      notice(`讀不到 ${path}。請確認檔案有上傳，而且檔名和資料夾沒有改過。`);
      return FILES[name];
    }
    try {
      return JSON.parse(text) || FILES[name];
    } catch {
      notice(`${path} 的格式有錯，這個部分暫時無法顯示。請在 GitHub 還原成上一個版本。`);
      return FILES[name];
    }
  }

  // 作品的網址代號：有填就用填的，沒填就從英文名稱產生，重複時自動加上 -2、-3
  function addIds(works) {
    const used = new Set();
    works.forEach((w, i) => {
      const slug = String(w.id || w.titleEn || "").toLowerCase().normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
        || `work-${i + 1}`;
      let id = slug;
      for (let n = 2; used.has(id); n += 1) id = `${slug}-${n}`;
      used.add(id);
      w.id = id;
    });
    return works;
  }

  async function load() {
    if (location.protocol === "file:") {
      notice("這個版本要放到網站上才能顯示內容，直接點兩下開啟看不到。預覽方式請看 README.md。");
      return null;
    }
    const names = Object.keys(FILES);
    const files = await Promise.all(names.map(readFile));
    const data = Object.fromEntries(names.map((n, i) => [n, files[i]]));
    const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
    const site = {
      profile: data.profile,
      works: addIds(list(data.works)).filter((w) => !w.draft),
      categories: list(data.categories).filter((c) => c.id),
      tools: list(data.tools),
      services: list(data.services.services),
      process: list(data.services.process),
    };
    window.SITE = site;
    document.querySelectorAll("[data-brand]").forEach((a) => {
      a.innerHTML = `${esc(site.profile.name)} <span lang="en">${esc(site.profile.nameEn)}</span>`;
    });
    return site;
  }

  const category = (id) => window.SITE.categories.find((c) => c.id === id);

  /* ---------- 工具圖示 ---------- */
  // 有上傳官方圖示就用官方圖示，否則用自製的示意圖示
  function toolImg(tool, size) {
    const own = `images/tools/${tool.icon || "default"}.svg`;
    return `<img src="${esc(tool.official || own)}" data-own="${esc(own)}" alt="" width="${size}" height="${size}">`;
  }

  // 官方圖示的檔案找不到時，自動換回示意圖示，畫面不會破圖
  document.addEventListener("error", (e) => {
    const own = e.target.dataset && e.target.dataset.own;
    if (!own || e.target.getAttribute("src") === own) return;
    console.warn(`找不到官方圖示：${e.target.getAttribute("src")}`);
    e.target.src = own;
  }, true);

  function toolIcons(ids) {
    return (ids || []).map((id) => window.SITE.tools.find((t) => t.id === id)).filter(Boolean)
      .map((t) => `<li>${toolImg(t, 20)}${esc(t.name)}</li>`).join("");
  }

  /* ---------- 圖片 ---------- */
  // 圖片載入後呼叫 done(實際比例)；找不到圖片時顯示路徑，方便檢查
  function onImage(img, done) {
    const ok = () => img.naturalWidth && done(img.naturalWidth / img.naturalHeight);
    img.addEventListener("load", ok);
    img.addEventListener("error", () => {
      const note = document.createElement("span");
      note.className = "missing";
      const src = img.getAttribute("src");
      note.textContent = src ? `找不到圖片：${src}` : "還沒有放圖片";
      img.replaceWith(note);
    });
    if (img.complete) ok();
  }

  return { $, esc, lines, parseSize, ratioOf, isLong, load, category, toolImg, toolIcons, onImage };
})();
