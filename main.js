let currentLang = "ko";
let currentFilter = "all";
let searchQuery = "";
let portfolioData = null;

const UI_TEXT = {
  ko: {
    eyebrow: "IDEA CONSULTING LAB",
    aboutLabel: "ABOUT",
    archiveLabel: "PORTFOLIO & ARCHIVE",
    searchPlaceholder: "프로젝트·자료 검색...",
    all: "전체",
    market: "3D 마켓",
    ai: "AI 자동화",
    docs: "자료실",
    content: "콘텐츠",
    empty: "조건에 맞는 항목이 없습니다."
  },
  en: {
    eyebrow: "IDEA CONSULTING LAB",
    aboutLabel: "ABOUT",
    archiveLabel: "PORTFOLIO & ARCHIVE",
    searchPlaceholder: "Search projects & archive...",
    all: "All",
    market: "3D Market",
    ai: "AI Auto",
    docs: "Archive",
    content: "Content",
    empty: "No matching items found."
  }
};

async function init() {
  try {
    const res = await fetch("./data/portfolio.json?v=14");
    portfolioData = await res.json();
    bindEvents();
    renderAll();
    refreshDates();
  } catch (err) {
    document.getElementById("cardGrid").innerHTML =
      `<p style="color:#9c937f;">데이터를 불러오지 못했습니다. 로컬 서버로 열어주세요.</p>`;
  }
}

function bindEvents() {
  document.getElementById("langToggle").addEventListener("click", () => {
    currentLang = currentLang === "ko" ? "en" : "ko";
    renderAll();
  });

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = (e.target.value || "").trim().toLowerCase();
    renderCards();
  });

  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

function renderAll() {
  const t = UI_TEXT[currentLang];
  const s = portfolioData.site;

  document.getElementById("heroEyebrow").textContent = t.eyebrow;
  document.getElementById("heroTitle").textContent =
    currentLang === "ko" ? s.brandKo : s.brandEn;
  document.getElementById("heroTagline").textContent =
    currentLang === "ko" ? s.taglineKo : s.taglineEn;
  document.getElementById("heroSubtitle").textContent =
    currentLang === "ko" ? s.subtitleKo : s.subtitleEn;
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-en]").forEach((el) => {
    if (!el.dataset.ko) el.dataset.ko = el.textContent;
    el.textContent = currentLang === "ko" ? el.dataset.ko : el.dataset.en;
  });
  document.getElementById("modalClose").setAttribute(
    "aria-label", currentLang === "ko" ? "닫기" : "Close");
  document.getElementById("aboutLabel").textContent = t.aboutLabel;
  renderAbout();
  renderPeople();
  document.getElementById("archiveLabel").textContent = t.archiveLabel;
  document.getElementById("searchInput").placeholder = t.searchPlaceholder;
  document.getElementById("langToggle").textContent =
    currentLang === "ko" ? "KO / en" : "ko / EN";

  renderFilters();
  renderCards();
}

const tr = (x) => x[currentLang];
const cellList = (list) =>
  list.map((x) => `<li><h4>${tr(x.title)}</h4><p>${tr(x.text)}</p></li>`).join("");
const paragraphs = (list) => list.map((x) => `<p>${tr(x)}</p>`).join("");

function renderAbout() {
  const a = portfolioData.about;
  document.getElementById("aboutRoot").innerHTML = `
    <p class="about-lead">${tr(a.lead)}</p>
    <div class="about-body">${paragraphs(a.paragraphs)}</div>
    <h3 class="about-sub">${tr(a.principlesLabel)}</h3>
    <ul class="about-cells cols-3">${cellList(a.principles)}</ul>`;
}

// 새 구성원은 data/portfolio.json 의 people 배열에 추가하면 자동으로 표시됩니다.
function renderPeople() {
  document.getElementById("peopleRoot").innerHTML = portfolioData.people
    .map((m) => `
    <article class="person" id="${m.id}">
      <h3 class="person-name">${tr(m.name)}<span>${tr(m.role)}</span></h3>
      <p class="about-lead">${tr(m.lead)}</p>
      <div class="about-body">${paragraphs(m.paragraphs)}</div>
      ${m.timeline ? `<h4 class="about-sub">${tr(m.timelineLabel)}</h4>
      <ol class="timeline">${m.timeline
        .map((x) => `<li><span class="when">${tr(x.when)}</span><span>${tr(x.text)}</span></li>`)
        .join("")}</ol>` : ""}
      ${m.ideas ? `<h4 class="about-sub">${tr(m.ideasLabel)}</h4>
      <ul class="about-cells cols-3 ideas">${cellList(m.ideas)}</ul>` : ""}
      ${m.press ? `<h4 class="about-sub">${tr(m.pressLabel)}</h4>
      <ul class="press">${m.press
        .map((x) => `<li><a href="${x.url}" target="_blank" rel="noopener">${tr(x.title)} ↗</a></li>`)
        .join("")}</ul>` : ""}
    </article>`)
    .join("");
}

