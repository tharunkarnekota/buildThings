import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { loadPeople } from '/lib3d/people.js';
import { build } from './story.js';
await loadPeople([['Female_Adult_03', 'f003'], ['Male_Adult_02', 'm003'], ['Male_Adult_09', 'm017']], ['f_idle_neutral_01']);
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01'], assets: { ...YARD, tex: [...YARD.tex, 'aerial_grass_rock', 'cotton_jersey', 'gray_rocks'], models: [...(YARD.models || []), 'shrub_01', 'shrub_03'] }, build });
