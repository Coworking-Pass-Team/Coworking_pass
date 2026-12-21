// Renders poster/poster.html to muttaka-poster-1080x1920.pdf (one 1080 × 1920 px page with vector text)
// and muttaka-poster-1080x1920.png (1080 × 1920 pixels, or SCALE × that size when SCALE is set).
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
require('./browser')({width:1080,height:1920},async ({call,evaluate,until,delay,root})=>{
  const scale=Number(process.env.SCALE||1);
  await call('Emulation.setDeviceMetricsOverride',{width:1080,height:1920,deviceScaleFactor:scale,mobile:false});
  await call('Page.navigate',{url:pathToFileURL(path.join(root,'poster/poster.html')).href});
  await until(()=>evaluate('document.readyState==="complete" && [...document.images].every(i=>i.complete&&i.naturalWidth>0)'),'poster images');
  await evaluate('document.fonts.ready.then(()=>true)');await delay(300);
  const overflow=await evaluate('document.querySelector(".poster").scrollHeight');
  if(overflow>1920)throw Error('Poster content overflows: '+overflow+'px');
  const {data}=await call('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1080,height:1920,scale:1}});
  const out=process.env.OUT||path.join(root,'muttaka-poster-1080x1920.png');
  fs.writeFileSync(out,Buffer.from(data,'base64'));
  console.log('Saved '+path.relative(process.cwd(),out));
  const pdf=await call('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,marginTop:0,marginBottom:0,marginLeft:0,marginRight:0});
  const pdfOut=out.replace(/\.png$/i,'.pdf');
  fs.writeFileSync(pdfOut,Buffer.from(pdf.data,'base64'));
  console.log('Saved '+path.relative(process.cwd(),pdfOut));
}).catch(e=>{console.error(e);process.exitCode=1});
