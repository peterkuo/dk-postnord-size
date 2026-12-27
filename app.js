'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG_KEY = 'dk-postnord-size.language';
const STORAGE_STATE_KEY = 'dk-postnord-size.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 2000, undoAction = null) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.replaceChildren();
  const msgSpan = document.createElement('span');
  msgSpan.textContent = String(message ?? '');
  toast.append(msgSpan);
  if (typeof undoAction === 'function') {
    const t = getTexts();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-undo';
    btn.textContent = t.undo;
    btn.onclick = () => {
      hideToast();
      undoAction();
    };
    toast.append(btn);
    durationMs = 4500;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG_KEY)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function getTexts() {
  return messages[activeLang()] || messages.en;
}

const DEFAULT_STATE = Object.freeze({
  mode: 'shop',
  weightKg: '',
  lengthCm: '35',
  widthCm: '24',
  heightCm: '14',
  showVatSplit: false,
  includeDaoLetter: true,
  activePreset: 'shoebox',
  activeTab: 'input'
});

let state = loadState();
let lastResetSnapshot = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STATE,
        weightKg: formatNumber(PRESETS.shoebox.weightKg, 1)
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return {
        ...DEFAULT_STATE,
        weightKg: formatNumber(PRESETS.shoebox.weightKg, 1)
      };
    }
    return {
      mode: parsed.mode === 'home' ? 'home' : 'shop',
      weightKg: typeof parsed.weightKg === 'string' ? parsed.weightKg : formatNumber(PRESETS.shoebox.weightKg, 1),
      lengthCm: typeof parsed.lengthCm === 'string' ? parsed.lengthCm : DEFAULT_STATE.lengthCm,
      widthCm: typeof parsed.widthCm === 'string' ? parsed.widthCm : DEFAULT_STATE.widthCm,
      heightCm: typeof parsed.heightCm === 'string' ? parsed.heightCm : DEFAULT_STATE.heightCm,
      showVatSplit: Boolean(parsed.showVatSplit),
      includeDaoLetter: parsed.includeDaoLetter !== false,
      activePreset: typeof parsed.activePreset === 'string' ? parsed.activePreset : '',
      activeTab: parsed.activeTab === 'results' ? 'results' : 'input'
    };
  } catch {
    return {
      ...DEFAULT_STATE,
      weightKg: formatNumber(PRESETS.shoebox.weightKg, 1)
    };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {}
}

function formatNumber(num, decimals = 1) {
  const lang = activeLang();
  const locale = lang === 'da' ? 'da-DK' : 'en-GB';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num);
}

function formatDkkFromOre(ore) {
  const lang = activeLang();
  const val = (Number(ore) || 0) / 100;
  const formatted = new Intl.NumberFormat(lang === 'da' ? 'da-DK' : 'en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val);
  return lang === 'da' ? `${formatted} kr.` : `${formatted} DKK`;
}

function formatTemplate(tpl, vars) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function translate() {
  const code = activeLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] != null) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-html]')) {
    const key = node.dataset.html;
    if (t[key] != null) {
      node.replaceChildren();
      const parts = String(t[key]).split(/(<strong>.*?<\/strong>)/g);
      for (const part of parts) {
        if (part.startsWith('<strong>') && part.endsWith('</strong>')) {
          const strong = document.createElement('strong');
          strong.textContent = part.slice(8, -9);
          node.append(strong);
        } else if (part) {
          node.append(document.createTextNode(part));
        }
      }
    }
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'dk-postnord-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  if (state.activePreset && PRESETS[state.activePreset]) {
    const p = PRESETS[state.activePreset];
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG_KEY, choice);
    else localStorage.removeItem(STORAGE_LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = getTexts();
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = t.appTitle;
    const summary = url ? `${t.shareSummary} ${url}` : t.shareSummary;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: t.shareSummary, url } : { title, text: t.shareSummary });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function syncControlsFromState() {
  for (const [id, field] of [
    ['weightKg', 'weightKg'],
    ['lengthCm', 'lengthCm'],
    ['widthCm', 'widthCm'],
    ['heightCm', 'heightCm']
  ]) {
    const inputEl = el(id);
    if (inputEl && inputEl.value !== state[field]) inputEl.value = state[field];
  }
  el('showVatSplit').checked = state.showVatSplit;
  el('includeDaoLetter').checked = state.includeDaoLetter;
  el('modeShop').classList.toggle('is-selected', state.mode === 'shop');
  el('modeHome').classList.toggle('is-selected', state.mode === 'home');

  for (const btn of document.querySelectorAll('.chip-btn')) {
    btn.classList.toggle('is-active', btn.dataset.preset === state.activePreset);
  }
  const weightNum = parseLocaleDecimal(state.weightKg, 0);
  for (const btn of document.querySelectorAll('.tier-btn')) {
    btn.classList.toggle('is-active', Math.abs(weightNum - Number(btn.dataset.weight)) < 0.001);
  }

  const isResults = state.activeTab === 'results';
  el('tabInput').setAttribute('aria-selected', String(!isResults));
  el('tabResults').setAttribute('aria-selected', String(isResults));
  el('panelInput').classList.toggle('is-active', !isResults);
  el('panelResults').classList.toggle('is-active', isResults);
  el('mobileSummaryBtn').hidden = isResults;
}

