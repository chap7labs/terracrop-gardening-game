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
  frostBlue: '#435399',
  summerEmerald: '#1B7A6E',
};

export const SPRING_COURTYARD_PALETTE = {
  season: 'spring',
  stoneLight: '#EEF3E4',
  stoneMid: '#E3ECDA',
  stoneDark: '#D5E2C8',
  mortar: '#B5C5A7',
  sunGlow: 'rgba(255, 248, 198, 0.48)',
  grassTuft: '#5D9B56',
  foliageA: '#6FA662',
  foliageB: '#487B49',
  cedarTop: '#C98750',
  cedarSide: '#9B6033',
  terracottaRim: '#CE6A48',
  drySoil: '#C89F72',
  dampSoil: '#7B4F30',
  soakedSoil: '#4A2E1C',
};

export const SUMMER_RAIN_PALETTE = {
  season: 'summer',
  stoneLight: '#82ACA1',
  stoneMid: '#6E9A8F',
  stoneDark: '#5A877C',
  mortar: '#3D655C',
  sunGlow: 'rgba(195, 236, 234, 0.28)',
  foliageA: '#2D8A68',
  foliageB: '#1E614B',
  cedarTop: '#B2723F',
  cedarSide: '#804C26',
  terracottaRim: '#B9583B',
  drySoil: '#B48C62',
  dampSoil: '#694127',
  soakedSoil: '#3B2314',
};

export const AUTUMN_COURTYARD_PALETTE = {
  season: 'autumn',
  stoneLight: '#E09D64',
  stoneMid: '#D1864B',
  stoneDark: '#BC6E34',
  mortar: '#965122',
  sunGlow: 'rgba(255, 178, 72, 0.44)',
  foliageA: '#D97B29',
  foliageB: '#A64126',
  cedarTop: '#B56633',
  cedarSide: '#82431E',
  terracottaRim: '#C45A3B',
  drySoil: '#C29463',
  dampSoil: '#75482A',
  soakedSoil: '#422717',
};

export const WINTER_FROST_PALETTE = {
  season: 'winter',
  stoneLight: '#A8B2D4',
  stoneMid: '#949FC4',
  stoneDark: '#808BB4',
  mortar: '#616C96',
  sunGlow: 'rgba(205, 224, 255, 0.34)',
  foliageA: '#6F8EAD',
  foliageB: '#4B6785',
  cedarTop: '#9AA8C9',
  cedarSide: '#6E7A9C',
  terracottaRim: '#7C93B8',
  frostTrim: '#E2EEFF',
  drySoil: '#B59B82',
  dampSoil: '#6E5142',
  soakedSoil: '#45322C',
};

export function getCourtyardPalette(state) {
  if (state.season === 'summer') return SUMMER_RAIN_PALETTE;
  if (state.season === 'autumn') return AUTUMN_COURTYARD_PALETTE;
  if (state.season === 'winter') return WINTER_FROST_PALETTE;
  return SPRING_COURTYARD_PALETTE;
}
