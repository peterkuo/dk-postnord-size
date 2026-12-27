'use strict';

// Denmark domestic parcel weight, dimension & rate matcher (PostNord, DAO, GLS).
// All monetary values are stored in integer øre (1 DKK = 100 øre),
// dimensions in integer millimetres (1 cm = 10 mm), and weights in integer grams (1 kg = 1000 g).

const LAW_META = Object.freeze({
  region: 'DK',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'PostNord Danmark, dao (dao.as) & GLS Denmark',
  officialUrl: 'https://www.postnord.dk/sende/pakker/priser-indland/'
});

const DANISH_VAT_RATE = 0.25;
const POSTNORD_VOLUME_SURCHARGE_ORE = 9500; // +95,00 DKK when longest side is > 120 cm and <= 150 cm
const POSTNORD_VOLUME_THRESHOLD_MM = 1200;

const CARRIERS = Object.freeze({
  postnord: Object.freeze({
    id: 'postnord',
    name: 'PostNord',
    products: Object.freeze({
      shop: 'Postpakke Collect (Pakkeshop / Pakkeboks)',
      home: 'Postpakke Home (Hjemmelevering)'
    }),
    minWeightG: 150,
    minDimsMm: Object.freeze([150, 100, 15]), // 15 x 10 x 1.5 cm
    limits: Object.freeze({
      shop: Object.freeze({ maxWeightG: 20000, maxLengthMm: 1500, maxLengthGirthMm: 3000 }),
      home: Object.freeze({ maxWeightG: 20000, maxLengthMm: 1500, maxLengthGirthMm: 3000 })
    }),
    tiers: Object.freeze({
      shop: Object.freeze([
        { maxG: 1000, ore: 4500, label: '0–1 kg' },
        { maxG: 2000, ore: 5600, label: '1–2 kg' },
        { maxG: 5000, ore: 8200, label: '2–5 kg' },
        { maxG: 10000, ore: 11200, label: '5–10 kg' },
        { maxG: 15000, ore: 13000, label: '10–15 kg' },
        { maxG: 20000, ore: 13000, label: '15–20 kg' }
      ]),
      home: Object.freeze([
        { maxG: 1000, ore: 6000, label: '0–1 kg' },
        { maxG: 2000, ore: 7200, label: '1–2 kg' },
        { maxG: 5000, ore: 9700, label: '2–5 kg' },
        { maxG: 10000, ore: 12700, label: '5–10 kg' },
        { maxG: 15000, ore: 16700, label: '10–15 kg' },
        { maxG: 20000, ore: 17700, label: '15–20 kg' }
      ])
    })
  }),
  dao: Object.freeze({
    id: 'dao',
    name: 'DAO',
    products: Object.freeze({
      shop: 'daoSHOP (Pakkeshop)',
      home: 'daoHOME (Hjemmelevering)'
    }),
    minWeightG: 0,
    minDimsMm: Object.freeze([150, 100, 10]), // 15 x 10 x 1 cm
    limits: Object.freeze({
      shop: Object.freeze({ maxWeightG: 10000, maxLengthMm: 800, maxLengthGirthMm: 2400 }),
      home: Object.freeze({ maxWeightG: 5000, maxLengthMm: 550, maxLengthGirthMm: 1200 })
    }),
    tiers: Object.freeze({
      shop: Object.freeze([
        { maxG: 1000, ore: 4300, label: '0–1 kg' },
        { maxG: 3000, ore: 5400, label: '1–3 kg' },
        { maxG: 5000, ore: 6900, label: '3–5 kg' },
        { maxG: 10000, ore: 10900, label: '5–10 kg' }
      ]),
      home: Object.freeze([
        { maxG: 1000, ore: 4700, label: '0–1 kg' },
        { maxG: 3000, ore: 6900, label: '1–3 kg' },
        { maxG: 5000, ore: 8900, label: '3–5 kg' }
      ])
    })
  }),
  gls: Object.freeze({
    id: 'gls',
    name: 'GLS',
    products: Object.freeze({
      shop: 'PakkeShop',
      home: 'Hjemmelevering'
    }),
    minWeightG: 0,
    minDimsMm: Object.freeze([150, 100, 10]), // 15 x 10 x 1 cm
    limits: Object.freeze({
      shop: Object.freeze({ maxWeightG: 20000, maxLengthMm: 2000, maxLengthGirthMm: 3000 }),
      home: Object.freeze({ maxWeightG: 20000, maxLengthMm: 2000, maxLengthGirthMm: 3000 })
    }),
    tiers: Object.freeze({
      shop: Object.freeze([
        { maxG: 1000, ore: 4300, label: '0–1 kg' },
        { maxG: 2000, ore: 5300, label: '1–2 kg' },
        { maxG: 5000, ore: 7900, label: '2–5 kg' },
        { maxG: 10000, ore: 10900, label: '5–10 kg' },
        { maxG: 15000, ore: 12900, label: '10–15 kg' },
        { maxG: 20000, ore: 13500, label: '15–20 kg' }
      ]),
      home: Object.freeze([
        { maxG: 1000, ore: 5900, label: '0–1 kg' },
        { maxG: 2000, ore: 6900, label: '1–2 kg' },
        { maxG: 5000, ore: 9400, label: '2–5 kg' },
        { maxG: 10000, ore: 12400, label: '5–10 kg' },
        { maxG: 15000, ore: 16400, label: '10–15 kg' },
        { maxG: 20000, ore: 17400, label: '15–20 kg' }
      ])
    })
  })
});

