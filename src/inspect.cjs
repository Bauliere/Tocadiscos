const {chromium}=require('playwright-core');
const path=require('path'),fs=require('fs'),assert=require('assert');
const {pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
 const dir=path.resolve(__dirname,'..');
 fs.mkdirSync(path.join(dir,'images'),{recursive:true});
 const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(dir+'/docs/index.html').href+'#still');
 await page.waitForFunction(()=>window.ready,null,{timeout:6000});
 const save=async(file,w)=> {
   const png=await page.evaluate(w=>{const c=document.createElement('canvas');c.width=c.height=w;const g=c.getContext('2d');g.imageSmoothingQuality="high";g.drawImage(stage,0,0,w,w);return c.toDataURL().split(',')[1]},w)
   fs.writeFileSync(path.join(dir,file+'.png'),Buffer.from(png,'base64'))
 };
 await save('widgets/bauliere/surco/preview',360);
 await save('images/Surco',660);
 const themeFile=path.join(__dirname,'themes.json');
 if(fs.existsSync(themeFile)){
   const paletteMap=JSON.parse(fs.readFileSync(themeFile,'utf8'));
   const storeDir=path.join(dir,'widgets/bauliere/surco/previews');
   fs.mkdirSync(storeDir,{recursive:true});
   for(const [key,colors] of Object.entries(paletteMap)){
     if(!/^[a-z0-9-]+$/.test(key))throw Error('Invalid theme');
     const webp=await page.evaluate(([base,accent,fg])=>{
       function mix(a,b,t){
         return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
       }
       const preset=paints[4],choice=model.finish;
       paints[4]=['Tema de Oma',mix(base,accent,.22),base,mix(accent,'#ffffff',.28),'#141418',mix(accent,'#ffffff',.58),mix(accent,'#ffffff',.42),fg];
       model.finish=4;paint();
       const c=document.createElement('canvas');c.width=c.height=480;
       const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(stage,0,0,480,480);
       paints[4]=preset;model.finish=choice;paint();
       return c.toDataURL('image/webp',.895).split(',')[1]
     },colors);
     const bytes=Buffer.from(webp,'base64');
     assert(bytes.length<100*1024);
     fs.writeFileSync(path.join(storeDir,key+'.webp'),bytes)
   }
   console.log('Theme simulations:',Object.keys(paletteMap).length)
 }
 const tiles=await page.evaluate(()=>{
   const c=document.createElement('canvas'); c.width=900;c.height=648;
   const g=c.getContext('2d');g.imageSmoothingQuality='high';
   g.fillStyle='#171618';g.fillRect(0,0,c.width,c.height);
   g.font='600 15px Arial';g.textBaseline='middle';g.textAlign='center';
   for(let i=0;i<6;i++){
     model.finish=i;
     const x=i%3*295+17,y=Math.floor(i/3)*318+16;
     paint();g.drawImage(stage,x,y,276,276);
     g.fillStyle='#edeae5';g.fillText(i===5?'Portada del álbum':paints[i][0]+(i===4?'  ·  ejemplo':''),x+138,y+295);
   }
   model.finish=5;paint();
   return c.toDataURL().split(',')[1]
 });
 fs.writeFileSync(path.join(dir,'images/Paletas.png'),Buffer.from(tiles,'base64'));
 const sheet=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1140;c.height=320;
   const g=c.getContext('2d');g.imageSmoothingQuality='high';
   g.fillStyle='#19181a';g.fillRect(0,0,1140,320);
   const snapshot={...model};
   const show=(i,tag)=>{
     const x=12+i*282;paint();g.drawImage(stage,x,12,270,270);
     g.fillStyle='#e6dfd5';g.textAlign='center';g.font='500 14px Arial';g.fillText(tag,x+135,305)
   };
   show(0,'En reproducción');skip(1);
   for(let i=0;i<30*3.9;i++){
     step(1/30);if(i===14)show(1,'Sale el vinilo');if(i===33)show(2,'Entra el siguiente');if(i===108)show(3,'Nueva portada')
   }
   Object.assign(model,snapshot);paint();return c.toDataURL().split(',')[1]
 });
 fs.writeFileSync(path.join(dir,'images/Cambio-de-vinilo.png'),Buffer.from(sheet,'base64'));
 await page.locator('#disc').tap();
 const advance=async s=>page.evaluate(s=>{for(let i=0;i<30*s;i++)step(1/30);paint();return model},s);
 const still=await advance(1);
 assert(!still.playing&&still.speed===0&&still.arm===0);
 await save('images/Surco-pausa',660);
 assert((await advance(2)).angle===still.angle);
 await page.locator('#key2').tap();
 await page.locator('#rpm').tap();
 const on=await advance(1);
 assert(on.arm===1&&on.speed===270&&on.playing);
 await page.locator('#key3').tap();let leaving=await advance(.45);
 assert(leaving.phase===1&&leaving.index===0&&leaving.arm===0&&leaving.speed===0);
 const empty=await advance(.32);assert(empty.phase===2&&empty.index===1);
 assert((await advance(.25)).phase===3);assert((await advance(1.55)).arm===1);
 await page.locator('#key1').tap();assert((await advance(2.6)).index===0);
 const colors=await page.evaluate(()=>albumColors.map(c=>c[1]));
 assert.strictEqual(new Set(colors).size,3);
 console.log('Art colors',colors);
 await page.locator('#key0').tap();assert((await advance(.2)).mixed);
 await page.locator('#display').tap({position:{x:85,y:37}});
 assert((await advance(.1)).elapsed>45);
 const slider=page.locator('#finish');
 const box=await slider.boundingBox();
 for(let i=0;i<6;i++){
   await slider.tap({position:{x:box.width*(12+i*16.6)/109,y:box.height/3}});
   const m=await advance(.1);assert.strictEqual(m.finish,i);assert.strictEqual(m.finger,-1)
 }
 const sw=await page.locator('#key0').boundingBox();
 async function drag(x,y,endX,endY){
   const client=await page.context().newCDPSession(page);
   const event=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
   await event('touchStart',x,y);
   for(let i=1;i<=8;i++)await event('touchMove',x+(endX-x)*i/8,y+(endY-y)*i/8);
   await event('touchEnd');await client.detach();
 }
 await drag(box.x+box.width*.87,box.y+21,box.x+box.width*.26,box.y+21);
 assert.strictEqual((await advance(.1)).finish,1);
 await drag(sw.x+24,sw.y+31,sw.x+24,sw.y-21);
 assert.strictEqual((await advance(.1)).mixed,2);
 await page.locator('#key0').tap();assert.strictEqual((await advance(.1)).mixed,0);
 await page.locator('#display').tap({position:{x:276,y:12}});
 assert.strictEqual((await advance(.1)).remaining,true);
 await slider.press("Home");assert.strictEqual((await advance(.1)).finish,0);
 await slider.press("ArrowRight");assert.strictEqual((await advance(.1)).finish,1);
 await slider.press('End');assert.strictEqual((await advance(.1)).finish,5);
 await page.evaluate(()=>{model.elapsed=tracks[model.index][2]-.05});
 const ended=await advance(.12);assert(ended.phase===1&&ended.reverseLabel.length>0);
 const replay=await advance(2.5);assert(replay.phase===0&&!replay.reverseLabel);
 await page.evaluate(()=>{model.playing=false;skip(1)});
 const pausedMove=await advance(2.5);assert(pausedMove.phase===0&&pausedMove.arm===0&&pausedMove.speed===0);
 await page.evaluate(()=>{skip(1);for(let i=0;i<34;i++)step(1/30);skip(-1)});
 const rapid=await advance(3);assert(rapid.phase===0&&!rapid.pending&&rapid.index===pausedMove.index);
 assert((await page.title()).startsWith('Surco'));
 console.log("OK pause, RPM, transport, smart swipe, shuffle, cue, seek, remaining, tap/drag + keyboard, paints");
 await page.goto(pathToFileURL(dir+'/docs/index.html').href+'?animate');
 await page.waitForFunction(()=>window.ready,null,{timeout:5000});
 await page.waitForFunction(()=>model.angle>5,null,{timeout:2000});
 assert.deepStrictEqual(errors,[]);
 console.log('Playback started, no errors');
 }finally{await b.close()}
})();