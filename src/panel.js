// Original faceplate and hardware for the Surco deck. The drawing unit is 1/360 of the case.
function drawParts() {
  let c, g, zoom, seed=4061;
  function random() {seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
  function start(w,h,z=3) {
    c=document.createElement('canvas'); c.width=w*z;c.height=h*z;zoom=z;
    g=c.getContext('2d',{willReadFrequently:true});g.scale(z,z);
  }
  const finish=()=>c.toDataURL('image/webp',.912);
  function shade(brush,colors) {
    colors.forEach((v,i)=>brush.addColorStop(i/(colors.length-1),v));
    return brush;
  }
  function grad(x,y,X,Y,...cs){return shade(g.createLinearGradient(x,y,X,Y),cs)}
  function vert(y,h,...colors){return grad(0,y,0,y+h,...colors)}
  function horiz(x,w,...colors){return grad(x,0,x+w,0,...colors)}
  function polar(x,y,colors,angle=0){return shade(g.createConicGradient(angle,x,y),colors)}
  function soft(x,y,r,...colors){return shade(g.createRadialGradient(x,y,0,x,y,r),colors)}
  function rect(x,y,w,h,r,fill){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
  }
  function disc(x,y,r,fill){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=fill;g.fill();
  }
  function line(x,y,X,Y,size,stroke) {
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=size;g.strokeStyle=stroke;g.stroke();
  }
  function ring(x,y,r,w,stroke) {
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.lineWidth=w;g.strokeStyle=stroke;g.stroke();
  }
  function poly(points,color) {
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=color;g.fill();
  }
  function shadow(x,y,b,a,draw){
    g.save();g.shadowOffsetX=x*zoom;g.shadowOffsetY=y*zoom;g.shadowBlur=b*zoom;g.shadowColor='rgba(12,9,10,'+a+')';draw();g.restore();
  }
  function noise(amount) {
    const pixels=g.getImageData(0,0,c.width,c.height),d=pixels.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<230)continue;let n=(random()-.5)*amount;d[i]+=n;d[i+1]+=n;d[i+2]+=n}
    g.putImageData(pixels,0,0);
  }
  function screw(x,y,theta){
    disc(x,y+.45,3.5,'#fffc');disc(x,y,3.36,'#69665f');
    disc(x,y,2.8,vert(y-3,6,'#767570','#c1c0b9','#fdfcf7'));
    g.save();g.translate(x,y);g.rotate(theta);
    line(-1.8,0,1.8,0,1.05,'#47433e');line(-1.7,.6,1.7,.6,.3,'#fffc');g.restore()
  }
  const metal=['#7d7c77','#fcfbf6','#595858','#e6e4df','#a4a29d','#fffefb','#6f6e6a','#d2d4d1','#7d7c77'];
  const steel=['#313338','#aaacaa','#545456','#e1e2e0','#181920','#66696c','#202124','#d9dbd9','#313338'];
  function bearing(x,y,r) {
    shadow(1,2,3,.6,()=>disc(x,y,r,'#282829'));disc(x,y,r-1,polar(x,y,metal));
    ring(x,y,r-2,.65,'#444');disc(x,y,r-3,polar(x,y,steel));
    disc(x,y,r-5,'#1d1d1e');ring(x,y,r-6,.4,'#817e77')
  }
  const parts={};
  start(360,360);
  // The material is painted under this transparent hardware layer.
  g.beginPath();g.roundRect(1,1,358,358,15);
  g.lineWidth=2;g.strokeStyle=vert(0,360,'#ffffff98','#ffffff26','#09080b48','#07050670');g.stroke();
  g.beginPath();g.roundRect(2,1.6,356,354,14);
  g.lineWidth=.65;g.strokeStyle='#ffffff55';g.stroke();
  for(let y=4;y<349;y+=.72) line(7,y,353,y,.29,'rgba(47,34,37,'+random()*.045+')');
  const cx=137,cy=135;
  for (const [x,y,r] of [[15,15,.58],[345,15,-.6],[15,251,1.05],[345,251,.35]]) screw(x,y,r);
  shadow(1,2,4,.45,()=>disc(cx,cy,126.7,'#1d1d1d'));
  disc(cx,cy,125.6,polar(cx,cy,metal,1.2));disc(cx,cy,124.6,'#373738');
  disc(cx,cy,123.8,polar(cx,cy,steel));
  // Satin rim with short strobe markers spaced for the smallest tile size.
  disc(cx,cy,123.7,polar(cx,cy,['#514f50','#aaa9a7','#78787b','#cbc9c6','#646266','#b7b6b4','#514f50'],.27));
  disc(cx,cy,122.8,'#333337');
  for(let n=0;n<152;n++){
    g.save();g.translate(cx,cy);g.rotate(Math.PI*2*n/152);
    rect(-1.12,-122.55,2.24,3.27,.78,vert(-122.55,3.27,'#69696c','#b3b3b4','#808083'));
    g.restore();
  }
  ring(cx,cy,118.35,.96,'#8b8b8c');disc(cx,cy,117.6,'#101014');
  // Rubber slipmat is fixed to the machine, underneath the removable LP.
  disc(cx,cy,116,soft(cx-24,cy-48,161,'#343537','#1d1d21','#17171a'));
  for(let r of [37,43,59,68,89,99,105,111,114]){
    ring(cx,cy,r,2.25,'#101013');ring(cx,cy+.55,r,.86,'#4c4c50');
  }
  for(let i=0;i<96;i++){
    g.save();g.translate(cx,cy);g.rotate(i*Math.PI/48);
    line(0,74,0,83,1.3,'#0e0e10');line(.5,74,.5,83,.45,'#47474b');g.restore();
  }
  disc(cx,cy,33,polar(cx,cy,steel));disc(cx,cy,30.8,'#121216');
  ring(cx,cy,27,.55,'#646467');ring(cx,cy,13,.55,'#646467');
  disc(cx,cy,9,polar(cx,cy,metal));disc(cx,cy,7,'#2d2c30');
  // S-shaped arm rest and cue lever
  bearing(303,65,23);
  for(let i=0;i<15;i++){
    const a=(42+i*5.9)*Math.PI/180;
    const len=i%7===0?4:2;
    line(303+25*Math.cos(a),65+25*Math.sin(a),303+(25+len)*Math.cos(a),65+(25+len)*Math.sin(a),.8,'#706d64')
  }
  shadow(0,1,1,.4,()=>rect(292,135,22,8,2,'#363635'));
  rect(294,135,18,3,1,'#797875');
  rect(292,132,4,11,1,vert(132,11,'#565655','#222223','#363637'));
  rect(310,132,4,11,1,vert(132,11,'#595958','#202021','#363637'));
  bearing(329,104,9);
  shadow(1,1,1,.4,()=>rect(327,101,4,19,1,horiz(327,4,'#69686a','#f6f7f0','#777778')));
  rect(325.5,115,7,10,1.8,horiz(325.5,7,'#161619','#57575a','#111113'));
  // Two-speed selector
  rect(274,236,54,14,5,'#fffd');rect(274,235,54,14,5,'#6d6c66');
  rect(275,236,52,12,4,vert(236,12,'#070708','#313132'));line(282,242,320,242,1.5,'#070709');
  // Strobe illumination
  shadow(1,1,1,.5,()=>rect(17,210,13,19,3,'#242324'));
  rect(19,212,9,15,2,vert(212,15,'#999991','#403e3a','#64625d'));
  rect(20,214,7,11,1,'#3a1b17');
  // Display bezel
  rect(13,266,334,45,6,'#fcfbf3');rect(13,265,334,45,6,'#99968d');
  rect(14,266,332,43,5,'#131313');rect(16,268,328,39,3.5,vert(268,39,'#131411','#22231e','#1a1a16'));
  for(let i=0;i<78;i++)line(25+i*4,299,25+i*4,i%5===0?304:302,.55,'#82745c99');
  line(247,274,247,296,.6,'#c6a67055');
  // Five mechanical detents, with sample chips and a knurled slider.
  rect(13,316,99,12,3,'#191a1b');
  rect(13,331,99,12,4,'#ffffff9a');
  rect(13,330,99,12,4,'#555459');
  rect(14,330.7,97,10.5,3,vert(330,11,'#09090a','#383739'));
  rect(19,334.8,87,2.4,1,'#09090b');
  for(let i=0;i<6;i++)line(21+16.6*i,338.7,21+16.6*i,341,.7,'#eeeeeeb0');
  rect(118,316.8,229,32,5,'#ffffffe0');rect(118,315.5,229,32,5,'#222320');
  for(let i=0;i<4;i++){
    let x=120+i*56.5, y=317.1;
    if(i===2)continue;
    rect(x,y,55,28.5,3,'#53534f');
    rect(x+.5,y,54,26.5,2.7,'#f8f7ec');
    rect(x+.7,y+1,53.6,25.4,2.2,vert(y,26,'#ebebe6','#dcdcd5','#c9c9c2'));
  }
  const black='#262726';
  for (let dir of [-1,1]){
    g.save();g.translate(260.5+56.5*dir,330.3);g.scale(dir,1);
    rect(5,-6,2,12,.3,black);poly([[-6,-6],[4.4,0],[-6,6]],black);g.restore()
  }
  g.lineCap='round';g.lineJoin='round';
  for(let dir of [-1,1]){
    let x=147,y=330;
    g.beginPath();g.moveTo(x-8,y+dir*4.8);
    g.bezierCurveTo(x+1,y+dir*4.8,x-2,y-dir*4.8,x+6,y-dir*4.8);
    g.strokeStyle=black;g.lineWidth=1.85;g.stroke();
    poly([[x+4,y-dir*7.8],[x+9,y-dir*4.8],[x+4,y-dir*1.8]],black);
  }
  disc(129,322.5,1.85,'#515051');
  poly([[165,318.7],[166.15,322.8],[170,324],[166.15,325.3],[165,329.3],[163.75,325.3],[160,324],[163.75,322.8]],'#434345');

  g.save();g.globalCompositeOperation='destination-out';
  rect(233,317.1,55,28.5,3,'#000');g.restore();
  noise(3);parts.deck=finish();

  start(232,232);g.translate(116-cx,116-cy);
  // Broad, continuous groove bands avoid subpixel stripes in the reduced tile.
  const tracks=g.createRadialGradient(cx,cy,0,cx,cy,115.7);
  for(const [r,shade] of [[0,'#0c0c0e'],[89,'#09090a'],[90.2,'#131318'],
       [91.5,'#202024'],[92.5,'#18181c'],[94,'#101014'],[95.5,'#1d1d21'],
       [97.2,'#151519'],[98.7,'#1c1c20'],[100,'#121215'],[100.9,'#0b0b0f'],
       [101.8,'#242428'],[103,'#131317'],[104.6,'#1c1c21'],[106.2,'#141417'],
       [107.5,'#1e1e23'],[109,'#121215'],[110,'#202024'],[111.3,'#17171b'],
       [112.8,'#0c0c10'],[113.8,'#212125'],[115.7,'#0d0d11']])
     tracks.addColorStop(r/115.7,shade);
  disc(cx,cy,115.7,tracks);
  const glints=['#fbfaff00','#fbfaff0b','#fbfaff07','#fbfaff16','#fbfaff43','#fbfaff1c','#fbfaff06','#fbfaff00','#fbfaff00','#fbfaff00','#fbfaff00','#fbfaff00'];
  disc(cx,cy,115.5,polar(cx,cy,[...glints,...glints,glints[0]],.05));
  disc(cx,cy,91.5,'#050507');ring(cx,cy,90,.82,'#49494b');
  parts.vinyl=finish();
  start(276,276,2);
  disc(138,138,138,soft(138,138,138,'#07060a98','#07060a98','#07060a98','#07060a98','#07060a98','#07060a98','#07060a94','#07060a55','#07060a00'));
  parts.cast=finish();

  start(64,218,4);g.translate(32,43);
  // Counterweight, silver tube, headshell and stylus. Pivot (0,0).
  function tube(width,stroke,x=0) {
    g.beginPath();g.moveTo(x,-32);g.lineTo(x,63);
    g.bezierCurveTo(x,90,x+15,98,x+6,118);g.lineTo(x-3,136);
    g.lineWidth=width;g.strokeStyle=stroke;g.stroke();
  }
  tube(7,'#202123');tube(5.7,'#7a7d7e');tube(3.8,'#d4d6d3',-.43);tube(1.25,'#fff',-1.13);tube(.65,'#454548',2.1);
  rect(-10,-37,20,17,2,horiz(-10,20,'#181818','#72736f','#484846','#282929','#151515'));
  for(let i=0;i<6;i++)line(-10,-35+i*2.1,10,-35+i*2.1,.55,'#101010bc');
  rect(-10,-24,20,4.8,.5,horiz(-10,20,'#484846','#dddcd8','#848482','#464644'));
  for(let i=-8;i<=8;i+=2)line(i,-24,i,-22,.7,'#252523');
  rect(-5,13,10,12,1,horiz(-5,10,'#272824','#a6a7a7','#252425','#101112'));
  rect(-12,-11,24,23,4,horiz(-12,24,'#151618','#505151','#19191a'));
  disc(0,0,12.6,polar(0,0,metal));disc(0,0,10.8,'#1e1d1c');disc(0,0,9.5,polar(0,0,steel));
  disc(0,0,7.5,vert(-7,14,'#59595a','#232324'));screw(0,0,-.6);
  g.translate(1,128);g.rotate(.435);
  rect(-4,-6,8,10,1,horiz(-4,8,'#18191b','#afaeab','#1f1f20'));
  rect(-5,8,10,20,1.3,'#292622');
  rect(-5.5,21,11,7,1,vert(21,7,'#f68a4a','#ed4a11'));
  rect(-.9,28,1.8,2,.3,'#413f42');
  rect(-6,1,12,22,2,horiz(-6,12,'#121212','#414242','#1a1a1a'));
  rect(4,6,13,2.6,1.3,'#202020');
  rect(15,3,3,6,1.4,'#262627');
  for (let x of [-2.5,2.5]){disc(x,15,1.17,'#b9b9b7');line(x-.65,14.7,x+.65,15.3,.55,'#333')}
  for(let y of [5,7,9])rect(-3.2,y,6.4,1,.5,'#101011');
  parts.arm=finish();
  g.globalCompositeOperation='source-in';g.fillStyle='#0a090b8a';g.resetTransform();g.fillRect(0,0,c.width,c.height);
  parts.armShadow=finish();
  start(16,16,4);
  shadow(.2,1,1.2,.7,()=>disc(8,8,5,'#24211f'));disc(8,8,4.1,polar(8,8,metal));
  disc(8,8,2.8,soft(7,6.5,4,'#fff','#cacac5','#525150'));
  parts.spindle=finish();
  start(30,16,4);
  rect(1,1,28,14,3,'#161616');rect(1.5,1,27,12,2,vert(1,12,'#62615e','#353530','#242424'));
  for(let i=0;i<10;i++)line(5+i*2.1,3,5+i*2.1,11,.7,'#121211');
  parts.speedKey=finish();
  start(24,21,4);
  shadow(.45,1.3,1.2,.68,()=>rect(3,2,18,16,2,'#09090c'));
  rect(3.5,1,17,15,1.5,vert(1,15,'#fff','#94938d','#3a3a38','#d0d1cc','#696865'));
  rect(4.2,2,15.6,11.4,1.2,vert(2,11,'#fdfdfc','#d5d4cf','#989896'));
  for(let x of [6.2,8.2,15.8,17.8]){line(x-.4,3.1,x-.4,12,.5,'#fff');line(x,3.1,x,12,.8,'#60605e')}
  rect(10.9,1,2.2,14,.3,'#232326');
  parts.fader=finish();
  return parts;
}
