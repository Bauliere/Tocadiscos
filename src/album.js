// Keep the sample positions and pigment curve in sync with album.agsl.
function albumPaint(canvas) {
  const w=canvas.width, h=canvas.height, pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
  const sum=[0,0,0];
  let mass=0, brightest=-1, highlight;
  for(const [x,y] of [[21,23],[47,13],[75,23],[15,51],[49,47],[81,51],[29,73],[67,73],[51,33]]) {
    const i=4*(Math.floor(h*y/96)*w+Math.floor(w*x/96));
    const rgb=[0,1,2].map(k=>pixels[i+k]*pixels[i+3]/65025);
    const hi=Math.max(...rgb), weight=.055+hi-Math.min(...rgb);
    const score=hi*hi*weight;
    if(score>brightest){brightest=score;highlight=rgb}
    mass+=weight;
    rgb.forEach((v,k)=>sum[k]+=v*weight);
  }
  const c=sum.map(v=>v/mass), peak=Math.max(...c), low=Math.min(...c);
  const tint=c.map(v=>(v-low)/(peak-low+.105));
  const glaze=c.map((v,k)=>.18*v+.82*highlight[k]);
  const key=glaze.map(v=>(v+.095)/(Math.max(...glaze)+.095));
  const lum=.2126*key[0]+.7152*key[1]+.0722*key[2];
  const lift=Math.max(0,(.68-lum)/(1.0001-lum));
  function hex(values) {
    return '#'+values.map(v=>Math.round(255*v).toString(16).padStart(2,'0')).join('');
  }
  const top=hex(tint.map(v=>.125+.115*peak+.275*v));
  const base=hex(tint.map(v=>.049+.045*peak+.15*v));
  const led=hex(key.map(v=>v+(1-v)*lift));
  return ['Portada',top,base,led,'#16141a','#fff1df','#cfc9d4','#fffafa'];
}
