let currentLang = "ko";
let searchQuery = "";
let portfolioData = null;
let modalOpener = null;

const UI_TEXT = {
  ko: { searchPlaceholder: "프로젝트·프로그램 찾기", empty: "찾는 내용이 없습니다." },
  en: { searchPlaceholder: "Find projects & programs", empty: "Nothing found." }
};

async function init() {
  try {
    const res = await fetch("./data/portfolio.json?v=24");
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
  renderAbout();
  renderRequest();
  renderNotes();
  renderPeople();
  document.getElementById("searchInput").placeholder = t.searchPlaceholder;
  document.getElementById("searchInput").setAttribute("aria-label", t.searchPlaceholder);
  document.getElementById("langToggle").textContent =
    currentLang === "ko" ? "KO / en" : "ko / EN";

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
    <p class="notes-intro">${ko ? "아직 준비 중이라 개요만 소개합니다." : "Still in progress, so only outlines are shown."}</p>
    <ul class="notes">${portfolioData.notes
      .map((n) => `<li><h3>${tr(n.title)}<span class="note-kind">${tr(n.kind)}</span></h3><p>${tr(n.summary)}</p></li>`)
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

// 최근 업데이트 날짜: 30일이 지나면 표시하지 않습니다.
const UPDATED_MAX_DAYS = 30;

function updatedHtml(item) {
  if (!item.updated) return "";
  const days = (Date.now() - new Date(`${item.updated}T00:00:00+09:00`)) / 86400000;
  if (days > UPDATED_MAX_DAYS) return "";
  const label = currentLang === "ko" ? "최근 업데이트" : "Updated";
  return `<span class="updated">${label} <time datetime="${item.updated}">${item.updated.replaceAll("-", ".")}</time></span>`;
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

// 가장 최근에 작업한 것이 맨 위로 옵니다. 날짜가 없으면 원래 순서대로 뒤에 둡니다.
const lastDay = (item) => [item.updated || "", item.worked || ""].sort().pop();
const byRecent = (list, day = lastDay) =>
  list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => day(b.item).localeCompare(day(a.item)) || a.index - b.index)
    .map((x) => x.item);

const pick = (item, key) => (currentLang === "en" && item[`${key}En`]) || item[`${key}Ko`] || item[key];
const matches = (item) =>
  !searchQuery ||
  [item.titleKo, item.titleEn, item.summaryKo, item.summaryEn, item.status, ...(item.tags || []), ...(item.tagsEn || [])]
    .join(" ")
    .toLowerCase()
    .includes(searchQuery);

// 프로그램의 stage 는 dev(개발 중) 또는 done(완성)입니다. 칸마다 최근에 작업한 것이 맨 앞에 옵니다.
// 프로젝트에 showPrograms 가 있으면 그 박스 안에도 딸린 프로그램 목록이 함께 나옵니다.
// level 이 project 면 프로젝트, program 이면 프로그램 칸에 나옵니다. project 에는 딸린 프로젝트 id 를 적고, lab 이면 연구소 공통입니다.
function renderCards() {
  const ko = currentLang === "ko";
  const shown = portfolioData.items.filter((x) => x.visible !== false);
  const programsOf = (id) => byRecent(shown.filter((x) => x.level === "program" && x.project === id));
  const projects = byRecent(
    shown.filter((x) => x.level === "project"),
    (x) => [lastDay(x), ...programsOf(x.id).map(lastDay)].sort().pop()
  );
  const empty = `<p class="notes-intro">${UI_TEXT[currentLang].empty}</p>`;
  const lab = { id: "lab", titleKo: "연구소 공통", titleEn: "Across the lab" };
  const groups = [...projects, lab].filter((g) => programsOf(g.id).length);
  const groupOf = (x) => groups.find((g) => g.id === x.project);

  // 프로젝트와 프로그램이 같은 박스를 씁니다.
  const box = (x, label, foot, extra = "") => {
    const body = `<img src="${x.image}" alt="" loading="lazy" />
          <span class="project-status">${label}</span>
          <h3>${pick(x, "title")}&nbsp;<span aria-hidden="true">${x.type === "external" ? "↗" : "→"}</span></h3>
          <p>${pick(x, "summary")}</p>`;
    return `<article class="project">${
      x.type === "external"
        ? `<a class="project-main" href="${x.url}" target="_blank" rel="noopener noreferrer">${body}</a>`
        : `<button class="project-main" type="button" data-open="${x.id}">${body}</button>`
    }${extra}<div class="project-foot">${foot}</div></article>`;
  };

  const inside = (x) => {
    const list = programsOf(x.id);
    return list.length
      ? `<div class="inside"><p>${ko ? "등록된 프로그램" : "Programs"}</p><ul>${list
          .map((p) => `<li><a href="${p.url}" target="_blank" rel="noopener noreferrer"><img src="${p.image}" alt="" loading="lazy" /><span>${pick(p, "status")}<b>${pick(p, "title")}</b></span></a></li>`)
          .join("")}</ul></div>`
      : "";
  };

  document.getElementById("cardGrid").innerHTML =
    projects
      .filter((x) => matches(x) || programsOf(x.id).some(matches))
      .map((x) => {
        const newest = [x, ...programsOf(x.id)].map((p) => p.updated || "").sort().pop();
        return box(x, pick(x, "status"), updatedHtml({ updated: newest }), x.showPrograms ? inside(x) : "");
      })
      .join("") || empty;

  const programs = byRecent(shown.filter((x) => x.level === "program")).filter((x) => matches(x) || matches(groupOf(x)));
  document.getElementById("programRoot").innerHTML =
    [["dev", "개발 중", "In development"], ["done", "완성", "Finished"]]
      .map(([stage, name, nameEn]) => {
        const list = programs.filter((x) => (x.stage || "done") === stage);
        return list.length
          ? `<h3 class="stage">${ko ? name : nameEn}<span>${list.length}</span></h3><div class="projects programs">${list
              .map((x) => box(x, pick(x, "status"), `<span class="belongs">${pick(groupOf(x), "title")}</span>${updatedHtml(x)}`))
              .join("")}</div>`
          : "";
      })
      .join("") || empty;

  document.querySelectorAll("[data-open]").forEach((b) =>
    b.addEventListener("click", () => openModal(portfolioData.items.find((x) => x.id === b.dataset.open)))
  );
}

function openModal(item) {
  document.getElementById("modalStatus").textContent = (currentLang === "en" && item.statusEn) || item.status;
  document.getElementById("modalTitle").textContent =
    currentLang === "ko" ? item.titleKo : item.titleEn;
  document.getElementById("modalBody").textContent =
    currentLang === "ko"
      ? item.detailKo || item.summaryKo
      : item.detailEn || item.summaryEn;
  modalOpener = document.activeElement;
  document.getElementById("modalBackdrop").classList.add("open");
  document.getElementById("modalClose").focus();
}

function closeModal() {
  const box = document.getElementById("modalBackdrop");
  if (!box.classList.contains("open")) return;
  box.classList.remove("open");
  modalOpener?.focus();
}

init();

// 대문 사진(1280x720)의 한 지점에 스위치를 놓습니다. 화면 크기에 따라 사진이 잘려도 따라갑니다.
// 맞는 아이디를 넣어야 주소가 풀립니다. 등록한 아이디는 그 기기에만 저장되고, 도착한 곳은 따로 로그인으로 잠겨 있습니다.
(() => {
  const PHOTO = [1280, 720], HANDLE = [992, 143], SAVED = "lab-window";
  const $ = (id) => document.getElementById(id);
  const hero = document.querySelector(".hero"), latch = $("latch"), gate = $("gate"), msg = $("gateMsg");
  const t = (ko, en) => (currentLang === "en" ? en : ko);
  let joining = false, opened = "";

  function place() {
    const w = hero.clientWidth, h = hero.clientHeight, k = Math.max(w / PHOTO[0], h / PHOTO[1]);
    const [px, py] = getComputedStyle(hero).backgroundPosition.split(",").pop().trim().split(" ").map((v) => parseFloat(v) / 100);
    const x = HANDLE[0] * k + (w - PHOTO[0] * k) * px, y = HANDLE[1] * k + (h - PHOTO[1] * k) * py;
    latch.hidden = x < 20 || x > w - 20 || y < 10 || y > h - 10;
    latch.style.left = `${x}px`;
    latch.style.top = `${y}px`;
  }
  new ResizeObserver(place).observe(hero);
  place();

  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const text = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
  const tidy = (s) => s.normalize("NFC").toLowerCase().replace(/\s/g, "");
  async function keyFor(id, salt) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(tidy(id)), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 300000 }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function unlock(id, box) {
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(box.iv) }, await keyFor(id, bytes(box.salt)), bytes(box.data));
      const url = new TextDecoder().decode(plain);
      return url.startsWith("https://claude.ai/") ? url : "";
    } catch {
      return "";
    }
  }
  async function seal(id, url) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return { salt: text(salt), iv: text(iv), data: text(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(id, salt), new TextEncoder().encode(url))) };
  }
  function saved() {
    try {
      return JSON.parse(localStorage.getItem(SAVED));
    } catch {
      return null;
    }
  }
  const open = async (id) => {
    const mine = saved();
    return (mine && (await unlock(id, mine))) || unlock(id, portfolioData.lock);
  };
  function show(join) {
    joining = join;
    $("gateTitle").textContent = join ? t("아이디 등록", "Register an ID") : t("누구세요?", "Who is it?");
    $("gateLabel").textContent = join ? t("지금 쓰는 아이디", "Current ID") : t("아이디", "ID");
    $("gateNewBox").hidden = !join;
    $("gateIdBox").hidden = join && Boolean(opened);
    $("gateGo").textContent = join ? t("등록하기", "Register") : t("들어가기", "Enter");
    $("gateSwap").textContent = join ? t("돌아가기", "Back") : t("아이디 등록", "Register an ID");
    msg.textContent = "";
    $("gateId").value = $("gateNew").value = "";
    $(join && opened ? "gateNew" : "gateId").focus();
  }
  latch.addEventListener("click", () => {
    if (!portfolioData?.lock) return;
    gate.showModal();
    show(false);
  });
  $("gateClose").addEventListener("click", () => gate.close());
  gate.addEventListener("close", () => (opened = ""));
  $("gateSwap").addEventListener("click", () => show(!joining));
  $("gateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("gateGo").disabled) return;
    const id = $("gateId").value, fresh = $("gateNew").value;
    if (joining && tidy(fresh).length < 4) {
      msg.textContent = t("새 아이디는 4글자 이상으로 정해 주세요.", "Use at least 4 characters.");
      return $("gateNew").focus();
    }
    $("gateGo").disabled = true;
    msg.textContent = t("확인하는 중입니다.", "Checking.");
    const url = joining && opened ? opened : tidy(id) ? await open(id) : "";
    let done = false;
    if (url && joining) {
      try {
        localStorage.setItem(SAVED, JSON.stringify(await seal(fresh, url)));
        done = Boolean(saved());
      } catch {}
    }
    $("gateGo").disabled = false;
    if (!url) {
      msg.textContent = t("창문이 열리지 않습니다.", "The window stays shut.");
      return $("gateId").select();
    }
    if (joining) {
      if (done) show(false);
      msg.textContent = done ? t("등록했습니다. 새 아이디를 넣어 보세요.", "Registered. Try your new ID.") : t("이 브라우저에서는 등록할 수 없습니다.", "This browser cannot save it.");
      return;
    }
    opened = url;
    $("gateSwap").textContent = t("다른 아이디로 등록하기", "Register a different ID");
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = t("다시 열기", "Open again");
    msg.replaceChildren(t("창문이 열렸습니다. ", "The window is open. "), a);
    $("gateId").value = "";
    a.click();
  });
})();