function renderGauge(label, currentStr, ratio, warnThreshold = 1) {
  const gauge = document.createElement('div');
  gauge.className = 'gauge';
  const head = document.createElement('div');
  head.className = 'gauge-head tabular';
  const lSpan = document.createElement('span');
  lSpan.textContent = label;
  const vSpan = document.createElement('span');
  vSpan.textContent = currentStr;
  head.append(lSpan, vSpan);

  const track = document.createElement('div');
  track.className = 'gauge-track';
  const fill = document.createElement('div');
  fill.className = 'gauge-fill';
  if (ratio > 1) fill.classList.add('is-over');
  else if (ratio > warnThreshold) fill.classList.add('is-warn');
  fill.style.width = `${Math.min(100, Math.max(0, Math.round(ratio * 100)))}%`;
  track.append(fill);

  gauge.append(head, track);
  return gauge;
}

function describeReason(reason, res, t) {
  const [minL, minW, minH] = res.minDimsMm.map(v => v / 10);
  switch (reason) {
    case 'incompleteInput': return t.reasonIncomplete;
    case 'belowMinDims': return formatTemplate(t.reasonBelowMinDims, { minL, minW, minH });
    case 'overMaxWeight': return formatTemplate(t.reasonOverMaxWeight, { maxKg: res.limits.maxWeightG / 1000 });
    case 'overMaxLength': return formatTemplate(t.reasonOverMaxLength, { maxCm: res.limits.maxLengthMm / 10 });
    case 'overMaxGirth': return formatTemplate(t.reasonOverMaxGirth, { maxCm: res.limits.maxLengthGirthMm / 10 });
    default: return '';
  }
}

function buildComparisonSummaryText(evalData) {
  const t = getTexts();
  const { input, results, best, daoLetter } = evalData;
  const dimsText = `${formatNumber(input.lengthMm / 10)} × ${formatNumber(input.widthMm / 10)} × ${formatNumber(input.heightMm / 10)} cm`;
  const lines = [
    `${t.appTitle} (${LAW_META.region}, ${LAW_META.taxYear})`,
    `${t.modeLabel}: ${input.mode === 'home' ? t.modeHome : t.modeShop}`,
    `${t.weightLabel}: ${formatNumber(input.weightKg, 2)} kg | ${dimsText} | ${t.girthSumLabel}: ${formatNumber(input.lengthPlusGirthMm / 10)} cm`,
    best
      ? `${t.heroBadgeBest}: ${best.name} (${best.product}) — ${formatDkkFromOre(best.totalOre)} (${best.tierLabel})`
      : `${t.heroBadgeNone}: ${t.heroNoneTitle}`
  ];
  for (const r of results) {
    if (r.eligible) {
      const feeNote = r.surchargeOre > 0 ? ` (+${formatDkkFromOre(r.surchargeOre)})` : '';
      lines.push(`- ${r.name}: ${formatDkkFromOre(r.totalOre)} [${r.tierLabel}]${feeNote}`);
    } else {
      lines.push(`- ${r.name}: ${t.statusRejected} (${r.reasons.map(x => describeReason(x, r, t)).join(' ')})`);
    }
  }
  if (daoLetter.eligible) {
    lines.push(`* ${t.daoLetterTitle}: ${formatDkkFromOre(daoLetter.ore)} (${daoLetter.tier})`);
  }
  return lines.join('\n');
}

