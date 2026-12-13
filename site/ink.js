// Small drawing vocabulary shared by every plate. All coordinates are local.
const ink='#202633',paper='#f6f0df',red='#853548',pine='#205448',brass='#d8a057'
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,s,t,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${t}</g>`
const p=(d,c='none',stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const r=(x,y,w,h,c,b=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b}" fill="${c}"/>`
const e=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const line=(x,y,u,v,c,w=1)=>p('M'+x+' '+y+'L'+u+' '+v,'none',c,w)
const type=(x,y,t,size,c=ink,font='monospace')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${c}">${t}</text>`
const svg=(w,h,art,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${art}</svg>`
function random(seed=37){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const strip=(x,y,w,h,c,n)=>r(x,y,w,h,c)+times(n,i=>line(x+w*i/n,y,x+w*i/n,y+h,'#13233238',1))
function defs(){return `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter>
<radialGradient id="light"><stop stop-color="#fff4c9"/><stop offset=".22" stop-color="#ffb35d" stop-opacity=".58"/><stop offset="1" stop-color="#ff963c" stop-opacity="0"/></radialGradient>
<linearGradient id="mist" x2="0%" y2="100%"><stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#dfefeb" stop-opacity=".93"/></linearGradient>
</defs></svg>`}
const grain=(w,h)=>`<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".16" style="mix-blend-mode:soft-light"/>`
