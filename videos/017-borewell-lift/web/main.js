import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { loadPeople } from '/lib3d/people.js';
import { build } from './story.js';
await loadPeople([['Male_Child_01', 'cm001'], ['Female_Adult_03', 'f003'], ['Male_Adult_02', 'm003']], ['f_idle_neutral_01']);
const screen = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = './screen.png'; });
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01'], assets: { ...YARD, tex: [...YARD.tex, 'aerial_grass_rock', 'cotton_jersey', 'red_laterite_soil_stones', 'concrete_floor_02'], models: [...(YARD.models || []), 'shrub_01', 'shrub_03'] }, build: (o) => build({ ...o, screen }) });
