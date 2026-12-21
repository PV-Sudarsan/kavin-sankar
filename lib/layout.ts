import { site } from '@/content/site';

/**
 * The night studio: one long dark hall. Every set piece and every camera
 * shot is defined here. Stops follow the DOM order of `[data-stop]`:
 * hero, about, services, one per project, process, experience, writing, contact.
 */
export type V3 = [number, number, number];

export const FLOOR_Y = -2.6;

export const STOP_ABOUT = 1;
export const STOP_SERVICES = 2;
export const PROJECT_STOP_START = 3;
export const STOP_PROCESS = PROJECT_STOP_START + site.projects.length;
export const STOP_EXPERIENCE = STOP_PROCESS + 1;
export const STOP_WRITING = STOP_EXPERIENCE + 1;
export const STOP_COUNT = STOP_WRITING + 2;
export const STOP_CONTACT = STOP_WRITING + 1;

export const MONOLITH = { w: 2.7, h: 5.0, d: 0.32 };
export const MONOLITH_POS: V3 = [0, FLOOR_Y + MONOLITH.h / 2 + 0.3, 0];

export const SCREEN_W = { web: 5.4, mobile: 2.1 };

export function screenSize(kind: 'web' | 'mobile') {
  const w = SCREEN_W[kind];
  return { w, h: kind === 'web' ? (w * 800) / 1280 : (w * 1160) / 560 };
}

/** Each project is an installation in the hall, alternating sides. */
export function projectPos(i: number): V3 {
  const kind = site.projects[i].kind;
  const { w, h } = screenSize(kind);
  // inner edge 1.7 off the centre line, so the aisle stays clear for the camera's dolly
  const x = w / 2 + 1.7;
  return [i % 2 ? x : -x, FLOOR_Y + 0.9 + h / 2, HALL_START_Z - i * 17];
}

/** Services: an aisle of lit banners between the slab and the first screen, three a side. */
export const SERVICES_Z = -12;
export function servicePos(i: number): { pos: V3; rotY: number } {
  const side = i % 2 ? 1 : -1;
  const row = Math.floor(i / 2);
  return { pos: [side * 3.3, FLOOR_Y, SERVICES_Z - row * 5], rotY: -side * 0.62 };
}

export const HALL_START_Z = -40;
export const HALL_END_Z = HALL_START_Z - (site.projects.length - 1) * 17;
/** Process: a staircase of six steps, climbed left to right. */
export const PROCESS_POS: V3 = [0, FLOOR_Y, HALL_END_Z - 26];
export const EXPERIENCE_POS: V3 = [0, FLOOR_Y, PROCESS_POS[2] - 26];
export const WRITING_POS: V3 = [0, FLOOR_Y, EXPERIENCE_POS[2] - 24];

export interface Shot {
  pos: V3;
  look: V3;
  fov: number;
}

/**
 * Camera shots, one per stop. `shift` pans the frame so the subject sits in
 * the right half on wide screens, leaving the left for the text. On narrow
 * screens the subject sits above the text instead.
 */
export function shots(aspect: number): Shot[] {
  const wide = aspect > 1.1;
  const shift = wide ? 1 : 0;
  const lift = wide ? 0 : 1.6;
  // narrow screens need more distance to fit the same subject width
  const far = (d: number, width: number) => (wide ? d : Math.max(d, (width * 0.62) / (Math.tan((20 * Math.PI) / 180) * aspect)));

  const frame = (subject: V3, offset: V3, panX: number, fov: number, width: number): Shot => {
    const dist = Math.hypot(offset[0], offset[2]);
    const scale = far(dist, width) / dist;
    return {
      pos: [subject[0] + offset[0] * scale - panX * shift, subject[1] + offset[1] + lift * 0.6, subject[2] + offset[2] * scale],
      look: [subject[0] - panX * shift, subject[1] - lift, subject[2]],
      fov,
    };
  };

  const m = MONOLITH_POS;
  const list: Shot[] = [
    // hero: the title shot. Low, centred, telephoto, the name standing behind the glass
    frame([m[0], m[1] + 0.35, m[2]], [-0.8, -1.4, 13], 0, 34, 7),
    // about: dolly round to the right side, three-quarter view
    frame([m[0], m[1] + 0.3, m[2]], [7.5, 0.6, 9.5], 3.6, 40, 8),
    // services: stand at the mouth of the banner aisle and look down it
    frame([0, FLOOR_Y + 2.1, SERVICES_Z - 6], [-1.2, 0.9, 13], 2.4, 40, 9.5),
  ];
  site.projects.forEach((p, i) => {
    const pos = projectPos(i);
    const side = i % 2 ? 1 : -1;
    const { w } = screenSize(p.kind);
    const dist = p.kind === 'web' ? 12 : 10.6;
    // pan so the screen centres in the right half of the visible width, whatever the aspect
    const pan = Math.tan((16 * Math.PI) / 180) * aspect * dist * 0.5;
    list.push(frame(pos, [side * 1.8, 0.25, dist], pan, 32, w + 0.8));
  });
  // process: three-quarter view up the staircase
  list.push(frame([PROCESS_POS[0] + 1.4, FLOOR_Y + 2.6, PROCESS_POS[2] - 3], [-3.2, 1.6, 13.5], 3.4, 38, 11));
  list.push(frame([EXPERIENCE_POS[0] + 2.2, FLOOR_Y + 2.2, EXPERIENCE_POS[2] - 3], [-2.6, 3.0, 13], 3.6, 38, 10.5));
  list.push(frame([WRITING_POS[0], FLOOR_Y + 2.4, WRITING_POS[2] - 0.6], [2.2, 0.5, 12.5], 3.4, 36, 12));
  // contact: crane up and back for the wide establishing shot of the hall
  // wide screens turn the camera left so the hall runs down the right half, clear of the headline
  list.push({ pos: [-14, 15, 18], look: [2 - 22 * shift, FLOOR_Y + 1.5 * shift, HALL_END_Z / 2 - 6], fov: 46 });
  return list;
}
