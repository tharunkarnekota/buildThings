import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ["m_idle_neutral_01", "m_cheer_01", "m_walk_neutral_01"], assets: { ...YARD, tex: [...YARD.tex, "aerial_grass_rock", "gray_rocks", "wood_table_001"], models: [...(YARD.models || []), "wooden_stool_01"] }, build });
