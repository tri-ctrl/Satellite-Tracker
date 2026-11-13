/* ---------- Orbit + geometry core (no DOM) ---------- */
const RE = 6371, MU = 398600.4418, J2 = 1.08263e-3, D2R = Math.PI / 180, R2D = 180 / Math.PI;

/* Approximate public parameters. ltanAsc = local time of ascending node (h). maxOff 0 = nadir-looking. */
const SATS = [
  // UAE
  { id: 'khalifasat', name: 'KhalifaSat', op: 'MBRSC', grp: 'UAE', alt: 613, inc: 97.9, ltanAsc: 22.5, swath: 12.5, gsd: 0.7, gsdLabel: '0.7 m pan', maxOff: 30, sensor: 'optical' },
  { id: 'mbzsat', name: 'MBZ-SAT', op: 'MBRSC', grp: 'UAE', alt: 550, inc: 97.6, ltanAsc: 22.5, swath: 12, gsd: 0.5, gsdLabel: '≈0.5 m pan', maxOff: 35, sensor: 'optical' },
  { id: 'dubaisat2', name: 'DubaiSat-2', op: 'MBRSC', grp: 'UAE', alt: 600, inc: 97.8, ltanAsc: 22.5, swath: 12, gsd: 1.0, gsdLabel: '1 m pan', maxOff: 30, sensor: 'optical' },
  // India (ISRO / IRS)
  { id: 'carto3', name: 'Cartosat-3', op: 'ISRO', grp: 'India', alt: 509, inc: 97.5, ltanAsc: 21.5, swath: 16, gsd: 0.25, gsdLabel: '0.25 m pan', maxOff: 45, sensor: 'optical' },
  { id: 'rs2a', name: 'Resourcesat-2A', op: 'ISRO', grp: 'India', alt: 817, inc: 98.7, ltanAsc: 22.5, swath: 70, gsd: 5.8, gsdLabel: '5.8 m LISS-IV', maxOff: 0, sensor: 'optical' },
  { id: 'eos04', name: 'EOS-04 (RISAT-1A)', op: 'ISRO', grp: 'India', alt: 529, inc: 97.5, ltanAsc: 18.0, swath: 115, gsd: 18, gsdLabel: 'C-band SAR', maxOff: 0, sensor: 'sar' },
  { id: 'oc3', name: 'Oceansat-3', op: 'ISRO', grp: 'India', alt: 740, inc: 98.3, ltanAsc: 24.0, swath: 1400, gsd: 360, gsdLabel: '360 m OCM', maxOff: 0, sensor: 'optical' },
  { id: 'eos07', name: 'Cartosat-2S', op: 'ISRO', grp: 'India', alt: 505, inc: 97.4, ltanAsc: 21.5, swath: 10, gsd: 0.65, gsdLabel: '0.65 m pan', maxOff: 26, sensor: 'optical' },
  // Europe
  { id: 's2a', name: 'Sentinel-2A', op: 'ESA', grp: 'Europe', alt: 786, inc: 98.62, ltanAsc: 22.5, swath: 290, gsd: 10, gsdLabel: '10 m MSI', maxOff: 0, sensor: 'optical' },
  { id: 's2b', name: 'Sentinel-2B', op: 'ESA', grp: 'Europe', alt: 786, inc: 98.62, ltanAsc: 22.5, swath: 290, gsd: 10, gsdLabel: '10 m MSI', maxOff: 0, sensor: 'optical', pairOf: 's2a' },
  { id: 's1a', name: 'Sentinel-1A', op: 'ESA', grp: 'Europe', alt: 693, inc: 98.18, ltanAsc: 18.0, swath: 250, gsd: 5, gsdLabel: '5×20 m SAR', maxOff: 0, sensor: 'sar' },
  { id: 'pneo3', name: 'Pléiades Neo 3', op: 'Airbus', grp: 'Europe', alt: 620, inc: 97.9, ltanAsc: 22.5, swath: 14, gsd: 0.3, gsdLabel: '0.3 m pan', maxOff: 45, sensor: 'optical' },
  { id: 'spot7', name: 'SPOT 7', op: 'Airbus', grp: 'Europe', alt: 694, inc: 98.2, ltanAsc: 22.5, swath: 60, gsd: 1.5, gsdLabel: '1.5 m pan', maxOff: 30, sensor: 'optical' },
  // USA
  { id: 'wv3', name: 'WorldView-3', op: 'Maxar', grp: 'USA', alt: 617, inc: 97.97, ltanAsc: 22.5, swath: 13.1, gsd: 0.31, gsdLabel: '0.31 m pan', maxOff: 45, sensor: 'optical' },
  { id: 'l8', name: 'Landsat 8', op: 'NASA/USGS', grp: 'USA', alt: 705, inc: 98.2, ltanAsc: 22.0, swath: 185, gsd: 15, gsdLabel: '15 m pan', maxOff: 0, sensor: 'optical' },
  { id: 'l9', name: 'Landsat 9', op: 'NASA/USGS', grp: 'USA', alt: 705, inc: 98.2, ltanAsc: 22.0, swath: 185, gsd: 15, gsdLabel: '15 m pan', maxOff: 0, sensor: 'optical', pairOf: 'l8' },
  // Asia / other
  { id: 'gf2', name: 'Gaofen-2', op: 'CNSA', grp: 'Asia', alt: 631, inc: 97.9, ltanAsc: 22.5, swath: 45, gsd: 0.8, gsdLabel: '0.8 m pan', maxOff: 35, sensor: 'optical' },
  { id: 'k3a', name: 'KOMPSAT-3A', op: 'KARI', grp: 'Asia', alt: 528, inc: 97.5, ltanAsc: 13.5, swath: 12, gsd: 0.55, gsdLabel: '0.55 m pan', maxOff: 30, sensor: 'optical' },
  { id: 'alos4', name: 'ALOS-4', op: 'JAXA', grp: 'Asia', alt: 628, inc: 97.9, ltanAsc: 24.0, swath: 200, gsd: 3, gsdLabel: '3 m L-band SAR', maxOff: 0, sensor: 'sar' },
  { id: 'tsx', name: 'TerraSAR-X', op: 'DLR', grp: 'Europe', alt: 514, inc: 97.4, ltanAsc: 18.0, swath: 30, gsd: 1, gsdLabel: '1 m X-band SAR', maxOff: 0, sensor: 'sar' }
];
const GROUP_COLORS = { UAE: '#E8B567', India: '#F2A65A', Europe: '#8FD6B0', USA: '#9FC6FF', Asia: '#C9A6F2', Custom: '#79CDD7' };