const DAO_LETTER_RULES = Object.freeze({
  minDimsMm: Object.freeze([140, 90, 1]),
  maxDimsMm: Object.freeze([330, 230, 10]),
  maxWeightG: 250,
  tiers: Object.freeze([
    { maxG: 100, ore: 2300, label: '0–100 g' },
    { maxG: 250, ore: 4600, label: '101–250 g' }
  ])
});

const PRESETS = Object.freeze({
  letter: Object.freeze({ weightKg: 0.2, lengthCm: 24, widthCm: 17, heightCm: 0.8, mode: 'home' }),
  shoebox: Object.freeze({ weightKg: 1.8, lengthCm: 35, widthCm: 24, heightCm: 14, mode: 'shop' }),
  moving: Object.freeze({ weightKg: 8.5, lengthCm: 52, widthCm: 38, heightCm: 36, mode: 'shop' }),
  long: Object.freeze({ weightKg: 4.2, lengthCm: 132, widthCm: 18, heightCm: 15, mode: 'shop' })
});

function parseIsoUtcMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999);
}

function isTariffReviewOverdue(nowMs = Date.now(), meta = LAW_META) {
  const dueMs = parseIsoUtcMs(meta?.reviewDue);
  if (!Number.isFinite(dueMs) || !Number.isFinite(nowMs)) return false;
  return nowMs > dueMs;
}

