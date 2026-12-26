import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { loadPeople } from '/lib3d/people.js';
import { build } from './story.js';
await loadPeople([['Medical_Male_03', 'm153'], ['Female_Adult_05', 'f005'], ['Female_Child_01', 'cf001']], ['f_idle_neutral_01']);
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01'], assets: { ...YARD, tex: [...YARD.tex, 'aerial_grass_rock', 'cotton_jersey', 'white_plaster_02', 'concrete_floor_02'], models: [...(YARD.models || []), 'shrub_01', 'shrub_03'] }, build });
