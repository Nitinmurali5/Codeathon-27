export const STREET_PALETTE = {
  // Core Brand Palette
  mustard: "#F4B942",
  vermilion: "#D93828",
  teal: "#087E83",
  terracotta: "#C76D45",
  raniPink: "#E83E8C",
  hotPink: "#E83E8C",
  cream: "#FFF1D0",
  charcoal: "#24201E",

  // Natural Supporting Colours (daytime sky, road, foliage, architecture)
  skyBlue: "#2E7AD1",
  skySoft: "#6EB3EE",
  skyCream: "#CFE7FB",
  sunWarm: "#FFF4D6",
  fogWarm: "#C8E0F5",

  roadAsphalt: "#454240",
  roadWear: "#5A5550",
  pavementStone: "#D3C5B0",
  curbStone: "#BEB09C",
  earthGround: "#B8A98A",
  earthGrass: "#7D965B",

  woodTeak: "#6E4229",
  woodLight: "#9B6742",
  sandstone: "#DFC39B",
  sageWall: "#8AA899",
  indigoWall: "#324572",
  ochreWall: "#DDA24E",
  blushWall: "#E7B4A8",
  whiteWash: "#F5EDE0",

  marigold: "#F28C28",
  leafGreen: "#3A7A46",
  leafLight: "#5B9A58",
  gulmohar: "#E04A2B",
  deepMaroon: "#6B1D1B",
} as const;

export const BUILDING_PALETTES = [
  { wall: STREET_PALETTE.ochreWall, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.teal, accent: STREET_PALETTE.vermilion },
  { wall: STREET_PALETTE.whiteWash, trim: STREET_PALETTE.terracotta, shutter: STREET_PALETTE.indigoWall, accent: STREET_PALETTE.mustard },
  { wall: STREET_PALETTE.teal, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.woodTeak, accent: STREET_PALETTE.mustard },
  { wall: STREET_PALETTE.sageWall, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.vermilion, accent: STREET_PALETTE.terracotta },
  { wall: STREET_PALETTE.terracotta, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.teal, accent: STREET_PALETTE.mustard },
  { wall: STREET_PALETTE.blushWall, trim: STREET_PALETTE.whiteWash, shutter: STREET_PALETTE.teal, accent: STREET_PALETTE.raniPink },
  { wall: STREET_PALETTE.mustard, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.deepMaroon, accent: STREET_PALETTE.teal },
  { wall: STREET_PALETTE.indigoWall, trim: STREET_PALETTE.cream, shutter: STREET_PALETTE.mustard, accent: STREET_PALETTE.raniPink },
] as const;
