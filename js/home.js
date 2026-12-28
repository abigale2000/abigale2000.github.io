/* 首頁：把 content/ 資料夾的內容畫到畫面上 */

// 作品列表一次顯示幾件，按「顯示更多」時也是再加這個數量
const PER_PAGE = {
  desktop: 9,  // 電腦一排 3 件，建議填 3 的倍數
  mobile: 8,   // 平板和手機一排 2 件，建議填 2 的倍數
};

(async () => {
  const site = await Kit.load();
  if (!site) return;
  const { $, esc, lines, ratioOf, isLong, toolImg, toolIcons, category, onImage } = Kit;
  const { profile, works, categories, tools, services, process } = site;
  const experience = profile.experience || [];
  const links = profile.links || [];
  const workUrl = (w) => `work.html#${encodeURIComponent(w.id)}`;

  /* ---------- 首頁大標與精選作品 ---------- */
  document.title = `${profile.name || ""}｜${profile.role || ""}作品集`;
  $("headline").innerHTML = lines(profile.headline).map((l) => `<span>${esc(l)}</span>`).join("");
  $("intro").innerHTML = `我是${esc(profile.name)}${profile.role ? `，${esc(profile.role)}` : ""}。${profile.status ? `<span>${esc(profile.status)}。</span>` : ""}`;

  // 開場區底部的大字：重複使用現有的英文姓名（沒有就用中文姓名），依字寬自動調整大小
  const mark = String(profile.nameEn || profile.name || "");
  const em = [...mark].reduce((n, c) => n + (/[\u2e80-\uffff]/.test(c) ? 1 : c === " " ? 0.26 : /[A-Z]/.test(c) ? 0.68 : 0.56), 0);
  $("wordmark").textContent = mark;
  $("wordmark").style.setProperty("--n", Math.max(em, 2).toFixed(2));

  // 每件作品依真實比例排在同一條基線上，面積相近，看起來才平衡
  const setRatio = (el, r) => {
    el.style.setProperty("--r", r.toFixed(4));
    el.style.setProperty("--w", Math.sqrt(r).toFixed(4));
  };
  works.filter((w) => w.featured).forEach((w) => {
    const li = document.createElement("li");
    setRatio(li, ratioOf(w));
    li.innerHTML = `<a href="${workUrl(w)}"><span class="dim">${esc(w.size) || "&nbsp;"}</span>
      <img src="${esc(w.cover)}" alt="${esc(w.title)}"></a>`;
    $("shelf").append(li);
    onImage(li.querySelector("img"), (r) => setRatio(li, r));
  });

  /* ---------- 作品列表 ---------- */
  const cards = works.map((w) => {
    const li = document.createElement("li");
    li.innerHTML = `<a class="card" href="${workUrl(w)}">
      <span class="mat"><img src="${esc(w.cover)}" alt="" loading="lazy"></span>
      <span class="card-title">${esc(w.title)}</span>
      <span class="card-en" lang="en">${esc(w.titleEn)}</span>
      <span class="card-type">${esc(w.type)}</span>
    </a><ul class="tools" aria-label="使用工具">${toolIcons(w.tools)}</ul>`;
    const mat = li.querySelector(".mat");
    mat.classList.toggle("long", isLong(ratioOf(w)));
    onImage(li.querySelector("img"), (r) => mat.classList.toggle("long", isLong(r)));
    if (works.length <= 40) li.style.viewTransitionName = `card-${w.id}`;
    $("grid").append(li);
    return { li, category: w.category };
  });

  /* ---------- 分類篩選與顯示更多 ---------- */
  const options = [{ id: "all", title: "全部" }, ...categories];
  const count = (id) => (id === "all" ? works.length : works.filter((w) => w.category === id).length);
  $("filters").innerHTML = options.map((c) =>
    `<button type="button" data-id="${esc(c.id)}">${esc(c.title)} <span>${count(c.id)}</span></button>`).join("");

  const perPage = () => (matchMedia("(max-width: 960px)").matches ? PER_PAGE.mobile : PER_PAGE.desktop);
  let current = "all";     // 目前的分類
  let shown = perPage();   // 目前最多顯示幾件

  function apply(id) {
    current = id;
    let n = 0;
    cards.forEach((c) => {
      const match = id === "all" || c.category === id;
      if (match) n += 1;
      c.li.hidden = !match || n > shown;
    });
    const rest = n - shown;
    $("more").hidden = rest <= 0;
    $("more").innerHTML = `顯示更多 <span>還有 ${Math.max(rest, 0)} 件</span>`;
    $("filters").querySelectorAll("button").forEach((b) => {
      const on = b.dataset.id === id;
      b.setAttribute("aria-pressed", on);
      // 手機版的分類是左右滑動，讓選中的分類留在畫面內
      if (on) $("filters").scrollTo({ left: b.offsetLeft - ($("filters").clientWidth - b.offsetWidth) / 2 });
    });
  }

  function select(id, animate) {
    shown = perPage();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate && !calm && document.startViewTransition) document.startViewTransition(() => apply(id));
    else apply(id);
    if (animate) announce(id);
  }

  // 給螢幕報讀軟體的提示
  function announce(id) {
    $("filter-status").textContent = `共 ${count(id)} 件作品，目前顯示 ${Math.min(shown, count(id))} 件`;
  }

  $("more").addEventListener("click", () => {
    const before = cards.filter((c) => !c.li.hidden).length;
    shown = before + perPage();
    apply(current);
    announce(current);
    // 鍵盤焦點移到第一件新出現的作品，畫面不跳動
    const next = cards.filter((c) => !c.li.hidden)[before];
    if (next) next.li.querySelector("a").focus({ preventScroll: true });
  });

  $("filters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    select(b.dataset.id, true);
    // 網址跟著分類改變，可以直接把某一類作品的連結傳給別人
    history.replaceState(null, "", b.dataset.id === "all" ? "#works" : `#${b.dataset.id}`);
  });

  // 網址是 index.html#social 這類分類代號時，直接切到該分類
  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    // 點選單的「關於」「聯絡」時，保留目前的分類和已展開的作品
    if (category(id)) select(id);
    else if (id === "works") select("all");
    const target = category(id) ? $("works") : id && $(id);
    if (target) target.scrollIntoView();
  }
  select("all");

  /* ---------- 服務項目與流程 ---------- */
  const serviceIcon = (id) => (["web", "social", "large", "print"].includes(id) ? id : "default");
  $("service-list").innerHTML = services.map((s) => `<article>
      <img class="service-icon" src="images/icons/${serviceIcon(s.category)}.svg" alt="" width="32" height="32">
      <h3>${esc(s.title)} <span lang="en">${esc(s.titleEn)}</span></h3>
      <div><p>${esc(s.text)}</p>
        <ul>${(s.items || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>
      ${category(s.category) ? `<a href="#${esc(s.category)}" aria-label="看${esc(s.title)}的相關作品">看相關作品</a>` : ""}
    </article>`).join("");
  $("process").innerHTML = process.map((p) => `<li><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join("");
  $("process").hidden = !process.length;
  $("services").hidden = !services.length;

  /* ---------- 關於 ---------- */
  $("photo").alt = `${profile.name || ""}的照片`;
  $("photo").hidden = !profile.photo;
  onImage($("photo"), () => {});
  if (profile.photo) $("photo").src = profile.photo;
  $("bio").innerHTML = lines(profile.bio).map((p) => `<p>${esc(p)}</p>`).join("");
  $("tool-list").innerHTML = tools.map((t) =>
    `<li>${toolImg(t, 26)}
      <div><strong>${esc(t.name)}</strong><span>${esc(t.note)}</span></div></li>`).join("");
  $("experience").innerHTML = experience.map((x) =>
    `<li><span class="period">${esc(x.period)}</span><div><strong>${esc(x.title)}</strong> <span>${esc(x.org)}</span><p>${esc(x.text)}</p></div></li>`).join("");

  // 沒有資料的區塊整個隱藏
  $("tool-list").previousElementSibling.hidden = !tools.length;
  $("experience").parentElement.hidden = !experience.length;

  /* ---------- 聯絡 ---------- */
  $("contact-title").textContent = profile.contactTitle || "聯絡";
  $("contact-text").textContent = profile.contactText || "";
  $("mail").textContent = profile.email || "";
  $("mail").href = `mailto:${profile.email}`;
  $("links").innerHTML = links.filter((l) => l.url).map((l) =>
    `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a></li>`).join("");
  $("mail").parentElement.hidden = !profile.email;
  $("copyright").textContent = `© ${new Date().getFullYear()} ${profile.name || ""}`;
  $("copy-mail").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(profile.email);
      btn.textContent = "已複製 Email";
    } catch {
      getSelection().selectAllChildren($("mail"));
      btn.textContent = "已選取，請手動複製";
    }
    setTimeout(() => { btn.textContent = "複製 Email"; }, 2500);
  });

  window.addEventListener("hashchange", fromHash);
  fromHash();

  // 從作品頁按「上一頁」回來時，保留已展開的作品，並回到剛才看的位置
  const key = "home-state";
  try {
    const nav = performance.getEntriesByType("navigation")[0];
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (nav && nav.type === "back_forward" && saved) {
      shown = saved.shown;
      apply(saved.current);
      scrollTo({ top: saved.y, behavior: "instant" });
    }
    addEventListener("pagehide", () => {
      sessionStorage.setItem(key, JSON.stringify({ current, shown, y: scrollY }));
    });
  } catch { /* 瀏覽器不允許儲存時，維持預設行為 */ }
})();
