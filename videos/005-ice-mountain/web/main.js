import { film } from '/engine/film.js';
import { build } from './story.js';
await film({ clips: ['m_idle_neutral_01', 'm_cheer_01', 'm_idle_scratch_head_01'], assets: { light: ['studio_small_09'], sky: ['kloofendal_48d_partly_cloudy_puresky', 'qwantani_night_puresky'], tex: ['snow_02', 'brown_mud_dry', 'excavated_soil_wall', 'red_brick_03', 'rusty_painted_metal', 'brown_leather', 'weathered_planks', 'white_plaster_02', 'cotton_jersey', 'concrete_floor_02', 'large_sandstone_blocks_01'], models: [] }, build });
