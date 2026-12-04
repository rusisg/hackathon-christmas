/**
 * Core 16-bit Pixel Art "Magical Winter Night" palette & gameplay tuning
 * for Nutcracker: Snowstorm Survivors.
 */

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1600;
export const TILE_SIZE = 16;
export const ARENA_PADDING = 48; // 3 tiles border
export const RUN_DURATION_SECONDS = 240; // 04:00 target session

export const PALETTE = {
  NIGHT_VOID: 0x192138,
  NIGHT_VOID_HEX: '#192138',
  OUTLINE: 0x111629,
  OUTLINE_HEX: '#111629',

  // Moonlit winter ground tiles
  GROUND_DARK: 0x243052,
  GROUND_DARK_HEX: '#243052',
  GROUND_MID: 0x2f406b,
  GROUND_MID_HEX: '#2F406B',
  GROUND_LIGHT: 0x445b8f,
  GROUND_LIGHT_HEX: '#445B8F',

  // Raised deep snowdrifts (Roll/Collect zones)
  DEEP_SNOW: 0xcbe6ff,
  DEEP_SNOW_HEX: '#CBE6FF',
  SNOW_BRIGHT: 0xeaf6ff,
  SNOW_BRIGHT_HEX: '#EAF6FF',
  SNOW_SHADOW: 0x7ea6d9,
  SNOW_SHADOW_HEX: '#7EA6D9',

  // Glossy frozen crystal ice (Slide/Ski zones)
  ICE_BASE: 0x1cc8e8,
  ICE_BASE_HEX: '#1CC8E8',
  ICE_BRIGHT: 0x5cebff,
  ICE_BRIGHT_HEX: '#5CEBFF',
  ICE_GLINT: 0xd8ffff,
  ICE_GLINT_HEX: '#D8FFFF',
  ICE_RIM: 0x0f597a,
  ICE_RIM_HEX: '#0F597A',

  // Heat / Melt zones (Fire-braziers + melted cobblestone)
  HEAT_AMBER: 0xff9f1c,
  HEAT_AMBER_HEX: '#FF9F1C',
  HEAT_ORANGE: 0xff5e1a,
  HEAT_ORANGE_HEX: '#FF5E1A',
  HEAT_GOLD: 0xffd166,
  HEAT_GOLD_HEX: '#FFD166',
  COBBLE_MELTED: 0x1c2236,
  COBBLE_MELTED_HEX: '#1C2236',

  // Nutcracker hero
  HERO_CRIMSON: 0xff2e54,
  HERO_CRIMSON_HEX: '#FF2E54',
  HERO_GOLD: 0xffd166,
  HERO_GOLD_HEX: '#FFD166',
  HERO_SCARF: 0x38e8ff,
  HERO_SCARF_HEX: '#38E8FF',

  // Festive Christmas lights
  LIGHT_RED: '#FF2E54',
  LIGHT_GOLD: '#FFD166',
  LIGHT_CYAN: '#38E8FF',
  LIGHT_GREEN: '#4ADE80',

  WHITE: 0xffffff,
  WHITE_HEX: '#FFFFFF',
} as const;

export type TerrainZone = 'snow' | 'deep_snow' | 'ice' | 'heat';

export const PLAYER_CONFIG = {
  BASE_SPEED: 122, // ~7.6 tiles/sec at crisp integer zoom=3
  DEEP_SNOW_SPEED_MULT: 0.88,
  ICE_SPEED_MULT: 1.52, // ~185 px/s turbo ski-drift boost
  HEAT_SPEED_MULT: 1.05,

  BODY_RADIUS: 8,
  SPAWN_X: 800,
  SPAWN_Y: 800,

  SNOW_FILL_RATE: 26, // % per second while moving in deep snow
  SNOW_MELT_RATE: 22, // % per second while standing in heat zones
} as const;
