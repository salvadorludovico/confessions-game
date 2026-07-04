// Confessions Game — lógica da sessão.
// Sorteia categoria (dado 1-5), mostra uma pergunta original sem repetir na sessão.

(function () {
  "use strict";

  const STORAGE_KEY = "confessions:used:v1";

  const els = {
    stage: document.getElementById("stage"),
    dice: document.getElementById("dice"),
    categoryLabel: document.getElementById("categoryLabel"),
    question: document.getElementById("question"),
    notice: document.getElementById("notice"),
    counter: document.getElementById("counter"),
    rollBtn: document.getElementById("rollBtn"),
    passBtn: document.getElementById("passBtn"),
    resetBtn: document.getElementById("resetBtn")
  };

  // used = { carreira: [indices...], ... }; total = quantas perguntas já rolaram.
  let used = loadUsed();
  let total = countUsed(used);
  let currentCategory = null; // key da categoria atual
  let noticeTimer = null;

  // --- Persistência ---------------------------------------------------------
  function emptyUsed() {
    return { carreira: [], dinheiro: [], relacionamentos: [], familia: [], curinga: [] };
  }

  function loadUsed() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyUsed();
      const parsed = JSON.parse(raw);
      const base = emptyUsed();
      for (const key of Object.keys(base)) {
        if (Array.isArray(parsed[key])) base[key] = parsed[key];
      }
      return base;
    } catch (e) {
      return emptyUsed();
    }
  }

  function saveUsed() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(used));
    } catch (e) {
      /* modo privado / storage cheio: segue sem persistir */
    }
  }

  function countUsed(u) {
    return Object.keys(u).reduce((sum, key) => sum + u[key].length, 0);
  }

  // --- Sorteio --------------------------------------------------------------
  function rollDie() {
    return Math.floor(Math.random() * 5) + 1; // 1..5
  }

  // Escolhe uma pergunta ainda não usada da categoria. Se acabaram, reinicia o pool.
  function pickQuestion(categoryKey) {
    const pool = QUESTIONS[categoryKey];
    let usedList = used[categoryKey];

    if (usedList.length >= pool.length) {
      // Todas já sairam nesta sessão: reinicia só o pool desta categoria.
      used[categoryKey] = [];
      usedList = used[categoryKey];
      showNotice("Já passamos por todas dessa categoria — recomeçando esse tema.");
    }

    const available = [];
    for (let i = 0; i < pool.length; i++) {
      if (!usedList.includes(i)) available.push(i);
    }

    const index = available[Math.floor(Math.random() * available.length)];
    usedList.push(index);
    total += 1;
    saveUsed();
    return pool[index];
  }

  // --- UI -------------------------------------------------------------------
  function updateCounter() {
    els.counter.textContent = total === 1 ? "1 pergunta" : total + " perguntas";
  }

  function showNotice(text) {
    els.notice.textContent = text;
    els.notice.classList.add("show");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () {
      els.notice.classList.remove("show");
    }, 4200);
  }

  function clearNotice() {
    els.notice.classList.remove("show");
  }

  function renderCategory(categoryKey) {
    const num = Object.keys(CATEGORIES).find(function (n) {
      return CATEGORIES[n].key === categoryKey;
    });
    const cat = CATEGORIES[num];
    els.categoryLabel.textContent = cat.label;
    els.dice.textContent = cat.emoji;
  }

  function swapQuestion(text) {
    els.stage.classList.add("swapping");
    setTimeout(function () {
      els.question.textContent = text;
      els.stage.classList.remove("swapping");
    }, 200);
  }

  function animateDice() {
    els.dice.classList.remove("rolling");
    // força reflow pra reiniciar a animação
    void els.dice.offsetWidth;
    els.dice.classList.add("rolling");
  }

  // --- Ações ----------------------------------------------------------------
  function roll() {
    clearNotice();
    els.dice.textContent = "🎲";
    animateDice();

    const die = rollDie();
    const categoryKey = CATEGORIES[die].key;
    currentCategory = categoryKey;

    // Deixa o dado girar antes de revelar a categoria e a pergunta.
    setTimeout(function () {
      renderCategory(categoryKey);
      const q = pickQuestion(categoryKey);
      swapQuestion(q);
      updateCounter();
      els.passBtn.disabled = false;
    }, 520);
  }

  function pass() {
    if (!currentCategory) return;
    clearNotice();
    const q = pickQuestion(currentCategory);
    swapQuestion(q);
    updateCounter();
  }

  function reset() {
    used = emptyUsed();
    total = 0;
    currentCategory = null;
    saveUsed();
    clearNotice();
    els.dice.textContent = "🎲";
    els.categoryLabel.textContent = "Pronto?";
    els.question.innerHTML =
      "Toque em <strong>Rolar o dado</strong> pra começar. Fale de verdade — ou passe o celular pra quem tiver coragem.";
    els.passBtn.disabled = true;
    updateCounter();
    showNotice("Sessão reiniciada.");
  }

  // --- Bind -----------------------------------------------------------------
  els.rollBtn.addEventListener("click", roll);
  els.passBtn.addEventListener("click", pass);
  els.resetBtn.addEventListener("click", reset);

  updateCounter();

  // --- Service worker (PWA) -------------------------------------------------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
