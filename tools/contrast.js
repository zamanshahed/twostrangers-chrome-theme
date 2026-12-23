global.self=global; require(require('path').resolve(process.argv[2]||'src','themes.js'));
const T=CRX_THEMES;
function rgb(h){h=h.trim();if(h[0]!=='#')return null;if(h.length==4)h='#'+[...h.slice(1)].map(c=>c+c).join('');return [1,3,5].map(i=>parseInt(h.substr(i,2),16));}
const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const cr=(a,b)=>{const x=L(rgb(a)),y=L(rgb(b));return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
for(const [id,t] of Object.entries(T)){ if(!t.vars)continue; const v=t.vars; const r=v.red||'#c62839';
 console.log(id.padEnd(12),'ink/bg',cr(v.ink,v.bg),'ink/card',cr(v.ink,v.card),'muted/card',cr(v.muted,v.card),'on-green/green',cr(v['on-green'],v.green),'green/bg',cr(v.green,v.bg),'green2/card',cr(v['green-2'],v.card),'red/card',cr(r,v.card));}
