// ===============================
// VARIABLES
// ===============================
const app = document.getElementById("app");

let currentPage = "password";
let pageHistory = [];
let wrongPasswordCount = 0;

let musicStarted = false;
let bgMusic = null;
let isLinkPage = false;

// ===============================
// HELPERS
// ===============================
function clearScreen() {
  if (!app) return;
  app.innerHTML = "";
}

function createCard() {
  const card = document.createElement("div");
  card.className = "card";
  return card;
}

function createButton(text, callback) {
  const btn = document.createElement("button");
  btn.className = "main-btn";
  btn.textContent = text;
  btn.onclick = callback;
  return btn;
}

// ===============================
// TYPE WRITER
// ===============================
function typeWriter(element, text = "", speed = 28, callback = null) {
  element.innerHTML = "";
  let i = 0;

  function write() {
    if (i < text.length) {
      const ch = text.charAt(i);
      element.innerHTML += ch === "\n" ? "<br>" : ch;
      i++;
      setTimeout(write, speed);
    } else if (callback) {
      setTimeout(callback, 300);
    }
  }

  write();
}

// ===============================
// NAVIGATION
// ===============================
function goBack() {
  if (pageHistory.length === 0) return;
  currentPage = pageHistory.pop();
  renderPage();
}

function goTo(pageName) {
  const card = document.querySelector(".card");

  const commit = () => {
    if (currentPage !== pageName) {
      pageHistory.push(currentPage);
    }
    currentPage = pageName;
    renderPage();
  };

  if (card) {
    card.classList.add("hide");
    setTimeout(commit, 350);
  } else {
    commit();
  }
}

// ===============================
// MUSIC
// ===============================
function pauseMusic() {
  if (bgMusic && !bgMusic.paused) {
    bgMusic.pause();
  }
}

function resumeMusic() {
  if (isLinkPage) return;
  if (bgMusic && bgMusic.paused) {
    bgMusic.play().catch(() => {});
  }
}

function startMusic() {
  if (musicStarted) return;
  musicStarted = true;

  bgMusic = document.createElement("audio");
  bgMusic.src = "./assets/music.mp3";
  bgMusic.loop = true;
  bgMusic.volume = 0.35;
  document.body.appendChild(bgMusic);

  bgMusic.play().catch((e) => {
    console.log("Music autoplay blocked or missing file:", e);
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pauseMusic();
  } else {
    resumeMusic();
  }
});

// ===============================
// RENDERERS
// ===============================
function renderPage() {
  clearScreen();

  if (typeof pages === "undefined" || !pages) {
    console.error("`pages` object is not defined.");
    return;
  }

  const page = pages[currentPage];
  if (!page) {
    console.warn("Page not found:", currentPage);
    return;
  }

  isLinkPage = page.type === "link";

  switch (page.type) {
    case "password":
      renderPassword(page);
      break;
    case "message":
      renderMessage(page);
      break;
    case "link":
      renderLink(page);
      break;
    case "ring":
      renderRing(page);
      break;
    case "ending":
      renderEnding(page);
      break;
    default:
      console.warn("Unknown page type:", page.type);
  }
}

