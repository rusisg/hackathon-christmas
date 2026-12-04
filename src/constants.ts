/**
 * Core visual palette & gameplay tuning constants for
 * Nutcracker: Snowstorm Survivors ("Bright Toybox Diorama" style).
 */

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1600;
export const ARENA_PADDING = 64;

export const PALETTE = {
  OUTLINE: 0x1e1b2e,
  OUTLINE_HEX: '#1E1B2E',

  SNOW_FLOOR: 0xeaf6ff,
  SNOW_FLOOR_HEX: '#EAF6FF',

  DEEP_SNOW: 0xcbe4ff,
  DEEP_SNOW_SHADOW: 0xb2d4fa,
  DEEP_SNOW_HEX: '#CBE4FF',

  ICE_CYAN: 0x38e8ff,
  ICE_BORDER: 0x15c5e6,
  ICE_HEX: '#38E8FF',

  HEAT_GOLD: 0xff9f1c,
  HEAT_CORE: 0xffbf69,
  HEAT_EMBER: 0xff5400,
  HEAT_HEX: '#FF9F1C',

  HERO_CRIMSON: 0xff2e54,
  HERO_CRIMSON_DARK: 0xd81b43,
  HERO_CRIMSON_HEX: '#FF2E54',

  HERO_GOLD: 0xffd166,
  HERO_GOLD_HEX: '#FFD166',

  WHITE: 0xffffff,
  PINE_GREEN: 0x2ec4b6,
  PINE_DARK: 0x1b998b,
  WOOD_WARM: 0x8d5524,
  STONE_SLATE: 0x5c677d,
} as const;

export type TerrainZone = 'snow' | 'deep_snow' | 'ice' | 'heat';

export const PLAYER_CONFIG = {
  BASE_SPEED: 265,
  DEEP_SNOW_SPEED_MULT: 0.9,
  ICE_SPEED_MULT: 1.48, // +48% responsive turbo ski-drift boost
  HEAT_SPEED_MULT: 1.04,

  // Ground responsiveness vs low-friction ski-drift momentum
  GROUND_ACCEL_LERP: 0.24,
  GROUND_STOP_LERP: 0.28,
  ICE_ACCEL_LERP: 0.085, // Smooth low-friction carving on cyan ice
  ICE_DRIFT_DECAY: 0.985, // Preserves glide momentum across and off ice patches

  BODY_RADIUS: 20,
  SPAWN_X: WORLD_WIDTH / 2,
  SPAWN_Y: WORLD_HEIGHT / 2,
} as const;
