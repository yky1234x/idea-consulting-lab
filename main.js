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
    const res = await fetch("./data/portfolio.json?v=15");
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
  renderRequest();
  renderNotes();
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

// 아이디어 요청란. 접수처(구글 설문) 주소가 없으면 공개 사이트에는 나타나지 않습니다.
function renderRequest() {
  const { formUrl, entry } = portfolioData.request || {};
  const ready = /^https:\/\/docs\.google\.com\/forms\//.test(formUrl || "") && /^entry\.\d+$/.test(entry || "");
  const show = ready || Boolean(window.LAB_TRIAL);
  document.getElementById("request").hidden = !show;
  document.getElementById("heroRequest").hidden = !show;
  if (!show) return;
  const ko = currentLang === "ko";
  const draft = document.getElementById("requestText")?.value || "";
  document.getElementById("requestRoot").innerHTML = `
    <p class="about-lead">${ko ? "이것도 만들어 주세요" : "Please build this too"}</p>
    <p class="notes-intro">${ko ? "생활에서 불편했던 일이나 있었으면 하는 도구를 적어 주세요. 적은 내용은 다른 방문자에게 보이지 않고 연구소에만 전달됩니다." : "Tell us about an everyday annoyance or a tool you wish existed. Only the lab sees it, not other visitors."}</p>
    <div class="request-box">
      <label for="requestText">${ko ? "만들어 줬으면 하는 것" : "Your idea"}</label>
      <textarea id="requestText" rows="4" maxlength="500" placeholder="${ko ? "예: 냉장고에 남은 재료로 저녁 메뉴를 골라 주는 도구" : "e.g. A tool that picks dinner from what is left in the fridge"}"></textarea>
      <div class="request-foot">
        <small>${ko ? "이름과 전화번호는 적지 마세요. 500자까지" : "Please leave out names and phone numbers. Up to 500 characters"}</small>
        <button id="requestSend" type="button">${ko ? "요청 보내기" : "Send request"} ↗</button>
      </div>
      <p id="requestMsg" class="request-msg" role="status"></p>
    </div>`;
  const box = document.getElementById("requestText");
  box.value = draft;
  document.getElementById("requestSend").addEventListener("click", () => {
    const text = box.value.trim();
    const msg = document.getElementById("requestMsg");
    if (text.length < 5) {
      msg.textContent = ko ? "만들어 줬으면 하는 것을 조금 더 적어 주세요." : "Please write a little more.";
      box.focus();
      return;
    }
    if (!ready) {
      msg.textContent = ko ? "시험본이라 아직 보내지지 않습니다. 접수처를 연결하면 이 버튼으로 전달됩니다." : "This is a trial, so nothing was sent yet.";
      return;
    }
    window.open(`${formUrl.split("?")[0]}?usp=pp_url&${entry}=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    msg.textContent = ko ? "새 창에서 '제출'을 누르면 전달됩니다." : "Press Submit in the new window to send it.";
  });
}

function renderNotes() {
  const ko = currentLang === "ko";
  document.getElementById("notesRoot").innerHTML = `
    <p class="about-lead">${ko ? "연구 중인 것들" : "What we are exploring"}</p>
    <p class="notes-intro">${ko ? "개요만 공개합니다. 자세한 내용은 연구소 관계자만 로그인해서 볼 수 있습니다." : "Only outlines are public. Details open for lab members after signing in."}</p>
    <ul class="notes">${portfolioData.notes
      .map((n) => `<li><span class="note-kind">${tr(n.kind)}</span><div><h3>${tr(n.title)}</h3><p>${tr(n.summary)}</p></div><a href="${portfolioData.hub}#${n.ref}" target="_blank" rel="noopener noreferrer nofollow" aria-label="${tr(n.title)} ${ko ? "자세한 내용, 관계자 전용" : "details, members only"}">${ko ? "관계자 전용" : "Members only"} ↗</a></li>`)
      .join("")}</ul>`;
}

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

// 가장 최근에 작업한 카드가 맨 위로 옵니다. 날짜가 없는 카드는 원래 순서대로 뒤에 둡니다.
const lastDay = (item) => [item.updated || "", item.worked || ""].sort().pop();
const byRecent = (list) =>
  list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => lastDay(b.item).localeCompare(lastDay(a.item)) || a.index - b.index)
    .map((x) => x.item);

function renderCards() {
  const grid = document.getElementById("cardGrid");
  const visibleItems = byRecent(portfolioData.items).filter((item) => {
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

    const thumbSrc = item.image || "img/14.webp";
    el.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${thumbSrc}" alt="${title}" loading="lazy" />
      </div>
      <div class="card-content">
        <div>
          <div class="card-top">
            <span class="card-status">${(currentLang === "en" && item.statusEn) || item.status}</span>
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
  document.getElementById("modalStatus").textContent = (currentLang === "en" && item.statusEn) || item.status;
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
