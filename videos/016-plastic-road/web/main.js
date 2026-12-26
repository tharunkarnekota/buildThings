import { film } from '/engine/film.js';
import { YARD } from '/engine/yard.js';
import { loadPeople } from '/lib3d/people.js';
import { build } from './story.js';
await loadPeople([['Construction_Male_01', 'm111'], ['Construction_Male_02', 'm101']], ['m_gestic_laugh_low']);
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01'], assets: { ...YARD, tex: [...YARD.tex, 'aerial_grass_rock', 'cotton_jersey', 'asphalt_02', 'rock_face', 'gravel_concrete'], models: [...(YARD.models || []), 'shrub_01', 'shrub_03', 'plastic_bottle_gallon', 'wooden_bucket_01', 'medical_box'] }, build });
