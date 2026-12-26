import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { build } from './story.js';
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01', 'm_idle_scratch_head_01', 'm_idle_neutral_01'].slice(0, 3), assets: { ...YARD, tex: [...YARD.tex, 'concrete_wall_007', 'coast_sand_01', 'large_sandstone_blocks_01', 'corrugated_iron_02', 'cotton_jersey'], models: [...YARD.models, 'tool_cart', 'metal_tool_chest', 'wooden_stool_01', 'Drill_01', 'hanging_picture_frame_01'] }, build });
