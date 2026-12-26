import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ["m_idle_neutral_01", "m_cheer_01"], assets: { ...YARD, tex: [...YARD.tex, "aerial_grass_rock", "rock_wall_08", "gray_rocks"], models: [...(YARD.models || [])] }, build });