function julian(t) { return t / 86400000 + 2440587.5; }
function gmst(t) { const d = julian(t) - 2451545; return (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360; }
function sunRaDec(t) {
  const d = julian(t) - 2451545;
  const L = (280.460 + 0.9856474 * d) * D2R, g = (357.528 + 0.9856003 * d) * D2R;
  const lam = L + (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R;
  const eps = (23.439 - 4e-7 * d) * D2R;
  return { ra: Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D, dec: Math.asin(Math.sin(eps) * Math.sin(lam)) * R2D };
}
function wrapLon(l) { return ((l + 540) % 360) - 180; }
function subsolar(t) { const s = sunRaDec(t); return { lat: s.dec, lon: wrapLon(s.ra - gmst(t)) }; }

function initSat(s, epoch, idx) {
  const a = RE + s.alt;
  s.a = a; s.n = Math.sqrt(MU / (a * a * a)); s.period = 2 * Math.PI / s.n / 60;
  s.vel = Math.sqrt(MU / a); s.gspeed = s.n * RE;
  s.dRaan = -1.5 * s.n * J2 * Math.pow(RE / a, 2) * Math.cos(s.inc * D2R);
  s.epoch = epoch;
  s.raan0 = (sunRaDec(epoch).ra + (s.ltanAsc - 12) * 15) * D2R;
  s.u0 = (idx * 137.508 + 23) % 360;               // illustrative phase
  s.k = a / RE;
  const half = (s.swath / 2) / RE;
  let g = 0;
  if (s.maxOff > 0) { const th = s.maxOff * D2R; g = Math.asin(Math.min(1, s.k * Math.sin(th))) - th; }
  s.reach = Math.max(half, g); s.reachKm = s.reach * RE;
  s.color = GROUP_COLORS[s.grp];
}
function pairPhases() { SATS.forEach(s => { if (s.pairOf) { const p = SATS.find(x => x.id === s.pairOf); s.u0 = (p.u0 + 180) % 360; s.raan0 = p.raan0; } }); }

function satPos(s, t) {
  const dt = (t - s.epoch) / 1000;
  const u = s.u0 * D2R + s.n * dt, O = s.raan0 + s.dRaan * dt, i = s.inc * D2R;
  const cu = Math.cos(u), su = Math.sin(u), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i);
  const x = cO * cu - sO * su * ci, y = sO * cu + cO * su * ci, z = su * Math.sin(i);
  return { lat: Math.asin(z) * R2D, lon: wrapLon(Math.atan2(y, x) * R2D - gmst(t)), asc: cu > 0 };
}
function gcd(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * D2R, p2 = lat2 * D2R, dl = (lon2 - lon1) * D2R;
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function bearing(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * D2R, p2 = lat2 * D2R, dl = (lon2 - lon1) * D2R;
  return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) * R2D;
}
function dest(lat, lon, brg, km) {
  const d = km / RE, b = brg * D2R, p = lat * D2R, l = lon * D2R;
  const p2 = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(b));
  const l2 = l + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(p2));
  return { lat: p2 * R2D, lon: wrapLon(l2 * R2D) };
}
function offNadir(s, g) { return Math.atan2(Math.sin(g), s.k - Math.cos(g)) * R2D; }
function sunElevAt(lat, lon, t) { const ss = subsolar(t); return 90 - gcd(lat, lon, ss.lat, ss.lon) * R2D; }