function renderFilters() {
  const t = UI_TEXT[currentLang];
  const visibleItems = portfolioData.items.filter((x) => x.visible !== false);
  const counts = {
    all: visibleItems.length,
    market: visibleItems.filter((x) => x.category === "market").length,
    ai: visibleItems.filter((x) => x.category === "ai").length,
    docs: visibleItems.filter((x) => x.category === "docs").length,
    content: visibleItems.filter((x) => x.category === "content").length
  };

  const tabs = [
    { key: "all", label: `${t.all} (${counts.all})` },
    { key: "market", label: `${t.market} (${counts.market})` },
    { key: "ai", label: `${t.ai} (${counts.ai})` },
    { key: "docs", label: `${t.docs} (${counts.docs})` },
    { key: "content", label: `${t.content} (${counts.content})` }
  ];

  const container = document.getElementById("filterTabs");
  container.innerHTML = "";
  tabs.forEach((tab) => {
    const btn = document.createElement("button");
    btn.className = `filter-btn ${currentFilter === tab.key ? "active" : ""}`;
    btn.textContent = tab.label;
    btn.addEventListener("click", () => {
      currentFilter = tab.key;
      renderFilters();
      renderCards();
    });
    container.appendChild(btn);
  });
}

// 최근 업데이트 날짜: 30일이 지나면 표시하지 않습니다.
const UPDATED_MAX_DAYS = 30;

function updatedHtml(item) {
  if (!item.updated) return "";
  const days = (Date.now() - new Date(`${item.updated}T00:00:00+09:00`)) / 86400000;
  if (days > UPDATED_MAX_DAYS) return "";
  const label = currentLang === "ko" ? "최근 업데이트" : "Updated";
  return `<p class="card-updated">${label} <time datetime="${item.updated}">${item.updated.replaceAll("-", ".")}</time></p>`;
}

// 깃허브 공개 기록에서 날짜를 새로 읽습니다. 실패하면 저장된 날짜를 그대로 씁니다.
async function refreshDates() {
  try {
    const res = await fetch("https://api.github.com/users/yky1234x/repos?per_page=100&sort=pushed");
    if (!res.ok) return;
    const pushed = Object.fromEntries((await res.json()).map((r) => [r.name, r.pushed_at]));
    let changed = false;
    portfolioData.items.forEach((item) => {
      if (!item.repo || !pushed[item.repo]) return;
      const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date(pushed[item.repo]));
      if (day > (item.updated || "")) {
        item.updated = day;
        changed = true;
      }
    });
    if (changed) renderCards();
  } catch (err) {
    /* 저장된 날짜 유지 */
  }
}

function renderCards() {
  const grid = document.getElementById("cardGrid");
  const visibleItems = portfolioData.items.filter((item) => {
    if (item.visible === false) return false;
    if (currentFilter !== "all" && item.category !== currentFilter) return false;
    if (searchQuery) {
      const hay = [
        item.titleKo,
        item.titleEn,
        item.summaryKo,
        item.summaryEn,
        ...(item.tags || []),
        ...(item.tagsEn || [])
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  if (!visibleItems.length) {
    grid.innerHTML = `<p style="color:#9c937f;">${UI_TEXT[currentLang].empty}</p>`;
    return;
  }

  grid.innerHTML = "";
  visibleItems.forEach((item) => {
    const isExt = item.type === "external";
    const el = document.createElement(isExt ? "a" : "div");
    el.className = "card";
    if (isExt) {
      el.href = item.url;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      el.addEventListener("click", () => openModal(item));
    }

    const title = currentLang === "ko" ? item.titleKo : item.titleEn;
    const summary = currentLang === "ko" ? item.summaryKo : item.summaryEn;
    const tagsHtml = ((currentLang === "en" && item.tagsEn) || item.tags || [])
      .map((tag) => `<span class="tag">#${tag}</span>`)
      .join("");

    const thumbSrc = item.image || "./assets/thumb_archive.jpg";
    el.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${thumbSrc}" alt="${title}" loading="lazy" />
      </div>
      <div class="card-content">
        <div>
          <div class="card-top">
            <span class="card-status">${item.status}</span>
            <span class="card-arrow">${isExt ? "↗" : "→"}</span>
          </div>
          <h3 class="card-title">${title}</h3>
          <p class="card-summary">${summary}</p>
          ${updatedHtml(item)}
        </div>
        <div class="card-tags">${tagsHtml}</div>
      </div>
    `;
    grid.appendChild(el);
  });
}

function openModal(item) {
  document.getElementById("modalStatus").textContent = item.status;
  document.getElementById("modalTitle").textContent =
    currentLang === "ko" ? item.titleKo : item.titleEn;
  document.getElementById("modalBody").textContent =
    currentLang === "ko"
      ? item.detailKo || item.summaryKo
      : item.detailEn || item.summaryEn;
  document.getElementById("modalBackdrop").classList.add("open");
}

function closeModal() {
  document.getElementById("modalBackdrop").classList.remove("open");
}

init();
