const fs=require('fs'),tj=require('topojson-client');
const rd=f=>JSON.parse(fs.readFileSync('node_modules/world-atlas/'+f));
const w110=rd('countries-110m.json'), l50=rd('land-50m.json'), c50=rd('countries-50m.json'), w10=rd('countries-10m.json');
const r=v=>Math.round(v*1000)/1000;
function simp(ring){const o=[];for(const p of ring){const q=[r(p[0]),r(p[1])];const l=o[o.length-1];if(!l||l[0]!==q[0]||l[1]!==q[1])o.push(q)}return o}
// land 50m -> list of polygons
const lf=tj.feature(l50,l50.objects.land);
const polys=[];for(const f of lf.features){const g=f.geometry;const ps=g.type==='Polygon'?[g.coordinates]:g.coordinates;for(const p of ps){const q=p.map(simp).filter(x=>x.length>=4);if(q.length)polys.push(q)}}
const bm=tj.mesh(c50,c50.objects.countries,(a,b)=>a!==b);
const lines=bm.coordinates.map(simp).filter(l=>l.length>1);
const ids=new Set(['784','512','634','682','364','048','414','368']);
const r2=v=>Math.round(v*500)/500;
function simp2(ring){const o=[];for(const p of ring){const q=[r2(p[0]),r2(p[1])];const l=o[o.length-1];if(!l||l[0]!==q[0]||l[1]!==q[1])o.push(q)}return o}
const gulf=tj.feature(w10,w10.objects.countries).features.filter(f=>ids.has(f.id)).map(f=>{const g=f.geometry;const ps=g.type==='Polygon'?[g.coordinates]:g.coordinates;
 return {type:'Feature',id:f.id,properties:{name:f.properties.name},geometry:{type:'MultiPolygon',coordinates:ps.map(p=>p.map(simp2)).filter(p=>p[0].length>=4)}}});
const s='const WORLD110='+JSON.stringify(w110)+';\nconst LAND50='+JSON.stringify(polys)+';\nconst BORDER50='+JSON.stringify(lines)+';\nconst GULF='+JSON.stringify({type:'FeatureCollection',features:gulf})+';\n';
fs.writeFileSync(require('path').join(__dirname,'../src/map-data.js'),s);console.log((s.length/1e6).toFixed(2),'MB',polys.length,lines.length);
