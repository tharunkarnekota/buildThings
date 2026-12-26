import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01', 'm_idle_scratch_head_01'], assets: { ...YARD, tex: [...YARD.tex, 'cotton_jersey', 'denim_fabric'], models: [...(YARD.models || []), 'tool_cart', 'metal_tool_chest', 'wooden_stool_01'] }, build });
