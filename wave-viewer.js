// The picture at the top of the activity: one swipeable slide per wave.
// Every wave opens on its overview (wide view with the line), then plays its clip from the movie
// page, which ends back on the line. Numbers are sample data.
const WAVES = [
  { end: 11.9, stats: 'Wave 1 · 9.2 mi/h · 3 turns · 0:07 · 1.8 g' },
  { end: 11.9, stats: 'Wave 2 · 11.9 mi/h · 4 turns · 0:07 · 2.1 g' },
  { end: 9.4, stats: 'Wave 3 · 7.4 mi/h · 3 turns · 0:05 · 2.0 g' },
];
const HOLD = 1200;   // ms the overview shows before the clip starts

// markup; the status bar and round buttons stay put on top
function waveCarousel() {
  const cut = (n, x, y, w, ht, extra = '') => `<i style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${ht}px;background:url(screens/${n}.webp) -${x}px -${y}px;${extra}"></i>`;
  return `<div class="carousel" data-wave="0">
    <div class="slides">${WAVES.map((w, i) => `<div class="slide clip"><video src="videos/wave${i + 1}.mp4#t=${w.end}" preload="auto" muted playsinline></video></div>`).join('')}</div>
    ${cut(4, 95, 45, 150, 50, 'mix-blend-mode:screen;filter:contrast(1.4)')}${cut(4, 650, 45, 210, 50, 'mix-blend-mode:screen;filter:contrast(1.4)')}
    ${[36, 650, 781].map((x) => cut(2, x, 138, 105, 105, 'border-radius:50%')).join('')}
    <div class="under"><span class="wave-stats">${WAVES[0].stats}</span><div class="dots">${WAVES.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div></div>`;
}

// keep the waves centred in whatever is showing above the sheet
function sizeWaves(card, T) {
  card.querySelector('.slides').style.translate = `0 ${(T - 1735) / 2}px`;
  card.querySelector('.under').style.transform = `translateY(${T - 843}px)`;
}

const overview = (video, i) => { video.pause(); video.currentTime = WAVES[i].end; };

// show the overview of the wave on screen, then play it. Every other wave goes back to its overview
function playWave(card) {
  const on = +card.dataset.wave;
  clearTimeout(card.hold);
  card.querySelectorAll('video').forEach(overview);
  const video = card.querySelectorAll('video')[on];
  card.hold = setTimeout(() => {
    video.currentTime = 0;
    video.play().catch(() => {});           // the browser pauses video in a tab that is not on screen
  }, HOLD);
}

// follow the finger by dx drawing pixels, resisting past the first and last wave
function dragWaves(card, dx) {
  const at = +card.dataset.wave, slides = card.querySelector('.slides');
  if ((at === 0 && dx > 0) || (at === WAVES.length - 1 && dx < 0)) dx *= 0.3;
  slides.style.transition = 'none';
  slides.style.transform = `translateX(${-at * 923 + dx}px)`;
}

// glide step slides (0 settles back), and start the wave you land on if it is a new one
function swipeWaves(card, step) {
  const from = +card.dataset.wave, to = Math.max(0, Math.min(WAVES.length - 1, from + step));
  card.dataset.wave = to;
  const slides = card.querySelector('.slides');
  slides.style.transition = '';
  slides.style.transform = `translateX(${-to * 923}px)`;
  card.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === to));
  card.querySelector('.wave-stats').textContent = WAVES[to].stats;
  if (to !== from) playWave(card);
}

// leaving the activity: stop everything and go back to the first wave
function resetWaves(card) {
  swipeWaves(card, -WAVES.length);
  clearTimeout(card.hold);
  card.querySelectorAll('video').forEach(overview);
}
