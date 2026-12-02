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
  stoneLight: '#F4ECD8',
  stoneMid: '#EAE0C8',
  stoneDark: '#DDD0B4',
  mortar: '#C7B89A',
  sunGlow: 'rgba(255, 244, 196, 0.48)',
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
  stoneLight: '#ECCF9E',
  stoneMid: '#E2BF88',
  stoneDark: '#D3AB72',
  mortar: '#B88D58',
  sunGlow: 'rgba(255, 198, 102, 0.42)',
  foliageA: '#D97B29',
  foliageB: '#A64126',
  cedarTop: '#BD733E',
  cedarSide: '#8C4D25',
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