let latestEval = null;

function render() {
  syncControlsFromState();
  const t = getTexts();

  // Check tariff reviewDue via Date.UTC() (R130)
  const expiryBanner = el('expiryBanner');
  if (expiryBanner) {
    expiryBanner.hidden = !isTariffReviewOverdue(Date.now(), LAW_META);
  }

  const evalData = evaluateShipment({
    mode: state.mode,
    weightKg: state.weightKg,
    lengthCm: state.lengthCm,
    widthCm: state.widthCm,
    heightCm: state.heightCm,
    showVatSplit: state.showVatSplit,
    includeDaoLetter: state.includeDaoLetter
  });
  latestEval = evalData;

  const { input, results, best, bestIds, daoLetter } = evalData;
  const incomplete = input.weightG <= 0 || input.lengthMm <= 0 || input.widthMm <= 0 || input.heightMm <= 0;

  // Geometry bar
  el('geoLongest').textContent = `${formatNumber(input.lengthMm / 10)} cm`;
  el('geoGirth').textContent = `${formatNumber(input.lengthPlusGirthMm / 10)} cm`;
  el('geoGlsClass').textContent = input.glsSizeClass;

  // Print header meta
  el('printMeta').textContent = `${formatNumber(input.weightKg, 2)} kg · ${formatNumber(input.lengthMm / 10)}×${formatNumber(input.widthMm / 10)}×${formatNumber(input.heightMm / 10)} cm · ${input.mode === 'home' ? t.modeHome : t.modeShop}`;

  // Hero & mobile summary bar
  const heroCard = el('heroCard');
  const heroBadge = el('heroBadge');
  const heroTitle = el('heroTitle');
  const heroDesc = el('heroDesc');
  const heroPrice = el('heroPrice');
  const mobileBarText = el('mobileSummaryText');

  if (incomplete) {
    heroCard.classList.add('is-none');
    heroBadge.textContent = t.heroBadgeEmpty;
    heroTitle.textContent = t.heroEmptyTitle;
    heroDesc.textContent = t.heroEmptyDesc;
    heroPrice.textContent = '—';
    mobileBarText.textContent = `${t.heroBadgeEmpty}`;
  } else if (best) {
    heroCard.classList.remove('is-none');
    heroBadge.textContent = t.heroBadgeBest;
    heroTitle.textContent = `${best.name} · ${best.product}`;
    heroDesc.textContent = best.surchargeOre > 0
      ? formatTemplate(t.heroBestSurchargeNote, { tier: best.tierLabel })
      : formatTemplate(t.heroBestNote, { tier: best.tierLabel });
    heroPrice.textContent = formatDkkFromOre(best.totalOre);
    mobileBarText.textContent = `${t.mobileBestPrefix} ${best.name} · ${formatDkkFromOre(best.totalOre)}`;
  } else {
    heroCard.classList.add('is-none');
    heroBadge.textContent = t.heroBadgeNone;
    heroTitle.textContent = t.heroNoneTitle;
    heroDesc.textContent = t.heroNoneDesc;
    heroPrice.textContent = t.statusRejected;
    mobileBarText.textContent = t.mobileNoneBest;
  }

  // DAO Brev advisory
  const letterCard = el('daoLetterCard');
  if (daoLetter.eligible) {
    letterCard.hidden = false;
    el('daoLetterDesc').textContent = formatTemplate(t.daoLetterDesc, { tier: daoLetter.tier });
    el('daoLetterPrice').textContent = formatDkkFromOre(daoLetter.ore);
  } else {
    letterCard.hidden = true;
  }

  // Carrier comparison cards
  const cardsContainer = el('carrierCards');
  cardsContainer.replaceChildren();
  const ordered = [...results].sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    if (a.eligible && b.eligible) return a.totalOre - b.totalOre;
    return 0;
  });

  for (const r of ordered) {
    const isBest = r.eligible && bestIds.includes(r.carrierId);
    const card = document.createElement('article');
    card.className = 'carrier-card';
    if (isBest) card.classList.add('is-best');
    if (!r.eligible) card.classList.add('is-rejected');

    const top = document.createElement('div');
    top.className = 'cc-top';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'cc-title-wrap';
    const nameEl = document.createElement('span');
    nameEl.className = 'cc-name';
    nameEl.textContent = r.name;
    const prodEl = document.createElement('span');
    prodEl.className = 'cc-product';
    prodEl.textContent = r.product;
    const badge = document.createElement('span');
    badge.className = 'cc-badge';
    if (!r.eligible) {
      badge.classList.add('is-no');
      badge.textContent = t.statusRejected;
    } else if (isBest) {
      badge.classList.add('is-best');
      badge.textContent = t.statusBest;
    } else if (r.surchargeOre > 0) {
      badge.classList.add('is-warn');
      badge.textContent = t.statusSurcharge;
    } else {
      badge.classList.add('is-ok');
      badge.textContent = t.statusOk;
    }
    titleWrap.append(nameEl, badge, prodEl);

    const priceWrap = document.createElement('div');
    priceWrap.className = 'cc-price-wrap';
    const priceEl = document.createElement('div');
    priceEl.className = 'cc-price tabular';
    priceEl.dir = 'ltr';
    priceEl.textContent = r.eligible ? formatDkkFromOre(r.totalOre) : '—';
    const tierEl = document.createElement('div');
    tierEl.className = 'cc-tier tabular';
    tierEl.textContent = r.eligible ? `${t.tierLabel}: ${r.tierLabel}` : '';
    priceWrap.append(priceEl, tierEl);

    top.append(titleWrap, priceWrap);
    card.append(top);

    // Gauges (preserve exact decimals at boundary values such as 120.2 cm or 0.25 kg)
    const weightDec = input.weightG % 100 ? 2 : 1;
    const lenDec = input.lengthMm % 10 ? 1 : 0;
    const girthDec = input.lengthPlusGirthMm % 10 ? 1 : 0;
    const gauges = document.createElement('div');
    gauges.className = 'cc-gauges';
    gauges.append(
      renderGauge(
        t.limitWeight,
        `${formatNumber(input.weightKg, weightDec)} / ${r.limits.maxWeightG / 1000} kg`,
        r.weightRatio
      ),
      renderGauge(
        t.limitLength,
        `${formatNumber(input.lengthMm / 10, lenDec)} / ${r.limits.maxLengthMm / 10} cm`,
        r.lengthRatio,
        r.carrierId === 'postnord' ? POSTNORD_VOLUME_THRESHOLD_MM / r.limits.maxLengthMm : 1
      ),
      renderGauge(
        t.limitGirth,
        `${formatNumber(input.lengthPlusGirthMm / 10, girthDec)} / ${r.limits.maxLengthGirthMm / 10} cm`,
        r.girthRatio
      )
    );
    card.append(gauges);

    // Notes / fees / reasons
    const notes = document.createElement('div');
    notes.className = 'cc-notes';
    if (!r.eligible) {
      for (const reason of r.reasons) {
        const p = document.createElement('span');
        p.className = 'cc-note-err';
        p.textContent = describeReason(reason, r, t);
        notes.append(p);
      }
    } else {
      if (r.surchargeOre > 0) {
        const p = document.createElement('span');
        p.className = 'cc-note-warn';
        p.textContent = `${t.basePriceLabel}: ${formatDkkFromOre(r.baseOre)} + ${t.surchargeLabel}: ${formatDkkFromOre(r.surchargeOre)} — ${t.advVolumeSurcharge}`;
        notes.append(p);
      }
      if (r.advisories.includes('belowMinWeight')) {
        const p = document.createElement('span');
        p.className = 'cc-note-warn';
        p.textContent = t.advBelowMinWeight;
        notes.append(p);
      }
      if (input.showVatSplit) {
        const p = document.createElement('span');
        p.className = 'tabular';
        p.textContent = formatTemplate(t.vatSplitLine, {
          preVat: formatDkkFromOre(r.vat.preVatOre),
          vat: formatDkkFromOre(r.vat.vatOre)
        });
        notes.append(p);
      }
    }
    if (notes.childElementCount > 0) card.append(notes);
    cardsContainer.append(card);
  }
}

