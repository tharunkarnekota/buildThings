import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01', 'm_idle_scratch_head_01'], assets: { ...YARD, tex: [...YARD.tex, 'concrete_wall_007', 'coast_sand_01', 'damp_sand', 'cotton_jersey', 'large_sandstone_blocks_01', 'excavated_soil_wall'], models: [...YARD.models, 'medical_box', 'pot_enamel_01'] }, build });
