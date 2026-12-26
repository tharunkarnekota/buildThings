import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { loadPeople } from '/lib3d/people.js';
import { build } from './story.js';
await loadPeople([['Male_Adult_15', 'm204'], ['Male_Adult_04', 'm006'], ['Male_Adult_02', 'm003']], ['m_gestic_laugh_low']);
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01'], assets: { ...YARD, tex: [...YARD.tex, 'aerial_grass_rock', 'cotton_jersey'], models: [...(YARD.models || []), 'boulder_01', 'shrub_01', 'shrub_03', 'medical_box'] }, build });
