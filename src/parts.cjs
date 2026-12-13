const { chromium }=require('playwright-core');
const fs=require('fs');
const path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
 const page=await b.newPage();
 await page.addScriptTag({path:path.join(__dirname,'panel.js')});
 const parts=await page.evaluate(()=>drawParts());
 const dir=path.join(__dirname,'parts');
 fs.mkdirSync(dir,{recursive:true});
 for(const [name,data] of Object.entries(parts)) {
   const bits=Buffer.from(data.split(',')[1],'base64');
   fs.writeFileSync(path.join(dir,name+'.webp'),bits);
   console.log(name,bits.length)
 }
 }finally{await b.close()}
})();