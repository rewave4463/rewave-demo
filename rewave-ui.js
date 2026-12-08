// Right phone: the Strava layout rebuilt for what ReWave records. All numbers are sample data.
// Drawn at the screenshots' own size (923 x 2000) and scaled down; photos and icons are cut from them.
function rewaveUI() {
  const cut = (n, x, y, w, h, at = [x, y], extra = '') =>
    `<i style="position:absolute;left:${at[0]}px;top:${at[1]}px;width:${w}px;height:${h}px;background:url(screens/${n}.webp) -${x}px -${y}px;${extra}"></i>`;
  // text centred on the line y
  const t = (x, y, size, text, cls = '') => `<span class="${cls}" style="left:${x}px;top:${y - size}px;font-size:${size}px;line-height:${size * 2}px">${text}</span>`;
  const mid = (x, y, size, text, cls = '') => t(x, y, size, text, 'mid ' + cls);
  const rule = (y) => `<hr style="top:${y}px">`;
  const when = 'December 5, 2026 at 2:48 PM';

  const byline = (y, device) => device ? byline(y).replace(/<i [^>]*left:176px[^>]*><\/i>/, '').replace('left:226px', 'left:179px').replace(`${when} · Pismo Beach, California`, device) : cut(4, 46, 289, 96, 106, [46, y]) + t(179, y + 16, 30, 'Demo Surfer', 'b') +
    cut(4, 176, 334, 44, 40, [176, y + 45]) + t(226, y + 65, 26, `${when} · Pismo Beach, California`);
  const title = (y) => t(38, y, 48, 'Afternoon Surfing', 'b') + t(38, y + 79, 35, 'Low wave count but a great day to be out');
  const grid = (y) => [['Waves', '7'], ['Top Speed', '11.9 mi/h'], ['Elapsed Time', '1:22:20'], ['Turns', '18'], ['Distance', '1.68 mi'], ['Max G-Force', '2.1 g']]
    .map(([k, v], i) => { const x = i % 2 ? 673 : 249, top = y + Math.floor(i / 2) * 131; return mid(x, top, 25, k) + mid(x, top + 48, 33, v, 'b'); }).join('');
  const device = (y) => cut(4, 34, 1048, 64, 62, [34, y - 30]) + t(123, y, 33, 'ReWave puck · sample data');
  const weather = (y) => cut(4, 34, 1196, 64, 66, [34, y - 8]) + t(123, y, 34.5, 'Clear, 60 °F. Feels like 59 °F. Humidity 52%. Wind') + t(123, y + 46, 34.5, '10.1 mi/h from N.');
  const rows = (y, list) => list.map(([k, v], i) => t(38, y + i * 127, 35, k) + t(0, y + i * 127, 34, v, 'b end')).join('');

  // area chart in the same frame as Strava's. grey = altitude, colour = the ReWave signal
  const chart = (top, ticks, unit, max, data, colour) => {
    const x0 = 119, w = 747, h = 610;
    const y = (v) => top + h - (v / max) * h;
    const area = (d) => `M${x0},${top + h} ` + d.map((v, i) => `L${(x0 + i * w / (d.length - 1)).toFixed(1)},${y(v).toFixed(1)}`).join(' ') + ` L${x0 + w},${top + h}Z`;
    const grey = data.map((_, i) => max * (0.5 + 0.06 * Math.sin(i / 3) + 0.03 * Math.sin(i * 1.7)));
    return `<svg width="923" height="2900" style="position:absolute;left:0;top:0">
      <path d="${area(grey)}" fill="#fff" opacity=".13"/><path d="${area(data)}" fill="${colour}" opacity=".85"/>
      <g stroke="#fff" opacity=".18" fill="none"><rect x="${x0}" y="${top}" width="${w}" height="${h}"/>
      ${ticks.map((v) => `<line x1="${x0}" x2="${x0 + w}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}
      ${[1, 2, 3, 4, 5].map((i) => `<line x1="${x0 + i * 125.5}" x2="${x0 + i * 125.5}" y1="${top}" y2="${top + h}"/>`).join('')}</g>
      <g fill="#fff" font-size="25">${ticks.map((v) => `<text x="108" y="${y(v) + 9}" text-anchor="end">${v}</text>`).join('')}
      <text x="108" y="${top + h + 9}" text-anchor="end">${unit}</text>
      ${['500 yd', '1,000 yd', '1,500 yd', '2,000 yd', '2,500 yd'].map((s, i) => `<text x="${x0 + (i + 1) * 125.5}" y="${top + h + 36}" text-anchor="middle">${s}</text>`).join('')}</g></svg>`;
  };
  // 96 samples: quiet paddling with a spike for each wave or turn
  const spikes = (base, wobble, peaks) => Array.from({ length: 96 }, (_, i) => peaks[i] ?? (peaks[i - 1] || peaks[i + 1] ? (peaks[i - 1] || peaks[i + 1]) * 0.45 : base + wobble * Math.abs(Math.sin(i * 2.3) * Math.sin(i * 0.7))));
  const speed = spikes(0.3, 3.4, { 9: 7.4, 24: 9.2, 37: 6.8, 52: 8.1, 68: 7.6, 77: 11.9, 90: 6.2 });
  const turning = spikes(8, 30, { 9: 92, 11: 71, 24: 138, 26: 104, 28: 66, 37: 83, 39: 55, 52: 121, 54: 97, 56: 58, 68: 74, 70: 49, 77: 142, 79: 118, 81: 63, 83: 52, 90: 88, 92: 61 });

  const SHIFT = -303;  // the sections below move up, now that the waves live on the map
  // one long page for screens 4 to 7, positions measured from the top of screen 4
  const zones = [['Z5', 0, '180°+', '#b91414'], ['Z4', 11, '135-179°', '#e02424'], ['Z3', 22, '90-134°', '#ea4a4a'], ['Z2', 33, '60-89°', '#ee7676'], ['Z1', 34, '45-59°', '#f4a4a4']];
  const page = byline(291) + title(488) + grid(664) + device(1078) + weather(1205) + t(41, 1370, 25, '12 gave kudos', 'dim') + cut(4, 0, 1455, 923, 80, [0, 1455]) + rule(1577) +
    `<div style="position:absolute;left:0;top:${SHIFT}px;width:923px">` +
    t(38, 1990, 49, 'Speed', 'b') + chart(2080, [2, 4, 6, 8, 10, 12], 'mi/h', 14, speed, '#6f9fd8') +
    rows(2836, [['Avg Speed', '1.4 mi/h'], ['Max Speed', '11.9 mi/h'], ['Moving Time', '1:13:24'], ['Elapsed Time', '1:22:20']]) + rule(3317) +
    t(38, 3410, 45, 'Turns', 'b') + `<div style="position:absolute;left:0;top:3500px">${chart(0, [30, 60, 90, 120, 150], 'deg/s', 160, turning, '#f47c7c')}</div>` +
    rows(4257, [['Total Turns', '18'], ['Left / Right', '10 / 8'], ['Max Turn Rate', '142 deg/s']]) + rule(4612) +
    t(38, 4707, 45, 'Turn Angle Zones', 'b') + t(38, 4782, 28, 'A turn counts at 45° or more.') +
    zones.map(([z, p, range, c], i) => { const y = 4909 + i * 94, w = Math.max(24, p / 34 * 440); return t(57, y, 28, z, 'b') + `<i style="position:absolute;left:123px;top:${y - 33}px;width:${w}px;height:66px;border-radius:8px;background:${c}"></i>` + t(133 + w, y, 28, p + '%', 'b') + t(58, y, 26, range, 'dim end'); }).join('') + '</div>';

  const feed = cut(1, 0, 0, 923, 410) + byline(472, `${when} · ReWave puck`) + t(226, 577, 24.5, 'Pismo Beach, California') + cut(1, 176, 558, 44, 40) +
    title(686) + [['Waves', '7', 38], ['Top Speed', '11.9 mi/h', 229], ['Turns', '18', 470], ['Time', '1h 22m', 600]].map(([k, v, x]) => t(x, 833, 25, k) + t(x, 883, 36, v, 'b')).join('') +
    cut(1, 0, 966, 923, 615) + cut(1, 0, 1600, 923, 220) + rule(1853) + byline(1920, 'December 5, 2026 at 7:59 AM · ReWave puck');
  // the picture area above the sheet is the waves; T is where the sheet's top edge sits
  return {
    feed,
    page,
    max: 3445 + SHIFT,
    hero: waveCarousel(),
  };
}
