export const SYNERGY_RULES = [
  {
    id: 'root_bloom',
    label: 'ROOT-BLOOM +25%',
    crops: ['sun_radish', 'azure_tulip'],
    multiplier: 1.25,
    tone: 'leaf',
  },
  {
    id: 'royal_spice',
    label: 'ROYAL SPICE +30%',
    crops: ['saffron_crocus', 'amber_pumpkin'],
    multiplier: 1.3,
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
  const bedIdx = Math.floor(plotIndex / 6);
  const bedSynergies = evaluateBedSynergies(plots)[bedIdx] ?? [];
  return bedSynergies.some((syn) => syn.frostShield);
}
