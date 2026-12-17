const PLANS = {
  FREE: {
    name: "FREE",
    priceLabel: "0 ₸ / ай",
    dailyLimit: 2,
    maxDuration: 5,
    allowedQualities: ["720p"],
    subscriptionDays: 0,
  },
  START: {
    name: "START",
    priceLabel: "6 499 ₸ / ай",
    dailyLimit: 15,
    maxDuration: 5,
    allowedQualities: ["720p", "1080p", "2K"],
    subscriptionDays: 30,
  },
  PRO: {
    name: "PRO",
    priceLabel: "12 999 ₸ / ай",
    dailyLimit: 30,
    maxDuration: 10,
    allowedQualities: ["720p", "1080p", "2K", "4K"],
    subscriptionDays: 30,
  },
};

const STORAGE_KEY = "mega_ai_state_v1";

const planBadge = document.getElementById("planBadge");
const usageBadge = document.getElementById("usageBadge");
const videoForm = document.getElementById("videoForm");
const promptInput = document.getElementById("promptInput");
const qualitySelect = document.getElementById("qualitySelect");
const durationSelect = document.getElementById("durationSelect");
const langSelect = document.getElementById("langSelect");
const voiceSelect = document.getElementById("voiceSelect");
const enhanceBtn = document.getElementById("enhanceBtn");

const resultBox = document.getElementById("resultBox");
const resultTitle = document.getElementById("resultTitle");
const resultSummary = document.getElementById("resultSummary");
const resultPrompt = document.getElementById("resultPrompt");
const resultNote = document.getElementById("resultNote");
const planButtons = document.querySelectorAll(".select-plan-btn");

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadState() {
  const today = getTodayKey();
  const fallback = {
    plan: "FREE",
    expiresAt: null,
    usageDate: today,
    usedToday: 0,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);

    if (parsed.usageDate !== today) {
      parsed.usageDate = today;
      parsed.usedToday = 0;
    }

    if (
      parsed.plan !== "FREE" &&
      parsed.expiresAt &&
      Date.now() > parsed.expiresAt
    ) {
      parsed.plan = "FREE";
      parsed.expiresAt = null;
    }

    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function renderUI() {
  const planConfig = PLANS[state.plan] || PLANS.FREE;
  planBadge.textContent = `Тариф: ${planConfig.name} (${planConfig.priceLabel})`;
  usageBadge.textContent = `Бүгін: ${state.usedToday} / ${planConfig.dailyLimit} видео`;
}

function showMessage(title, summary, bodyText, note) {
  resultBox.classList.remove("hidden");
  resultTitle.textContent = title;
  resultSummary.textContent = summary;
  resultPrompt.textContent = bodyText;
  resultNote.textContent = note;
}

function validateRequest(duration, quality) {
  const planConfig = PLANS[state.plan] || PLANS.FREE;

  if (state.usedToday >= planConfig.dailyLimit) {
    return `Бүгінгі лимит (${planConfig.dailyLimit} видео) таусылды. Ертең жаңарады немесе жоғары тарифті таңда.`;
  }

  if (!planConfig.allowedQualities.includes(quality)) {
    return `${planConfig.name} тарифінде ${quality} сапасы қолжетімсіз. Рұқсат етілген сапа: ${planConfig.allowedQualities.join(", ")}.`;
  }

  if (duration > planConfig.maxDuration) {
    return `${planConfig.name} тарифінде максимум ${planConfig.maxDuration} секундтық видеоға рұқсат бар.`;
  }

  return null;
}

planButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selectedPlan = btn.dataset.plan;
    const target = PLANS[selectedPlan];
    if (!target) return;

    if (selectedPlan === "FREE") {
      state.plan = "FREE";
      state.expiresAt = null;
      saveState(state);
      renderUI();
      showMessage(
        "FREE тарифі белсендірілді",
        "Бағасы: 0 ₸ | Күндізгі лимит: 2 видео",
        "Тариф: FREE",
        "Ескерту: нақты жазылым мен төлем кезінде серверлік тексеру (Cloudflare Worker + төлем провайдері) қосылады."
      );
      return;
    }

    const demoActivate = confirm(
      `${target.name} тарифі (${target.priceLabel}, 30 күн) — төлем жүйесі әлі қосылмаған.\n\nТест ретінде уақытша демо-режимде қосып көргің келе ме?`
    );

    if (demoActivate) {
      state.plan = selectedPlan;
      state.expiresAt = Date.now() + target.subscriptionDays * 24 * 60 * 60 * 1000;
      saveState(state);
      renderUI();
      showMessage(
        `${target.name} тарифі (ДЕМО) қосылды`,
        `Бағасы: ${target.priceLabel} | Күндізгі лимит: ${target.dailyLimit} видео | Мерзімі: 30 күн`,
        `Тариф: ${target.name}\nСапалар: ${target.allowedQualities.join(", ")}\nМакс ұзақтық: ${target.maxDuration} сек`,
        "Бұл уақытша браузерлік демо. Нақты төлем қабылдау үшін төлем шлюзі мен серверлік база қосу қажет."
      );
    }
  });
});

enhanceBtn.addEventListener("click", () => {
  const rawPrompt = promptInput.value.trim();
  if (!rawPrompt) {
    alert("Алдымен видео сипаттамасын жаз.");
    return;
  }

  const quality = qualitySelect.value;
  const duration = Number(durationSelect.value);
  const lang = langSelect.value;
  const voice = voiceSelect.value;

  showMessage(
    "Дайындалған промпт (алдын ала қарау)",
    `Тариф: ${state.plan} | Сапа: ${quality} | Ұзақтық: ${duration} сек | Тіл: ${lang} | Дауыс: ${voice}`,
    `Cinematic scene based on idea: "${rawPrompt}". Resolution: ${quality}, duration: ${duration}s, voiceover language: ${lang} (${voice}).`,
    "Бұл алдын ала дайындалған мәтін. Нақты AI генерациялау келесі қадамда сервер арқылы қосылады."
  );
});

videoForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const rawPrompt = promptInput.value.trim();
  if (!rawPrompt) {
    alert("Видео сипаттамасын жаз.");
    return;
  }

  const quality = qualitySelect.value;
  const duration = Number(durationSelect.value);
  const lang = langSelect.value;
  const voice = voiceSelect.value;

  const errorMsg = validateRequest(duration, quality);
  if (errorMsg) {
    showMessage(
      "Лимит немесе тариф шектеуі",
      `Ағымдағы тариф: ${state.plan} (${state.usedToday}/${PLANS[state.plan].dailyLimit})`,
      errorMsg,
      "Тарифті «Тарифтер» бөлімінен өзгертіп көруге болады."
    );
    return;
  }

  state.usedToday += 1;
  saveState(state);
  renderUI();

  showMessage(
    "Сұраныс тіркелді (тест режимі)",
    `Тариф: ${state.plan} | Бүгін пайдаланылды: ${state.usedToday}/${PLANS[state.plan].dailyLimit}`,
    `Идея: ${rawPrompt}\nСапа: ${quality}\nҰзақтық: ${duration} сек\nДауыс: ${lang} / ${voice}`,
    "Нақты видео файл жасау үшін видео генерациялау AI API-ін және Cloudflare Worker серверін қосу қажет."
  );
});

renderUI();
