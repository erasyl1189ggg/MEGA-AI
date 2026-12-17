const API_BASE_URL = "https://mega-ai-api.erasyl1189.workers.dev";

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
      Date.now() > parsed.
