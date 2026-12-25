import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01', 'm_idle_scratch_head_01'], assets: { ...YARD, tex: [...YARD.tex, 'concrete_wall_007', 'corrugated_iron_02', 'gray_rocks', 'cotton_jersey', 'dark_wooden_planks', 'metal_plate'] }, build });
