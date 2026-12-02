export const SYNERGY_RULES = [
  {
    id: 'root_bloom',
    label: 'ROOT-BLOOM +25%',
    crops: ['sun_radish', 'sun_tulip'],
    multiplier: 1.25,
    tone: 'leaf',
  },
  {
    id: 'trellis_vine',
    label: 'TRELLIS VINE +25%',
    crops: ['snap_pea', 'honey_melon'],
    multiplier: 1.25,
    tone: 'leaf',
  },
  {
    id: 'royal_spice',
    label: 'ROYAL SPICE +30%',
    crops: ['sea_saffron', 'moon_pumpkin'],
    multiplier: 1.3,
    tone: 'gold',
  },
  {
    id: 'heirloom_bloom',
    label: 'HEIRLOOM +35%',
    crops: ['star_orchid', 'sea_saffron'],
    multiplier: 1.35,
    tone: 'gold',
  },
  {
    id: 'frost_guard',
    label: 'FROST GUARD',
    crops: ['frost_berry'],
    multiplier: 1,
    frostShield: true,
    tone: 'frost',
  },
];

export function evaluateBedSynergies(plots) {
  const results = [];
  for (let bedIdx = 0; bedIdx < 4; bedIdx++) {
    const start = bedIdx * 6;
    const present = new Set();
    for (let i = start; i < start + 6; i++) {
      if (plots[i]?.cropId) present.add(plots[i].cropId);
    }

    const active = [];
    for (const rule of SYNERGY_RULES) {
      if (rule.crops.every((cid) => present.has(cid))) {
        active.push(rule);
      }
    }
    results.push(active);
  }
  return results;
}

export function getPlotSynergyBonus(plots, plotIndex) {
  const plot = plots[plotIndex];
  if (!plot || !plot.cropId) return { multiplier: 1, label: null };
  if (plotIndex >= 24 && plot.cropId === 'star_orchid') {
    return { multiplier: 1.35, label: 'GLASSHOUSE +35%' };
  }
  const bedIdx = Math.floor(plotIndex / 6);
  const bedSynergies = evaluateBedSynergies(plots)[bedIdx] ?? [];

  let bestMult = 1;
  let bestLabel = null;
  for (const syn of bedSynergies) {
    if (syn.multiplier > bestMult && syn.crops.includes(plot.cropId)) {
      bestMult = syn.multiplier;
      bestLabel = syn.label;
    }
  }
  return { multiplier: bestMult, label: bestLabel };
}

export function isPlotFrostGuarded(plots, plotIndex) {
  const plot = plots[plotIndex];
  if (!plot) return false;
  if (plot.inGlasshouse || plot.cloched || plotIndex >= 24) return true;
  const bedIdx = Math.floor(plotIndex / 6);
  const bedSynergies = evaluateBedSynergies(plots)[bedIdx] ?? [];
  return bedSynergies.some((syn) => syn.frostShield);
}
