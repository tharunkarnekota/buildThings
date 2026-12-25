# Channel heroes

One folder per hero. Look at `arun_faces.jpg` (locked hero) or `pick_your_hero.jpg` (first three choices), then `<Hero>/sheet.jpg` (all sides, faces, actions).

| Hero | Who |
| --- | --- |
| Hero_Seenu | Village mechanic: mustard shirt, green pants, gamcha, moustache |
| **Hero_Arun (LOCKED, use this one)** | City engineer: teal jacket, clean-shaven, no glasses |
| Hero_Arjun (old, not used) | Same man with black glasses, moustache and beard |
| Hero_SubbuMama | Funny uncle: checked shirt, round glasses, big grey moustache, belly |

## Use a hero in a video
1. Copy `<Hero>/model/` files to the film's `assets/rocketbox/web/<Hero>/`.
2. Put `hero.js` in the film folder.
3. In the scene:

```js
import { loadHeroes, hero } from './hero.js';
await loadHeroes(['Hero_Arun'], ['m_walk_neutral_01']);
const h = hero('Hero_Arun'); scene.add(h.group);
h.pose([['m_walk_neutral_01', t]]); h.face('happy', 1); h.blink(0.5);
```

Faces: neutral, smile, happy, laugh, surprised, scared, sad, determined, effort, thinking.
Keep the same face, clothes and colours in every video.

`_work/` holds the tools that made the heroes (`bake.py` paints, `shot.mjs` + `heroes.html` make the pictures). Extra moves are in `_work/anim/`.

Base bodies: Microsoft Rocketbox avatars, MIT licence. Clothes colours, hair, moustaches, glasses, gamcha and belly are ours.
