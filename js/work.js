/* 作品頁：依網址 # 後面的作品代號，從 content/works.json 找到作品並顯示 */
(async () => {
  const site = await Kit.load();
  if (!site) return;
  const { $, esc, parseSize, ratioOf, isLong, toolIcons, category, onImage } = Kit;
  const { works, profile } = site;
  const workUrl = (w) => `work.html#${encodeURIComponent(w.id)}`;

  const fact = (label, value) => (value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : "");

  function render() {
    const id = decodeURIComponent(location.hash.slice(1));
    const i = works.findIndex((w) => w.id === id);
    const root = $("work");

    if (i < 0) {
      document.title = `找不到作品｜${profile.name || ""}`;
      root.innerHTML = `<div class="wrap not-found"><h1>找不到這件作品</h1>
        <p>網址可能已經變更，請從作品列表重新選擇。</p>
        <a class="button" href="index.html#works">看全部作品</a></div>`;
      return;
    }

    const w = works[i];
    const cat = category(w.category);
    const size = parseSize(w.size);
    const prev = works[i - 1];
    const next = works[i + 1];
    document.title = `${w.title}｜${profile.name || ""}`;

    root.innerHTML = `
      <div class="work-hero">
        <div class="wrap work-head">
          ${cat ? `<a class="back" href="index.html#${esc(cat.id)}">${esc(cat.title)}</a>` : ""}
          <h1>${esc(w.title)} <span lang="en">${esc(w.titleEn)}</span></h1>
          <p>${esc(w.summary)}</p>
        </div>
        <div class="stage">
          <figure class="lead" style="--r:${ratioOf(w).toFixed(4)}">
            ${size ? `<span class="dim">${size.w} ${esc(size.unit)}</span><span class="dim-v"><span>${size.h} ${esc(size.unit)}</span></span>` : ""}
            <img src="${esc(w.cover)}" alt="${esc(w.title)}">
          </figure>
        </div>
      </div>
      <div class="wrap facts-wrap">
        <dl class="facts">
          ${fact("作品形式", esc(w.type))}
          ${fact("尺寸", esc(w.size))}
          ${fact("年份", esc(w.year))}
          ${fact("客戶", esc(w.client))}
          ${fact("負責項目", esc(w.role))}
          ${fact("使用工具", toolIcons(w.tools) && `<ul class="tools">${toolIcons(w.tools)}</ul>`)}
        </dl>
      </div>
      <div class="wrap details">${(w.details || []).filter((d) => d && d.text).map((d) =>
        `<section><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p></section>`).join("")}</div>
      <div class="wrap gallery">${(w.images || []).filter((img) => img && img.src).map((img) => `<figure><img src="${esc(img.src)}" alt="${esc(img.caption || w.title)}" loading="lazy">
          ${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}</figure>`).join("")}</div>
      <nav class="wrap pager" aria-label="其他作品">
        ${prev ? `<a href="${workUrl(prev)}"><span>上一件</span>${esc(prev.title)}</a>` : "<i></i>"}
        <a href="index.html#works">全部作品</a>
        ${next ? `<a href="${workUrl(next)}"><span>下一件</span>${esc(next.title)}</a>` : "<i></i>"}
      </nav>`;

    root.querySelectorAll("figure").forEach((f) => {
      onImage(f.querySelector("img"), (r) => {
        f.style.setProperty("--r", r.toFixed(4));
        f.classList.toggle("long", isLong(r));
      });
    });
    scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("hashchange", render);
  render();
})();