function renderPassword(page) {
  const card = createCard();

  const title = document.createElement("h2");
  title.className = "title";
  title.textContent = page.title;

  const input = document.createElement("input");
  input.className = "password-input";
  input.placeholder = page.placeholder || "";
  input.type = "password";

  const hint = document.createElement("div");
  hint.className = "hint";

  const button = createButton(page.button || "دخول", () => {
    if (input.value === page.password) {
      wrongPasswordCount = 0;
      goTo(page.next);
    } else {
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");

      const wrongList = page.wrong || ["غلط، جرب تاني"];
      hint.textContent = wrongList[Math.min(wrongPasswordCount, wrongList.length - 1)];
      wrongPasswordCount++;
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") button.click();
  });

  card.append(title, input, button, hint);
  app.appendChild(card);
}

function renderMessage(page) {
  const card = createCard();

  if (page.title) {
    const title = document.createElement("h2");
    title.className = "title";
    title.textContent = page.title;
    card.appendChild(title);
  }

  const message = document.createElement("div");
  message.className = "message";
  card.appendChild(message);

  const buttons = document.createElement("div");
  buttons.className = "buttons";
  buttons.style.opacity = "0";
  buttons.style.transform = "translateY(15px)";

  typeWriter(message, page.text || "", 28, () => {
    buttons.style.transition = ".45s";
    buttons.style.opacity = "1";
    buttons.style.transform = "translateY(0)";
  });

  (page.buttons || []).forEach((btn) => {
    const button = createButton(btn.text, () => goTo(btn.next));
    if (btn.wrong) button.classList.add("wrong-btn");
    buttons.appendChild(button);
  });

  card.appendChild(buttons);

  if (currentPage !== "password") {
    const back = document.createElement("button");
    back.className = "back-btn";
    back.textContent = "رجعني أبص على حاجة";
    back.onclick = goBack;
    card.appendChild(back);
  }

  app.appendChild(card);
}

function renderLink(page) {
  pauseMusic();

  const card = createCard();

  const title = document.createElement("h2");
  title.className = "title";
  title.textContent = page.title;

  const link = document.createElement("a");
  link.href = page.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = page.linkText;
  link.className = "flower-link";
  link.style.display = "block";
  link.style.marginBottom = "15px";

  card.append(title, link);

  if (page.next) {
    const next = createButton("كمل", () => goTo(page.next));
    card.appendChild(next);
  }

  const back = document.createElement("button");
  back.className = "back-btn";
  back.textContent = "رجوع";
  back.onclick = () => {
    isLinkPage = false;
    goBack();
    setTimeout(resumeMusic, 400);
  };

  card.appendChild(back);
  app.appendChild(card);
}

function renderRing(page) {
  const card = createCard();

  const title = document.createElement("h2");
  title.className = "title";
  title.textContent = page.title;

  const box = document.createElement("div");
  box.className = "ring-box";
  box.innerHTML = `
    <svg class="ring-svg" viewBox="0 0 320 260">
      <g class="lid"><rect x="40" y="35" width="240" height="85" rx="16" fill="#ff6ea8"/></g>
      <g class="base"><rect x="40" y="110" width="240" height="100" rx="18" fill="#ff8fbd"/></g>
      <g class="ring-group">
        <circle cx="160" cy="120" r="22" fill="none" stroke="#d6b14a" stroke-width="8"/>
        <polygon points="160,78 150,98 170,98" fill="#dff8ff" stroke="#9fd7ff" stroke-width="2"/>
      </g>
    </svg>
  `;

  const message = document.createElement("div");
  message.className = "message";

  const buttons = document.createElement("div");
  buttons.className = "buttons";

  box.onclick = () => {
    box.classList.add("opened");
    typeWriter(message, page.text || "");
    buttons.innerHTML = "";

    buttons.appendChild(createButton(page.yesButton, () => goTo("ending")));

    const noBtn = createButton(page.noButton, () => goTo("ringNo"));
    noBtn.classList.add("wrong-btn");
    buttons.appendChild(noBtn);
  };

  card.append(title, box, message, buttons);
  app.appendChild(card);
}

function renderEnding() {
  const card = createCard();

  const message = document.createElement("div");
  message.className = "message ending-text";

  const buttons = document.createElement("div");
  buttons.className = "buttons";
  buttons.style.opacity = "0";
  buttons.style.transform = "translateY(15px)";

  const endingText = `أتمنى الهبل ده كله يكون فرحك، ومكنش طول زيادة أو رغيت، بس عايزك تعرفي إني بحبك أوي.

وأتمنى بعد ما تشوفيه، وأول حاجة تعمليها لما تخلصيه، إنك تتصلي بيا علشان أشوف رد فعلك كامل زي ما هو.

واتمنى بجد اني اسمع منك بحبك بعد ما تقري كل ده

وخلي اللينك ده عندك، علشان ممكن أزود فيه حاجة بعدين.

❤️ بحبك ❤️`;

  typeWriter(message, endingText, 38, () => {
    buttons.style.transition = ".45s";
    buttons.style.opacity = "1";
    buttons.style.transform = "translateY(0)";
  });

  const againButton = createButton("نقول تاني", () => {
    pageHistory = [];
    currentPage = "pathChoice";
    renderPage();
  });

  buttons.appendChild(againButton);
  card.append(message, buttons);
  app.appendChild(card);
}

// ===============================
// START
// ===============================
function createFloatingHearts() {
  const container = document.getElementById("hearts");
  if (!container) return;

  const shapes = ["🤍", "🩷", "💕", "🎀", "♡", "✨"];

  setInterval(() => {
    const item = document.createElement("div");
    item.className = "float-heart";
    item.textContent = shapes[Math.floor(Math.random() * shapes.length)];
    item.style.left = Math.random() * 100 + "vw";
    item.style.fontSize = 18 + Math.random() * 18 + "px";
    item.style.animationDuration = 10 + Math.random() * 8 + "s";
    container.appendChild(item);

    setTimeout(() => item.remove(), 18000);
  }, 500);
}

createFloatingHearts();
renderPage();

document.addEventListener("click", startMusic, { once: true });
document.addEventListener("touchstart", startMusic, { once: true });