// Event bindings
el('modeShop').onclick = () => {
  state.mode = 'shop';
  saveState();
  if (state.activePreset && PRESETS[state.activePreset]) {
    const p = PRESETS[state.activePreset];
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
  }
  render();
};
el('modeHome').onclick = () => {
  state.mode = 'home';
  saveState();
  if (state.activePreset && PRESETS[state.activePreset]) {
    const p = PRESETS[state.activePreset];
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
  }
  render();
};

for (const btn of document.querySelectorAll('.chip-btn')) {
  btn.onclick = () => {
    const key = btn.dataset.preset;
    const p = PRESETS[key];
    if (!p) return;
    state.mode = p.mode;
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
    state.activePreset = key;
    saveState();
    render();
    showToast(getTexts().sampleToast);
  };
}

for (const btn of document.querySelectorAll('.tier-btn')) {
  btn.onclick = () => {
    const w = Number(btn.dataset.weight);
    state.weightKg = formatNumber(w, w < 1 ? 1 : 0);
    state.activePreset = '';
    saveState();
    render();
  };
}

for (const [id, field] of [
  ['weightKg', 'weightKg'],
  ['lengthCm', 'lengthCm'],
  ['widthCm', 'widthCm'],
  ['heightCm', 'heightCm']
]) {
  el(id).oninput = e => {
    state[field] = e.target.value;
    state.activePreset = '';
    saveState();
    render();
  };
}

