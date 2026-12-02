export const HUD_PARCHMENT_THEME = {
  bg: '#FDF8EC',
  inner: '#EFE4C9',
  card: '#FAF2DF',
  activeCard: '#FBE6A2',
  ink: '#1E241E',
  muted: '#5A5547',
  gold: '#D99B16',
  goldBright: '#F5B800',
  teal: '#2B8C96',
  tealLight: '#7AD4DC',
  leaf: '#3D7A47',
  leafLight: '#69B068',
  terracotta: '#C45A3B',
  terracottaDark: '#9A3F25',
};

export const SPRING_COURTYARD_PALETTE = {
  season: 'spring',
  stoneLight: '#EEF3E4',
  stoneMid: '#E3ECDA',
  stoneDark: '#D5E2C8',
  mortar: '#B5C5A7',
  sunGlow: 'rgba(255, 250, 214, 0.45)',
  grassTuft: '#5D9B56',
  blossom: '#FFFFFF',
  foliageA: '#6FA662',
  foliageB: '#487B49',
  cedarTop: '#C98750',
  cedarSide: '#9B6033',
  terracottaRim: '#CE6A48',
  terracottaShade: '#9E472C',
  drySoil: '#C89F72',
  dampSoil: '#7B4F30',
  soakedSoil: '#4A2E1C',
};

export const AUTUMN_COURTYARD_PALETTE = {
  season: 'autumn',
  stoneLight: '#E3A46C',
  stoneMid: '#D68E54',
  stoneDark: '#C4773D',
  mortar: '#9E5828',
  sunGlow: 'rgba(255, 168, 60, 0.44)',
  foliageA: '#D97B29',
  foliageB: '#A64126',
  cedarTop: '#B56633',
  cedarSide: '#82431E',
  terracottaRim: '#C45A3B',
  terracottaShade: '#8E3820',
  drySoil: '#C29463',
  dampSoil: '#75482A',
  soakedSoil: '#422717',
};

export const DUSK_COURTYARD_PALETTE = {
  season: 'dusk',
  stoneLight: '#CFC2AC',
  stoneMid: '#BFAEA0',
  stoneDark: '#A8988A',
  mortar: '#887A6D',
  sunGlow: 'rgba(255, 186, 82, 0.36)',
  foliageA: '#4E6E52',
  foliageB: '#354F3C',
  cedarTop: '#A86B3E',
  cedarSide: '#784726',
  terracottaRim: '#B25438',
  terracottaShade: '#7F3420',
  drySoil: '#AE8862',
  dampSoil: '#684228',
  soakedSoil: '#3B2315',
};

export function getCourtyardPalette(state) {
  if (state.phase === 'dayend') return DUSK_COURTYARD_PALETTE;
  if (state.season === 'autumn') return AUTUMN_COURTYARD_PALETTE;
  return SPRING_COURTYARD_PALETTE;
}