function parseLocaleDecimal(raw, fallback = 0) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : fallback;
  const cleaned = String(raw ?? '').trim().replace(/\s+/g, '').replace(',', '.');
  if (!cleaned) return fallback;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function clampWeightG(weightKg) {
  const n = parseLocaleDecimal(weightKg, 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(50000, Math.round(n * 1000));
}

function clampDimMm(cm) {
  const n = parseLocaleDecimal(cm, 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(5000, Math.round(n * 10));
}

function normalizeInput(input = {}) {
  const mode = input.mode === 'home' ? 'home' : 'shop';
  const weightG = clampWeightG(input.weightKg);
  const rawMm = [clampDimMm(input.lengthCm), clampDimMm(input.widthCm), clampDimMm(input.heightCm)];
  const sortedMm = [...rawMm].sort((a, b) => b - a);
  const [lengthMm, widthMm, heightMm] = sortedMm;
  const girthMm = 2 * (widthMm + heightMm);
  const lengthPlusGirthMm = lengthMm + girthMm;
  const glsSumMm = lengthMm + heightMm;
  return {
    mode,
    weightG,
    weightKg: weightG / 1000,
    dimsMm: sortedMm,
    lengthMm,
    widthMm,
    heightMm,
    girthMm,
    lengthPlusGirthMm,
    glsSizeClass: getGlsSizeClass(glsSumMm),
    showVatSplit: Boolean(input.showVatSplit),
    includeDaoLetter: input.includeDaoLetter !== false
  };
}

function getGlsSizeClass(sumMm) {
  if (sumMm <= 0) return '—';
  if (sumMm <= 350) return 'XS';
  if (sumMm <= 500) return 'S';
  if (sumMm <= 650) return 'M';
  if (sumMm <= 800) return 'L';
  return 'XL';
}

function splitDanishVat(totalOre) {
  const gross = Math.max(0, Math.round(Number(totalOre) || 0));
  // 25% Danish moms: gross = preVat * 1.25 => preVat = round(gross * 4 / 5), vat = gross - preVat
  const preVatOre = Math.round((gross * 4) / 5);
  const vatOre = gross - preVatOre;
  return { preVatOre, vatOre, totalOre: gross };
}

function evaluateDaoLetter(norm) {
  if (norm.weightG <= 0 || norm.weightG > DAO_LETTER_RULES.maxWeightG) {
    return { eligible: false, tier: null, ore: 0 };
  }
  const [l, w, h] = norm.dimsMm;
  const [minL, minW, minH] = DAO_LETTER_RULES.minDimsMm;
  const [maxL, maxW, maxH] = DAO_LETTER_RULES.maxDimsMm;
  const dimsOk = l >= minL && w >= minW && h >= minH && l <= maxL && w <= maxW && h <= maxH;
  if (!dimsOk) return { eligible: false, tier: null, ore: 0 };
  const tier = DAO_LETTER_RULES.tiers.find(t => norm.weightG <= t.maxG) || null;
  if (!tier) return { eligible: false, tier: null, ore: 0 };
  return {
    eligible: true,
    tier: tier.label,
    ore: tier.ore,
    vat: splitDanishVat(tier.ore)
  };
}

function evaluateCarrier(carrierId, norm) {
  const spec = CARRIERS[carrierId];
  const mode = norm.mode;
  const limits = spec.limits[mode];
  const tiers = spec.tiers[mode];
  const reasons = [];
  const advisories = [];

  if (norm.weightG <= 0 || norm.lengthMm <= 0 || norm.widthMm <= 0 || norm.heightMm <= 0) {
    reasons.push('incompleteInput');
  } else {
    const [minL, minW, minH] = spec.minDimsMm;
    if (norm.lengthMm < minL || norm.widthMm < minW || norm.heightMm < minH) {
      reasons.push('belowMinDims');
    }
    if (norm.weightG > limits.maxWeightG) {
      reasons.push('overMaxWeight');
    }
    if (norm.lengthMm > limits.maxLengthMm) {
      reasons.push('overMaxLength');
    }
    if (norm.lengthPlusGirthMm > limits.maxLengthGirthMm) {
      reasons.push('overMaxGirth');
    }
    if (spec.minWeightG > 0 && norm.weightG < spec.minWeightG) {
      advisories.push('belowMinWeight');
    }
  }

  const eligible = reasons.length === 0;
  const tier = norm.weightG > 0 ? tiers.find(t => norm.weightG <= t.maxG) || null : null;
  const baseOre = eligible && tier ? tier.ore : 0;

  let surchargeOre = 0;
  if (
    eligible &&
    carrierId === 'postnord' &&
    norm.lengthMm > POSTNORD_VOLUME_THRESHOLD_MM &&
    norm.lengthMm <= limits.maxLengthMm
  ) {
    surchargeOre = POSTNORD_VOLUME_SURCHARGE_ORE;
    advisories.push('volumeSurcharge');
  }

  const totalOre = baseOre + surchargeOre;
  const vat = splitDanishVat(totalOre);

  return {
    carrierId,
    name: spec.name,
    product: spec.products[mode],
    eligible,
    reasons,
    advisories,
    limits,
    minDimsMm: spec.minDimsMm,
    minWeightG: spec.minWeightG,
    tierLabel: tier ? tier.label : null,
    baseOre,
    surchargeOre,
    totalOre,
    vat,
    lengthRatio: limits.maxLengthMm > 0 ? norm.lengthMm / limits.maxLengthMm : 0,
    girthRatio: limits.maxLengthGirthMm > 0 ? norm.lengthPlusGirthMm / limits.maxLengthGirthMm : 0,
    weightRatio: limits.maxWeightG > 0 ? norm.weightG / limits.maxWeightG : 0
  };
}

function evaluateShipment(input = {}) {
  const norm = normalizeInput(input);
  const results = ['postnord', 'dao', 'gls'].map(id => evaluateCarrier(id, norm));
  const daoLetter = norm.includeDaoLetter ? evaluateDaoLetter(norm) : { eligible: false, tier: null, ore: 0 };

  const eligibleResults = results.filter(r => r.eligible);
  let best = null;
  if (eligibleResults.length > 0) {
    best = eligibleResults.reduce((acc, cur) => (cur.totalOre < acc.totalOre ? cur : acc));
  }
  const bestIds = best ? results.filter(r => r.eligible && r.totalOre === best.totalOre).map(r => r.carrierId) : [];

  return {
    input: norm,
    results,
    daoLetter,
    best,
    bestIds
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    DANISH_VAT_RATE,
    POSTNORD_VOLUME_SURCHARGE_ORE,
    POSTNORD_VOLUME_THRESHOLD_MM,
    CARRIERS,
    DAO_LETTER_RULES,
    PRESETS,
    parseIsoUtcMs,
    isTariffReviewOverdue,
    parseLocaleDecimal,
    clampWeightG,
    clampDimMm,
    normalizeInput,
    getGlsSizeClass,
    splitDanishVat,
    evaluateDaoLetter,
    evaluateCarrier,
    evaluateShipment
  };
}