/* Passes of satellite s over an AOI (centre lat/lon, radius aoiR in rad) between tA and tB.
   Skips ahead while far away using the max ground-track angular rate, then refines near approach. */
function findPasses(s, aoi, tA, tB) {
  const R = s.reach + (aoi.r || 0), margin = 0.004, VMAX = 0.0013, out = [];
  const G = t => { const p = satPos(s, t); return gcd(p.lat, p.lon, aoi.lat, aoi.lon); };
  let t = tA, tm = tA;
  while (t < tB) {
    let g = G(t);
    if (g > R + margin) { t += Math.max(5000, (g - R) / VMAX * 1000 * 0.95); continue; }
    let best = g, bt = t;
    while (t < tB) { t += 5000; g = G(t); if (g < best) { best = g; bt = t; } if (g > R + margin && t > bt + 5000) break; }
    let lo = bt - 5000, hi = bt + 5000;
    for (let k = 0; k < 30; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (G(m1) < G(m2)) hi = m2; else lo = m1; }
    tm = (lo + hi) / 2; const gm = G(tm);
    if (gm < R && tm >= tA && tm < tB) {
      const sp = satPos(s, tm), sunEl = sunElevAt(aoi.lat, aoi.lon, tm);
      const gEff = Math.max(0, gm - (aoi.r || 0) * 0.5);
      out.push({ sat: s, t: tm, g: gm, off: offNadir(s, gEff), sunEl, asc: sp.asc, ok: s.sensor === 'sar' || sunEl > 10, crossKm: gm * RE });
    }
    t = Math.max(t, tm + 60000);
  }
  return out;
}

if (typeof module !== 'undefined') module.exports = { SATS, initSat, pairPhases, satPos, findPasses };
