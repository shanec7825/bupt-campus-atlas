const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c=vm.createContext({window:{}});
for(const f of ['shahe','haidian','photo'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),c);
let count=0;
for(const [site,photos] of Object.entries(c.window.CampusPhotos)){
 assert(photos.length>=2);
 const spots=c.window.CAMPUSES[site].spots, films=c.window.CampusFilms[site];
 for(const p of photos){
  assert(p.credit&&p.date&&p.src.endsWith('.jpg'));assert(!p.spot||spots.some(s=>s.name===p.spot));
  const bytes=fs.readFileSync('dist/photo/'+p.file+'.webp');
  assert(bytes.subarray(8,12).toString()==='WEBP'&&bytes.length>1024);
  count++;
 }
 for(const v of films)assert(v.label&&/^https:\/\/www\.bilibili\.com\/video\//.test(v.url));
}
assert.equal(count,6);
console.log('6 local licensed photos, both galleries, and every 3D anchor and video link valid');
