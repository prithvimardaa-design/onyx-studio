import { boot, $ } from './core.js';
import { createWork, mountWorkUI, driveGallery } from './views.js';
boot({ current: 'work.html', footer: false, ribbon: false });
const work = createWork($('.workLayer'), { held: new URLSearchParams(location.search).has('held') });
mountWorkUI(work);
driveGallery(work, { start: () => 0, dwell: () => innerHeight * .25, burstLen: () => $('.burstSpace').offsetHeight - innerHeight * 1.25, space: $('.galSpace') });
