let currentLang = "ko";
let currentFilter = "all";
let searchQuery = "";
let portfolioData = null;

const UI_TEXT = {
  ko: {
    eyebrow: "IDEA CONSULTING LAB · ARCHIVE & PORTFOLIO",
    aboutLabel: "ABOUT",
    aboutP1:
      "아이디어컨설팅연구소(유박사)는 가락시장 현장의 실물 유통 경험에 3D 웹 커머스와 AI 자율 에이전트 기술을 결합해 직접 만들고 운영하는 실전 빌더 연구소입니다.",
    aboutP2:
      "5인 AI 자율 본부(멋쟁이들)와 함께 매일 새벽 경매 데이터 동기화, 3D 상점 구축, 무인 입점 시스템, SEO·AEO·GEO 콘텐츠 파이프라인을 실험하고 기록합니다.",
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
    eyebrow: "IDEA CONSULTING LAB · ARCHIVE & PORTFOLIO",
    aboutLabel: "ABOUT",
    aboutP1:
      "Idea Consulting Lab (Yoobaksa) combines real-world Garak Market distribution with 3D web commerce and autonomous AI agent workflows.",
    aboutP2:
      "Together with our 5-agent AI HQ, we build and document daily auction data pipelines, 3D markets, merchant self-onboarding, and SEO/AEO/GEO content systems.",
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
    const res = await fetch("./data/portfolio.json?v=4");
    portfolioData = await res.json();
    bindEvents();
    renderAll();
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
  document.getElementById("aboutP1").textContent = t.aboutP1;
  document.getElementById("aboutP2").textContent = t.aboutP2;
  document.getElementById("archiveLabel").textContent = t.archiveLabel;
  document.getElementById("searchInput").placeholder = t.searchPlaceholder;
  document.getElementById("langToggle").textContent =
    currentLang === "ko" ? "KO / en" : "ko / EN";

  renderFilters();
  renderCards();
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