el('showVatSplit').onchange = e => {
  state.showVatSplit = e.target.checked;
  saveState();
  if (state.activePreset && PRESETS[state.activePreset]) {
    const p = PRESETS[state.activePreset];
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
  }
  render();
};

el('includeDaoLetter').onchange = e => {
  state.includeDaoLetter = e.target.checked;
  saveState();
  if (state.activePreset && PRESETS[state.activePreset]) {
    const p = PRESETS[state.activePreset];
    state.weightKg = formatNumber(p.weightKg, 1);
    state.lengthCm = formatNumber(p.lengthCm, p.lengthCm % 1 ? 1 : 0);
    state.widthCm = formatNumber(p.widthCm, p.widthCm % 1 ? 1 : 0);
    state.heightCm = formatNumber(p.heightCm, p.heightCm % 1 ? 1 : 0);
  }
  render();
};

el('resetBtn').onclick = () => {
  lastResetSnapshot = { ...state };
  state = {
    ...state,
    weightKg: '',
    lengthCm: '',
    widthCm: '',
    heightCm: '',
    activePreset: ''
  };
  saveState();
  render();
  showToast(getTexts().resetToast, 4500, () => {
    if (lastResetSnapshot) {
      state = { ...lastResetSnapshot };
      lastResetSnapshot = null;
      saveState();
      render();
      showToast(getTexts().restoredToast);
    }
  });
};

el('tabInput').onclick = () => {
  state.activeTab = 'input';
  saveState();
  syncControlsFromState();
};
el('tabResults').onclick = () => {
  state.activeTab = 'results';
  saveState();
  syncControlsFromState();
};
el('mobileSummaryBtn').onclick = () => {
  state.activeTab = 'results';
  saveState();
  syncControlsFromState();
};

el('copySummaryBtn').onclick = async () => {
  if (!latestEval) return;
  const t = getTexts();
  const text = buildComparisonSummaryText(latestEval);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.summaryCopied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.summaryCopied : t.shareFailed);
  } catch {
    showToast(t.shareFailed);
  }
};

el('printBtn').onclick = () => {
  window.print();
};

document.addEventListener('keydown', e => {
  if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!dialog.open) {
    e.preventDefault();
    dialog.showModal();
  }
});

translate();
