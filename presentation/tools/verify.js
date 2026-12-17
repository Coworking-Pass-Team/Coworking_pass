const assert=require('node:assert/strict');
require('./browser')(async ({call,evaluate,send,attach,until,url})=>{
  const key=async(key,code=key)=>{for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key,code})};
  const current=()=>evaluate('Deck.snapshot().current');
  const total=await evaluate('Deck.beats.length');
  assert.equal(await evaluate('Deck.pages.length'),9);assert.equal(total,15);
  assert.equal(await evaluate('document.documentElement.dir'),'rtl');
  assert.equal(await evaluate('document.documentElement.lang'),'ar');
  // Slide 0: Wadi Makkah top-left is visible, while Muttaka header mark is hidden until Slide 1 fly-up
  const openingBrand=await evaluate(`(() => {
    const m=document.querySelector('#brand-muttaka'), w=document.querySelector('#brand-wadi');
    const mi=m?.querySelector('img'), wi=w?.querySelector('img');
    const wr=w?.getBoundingClientRect();
    return {
      mLoaded:Boolean(mi?.complete&&mi.naturalWidth>0),
      wLoaded:Boolean(wi?.complete&&wi.naturalWidth>0),
      mHiddenOnOpening:getComputedStyle(m).visibility==='hidden'||Number(getComputedStyle(m).opacity)<0.05,
      wTopLeft:Boolean(wr&&wr.right<innerWidth*0.5&&wr.top>=0&&wr.left>=0)
    };
  })()`);
  assert.deepEqual(openingBrand,{mLoaded:true,wLoaded:true,mHiddenOnOpening:true,wTopLeft:true});
  await evaluate('Deck.go(1,true)');
  const dockedBrand=await evaluate(`(() => {
    const m=document.querySelector('#brand-muttaka'), mr=m.getBoundingClientRect();
    return {
      mVisible:getComputedStyle(m).visibility==='visible'&&Number(getComputedStyle(m).opacity)>0.95,
      mTopRight:mr.left>innerWidth*0.5&&mr.top>=0&&mr.right<=innerWidth
    };
  })()`);
  assert.deepEqual(dockedBrand,{mVisible:true,mTopRight:true});
  await evaluate('Deck.go(0,true)');
  const audit=await evaluate(`(() => {
    const issues=[];
    const headerBottom=document.querySelector('.brand-rule').getBoundingClientRect().bottom;
    for(const beat of [...Deck.beats].reverse()){
      const i=Deck.beats.indexOf(beat);Deck.go(i,true);
      const visible=[...document.querySelectorAll('.sequence')].filter(el=>getComputedStyle(el).visibility==='visible');
      const visuals=[...document.querySelectorAll('.visual-stage')].filter(el=>getComputedStyle(el).visibility==='visible');
      if(visible.length!==(i?1:0)||!beat.notes.includes('\\n\\n')||!/[ء-ي]/.test(beat.notes))issues.push(beat.name);
      if(visible[0]){
        const rect=visible[0].getBoundingClientRect();
        if(rect.top<headerBottom||rect.bottom>innerHeight||rect.left<innerWidth*0.46||rect.right>innerWidth)issues.push('Text layout: '+beat.name);
        if(visuals[0]){
          const vr=visuals[0].getBoundingClientRect();
          if(vr.right>rect.left+4)issues.push('Column overlap: '+beat.name);
          const media=visuals[0].querySelector('.shot,.combo,.fan4,.market-card,.swot-card,.qr-card,.detail-visual:not(:empty)');
          if(media){
            const mr=media.getBoundingClientRect();
            if(mr.top<headerBottom||mr.bottom>innerHeight||mr.left<0||mr.right>rect.left+4)issues.push('Visual bounds: '+beat.name);
          }
          for(const img of visuals[0].querySelectorAll('img')){
            if(!img.complete||img.naturalWidth===0)issues.push('Broken image: '+beat.name+' ('+img.src+')');
          }
        }
      }
    }
    return issues;
  })()`);
  assert.deepEqual(audit,[]);
  assert.equal(await current(),0);assert.equal(await evaluate('Particles.count'),30000);
  await key('PageDown');assert.equal(await current(),1);await key('PageUp');assert.equal(await current(),0);
  await key('1','Digit1');await key('Enter');assert.equal(await current(),1);
  await key('b','KeyB');await key('PageUp');assert.equal(await current(),1);assert.equal(await evaluate('Deck.snapshot().blank'),'');
  await key('w','KeyW');await key('PageDown');assert.equal(await current(),1);
  await key('g','KeyG');assert.equal(await evaluate('document.querySelectorAll("#cards button").length'),total);
  await until(()=>evaluate('Array.from(document.querySelectorAll("#cards img")).filter(i=>i.complete&&i.naturalWidth>0).length===Deck.beats.length'),'overview images');
  await evaluate('document.querySelector("#cards button").click()');assert.equal(await current(),0);
  await key('h','KeyH');assert.ok(await evaluate('help.open'));await key('Escape');
  await key('d','KeyD');await key('End');assert.match(await evaluate('tester.textContent'),/last/);
  await key('l','KeyL');assert.ok(await evaluate('Deck.snapshot().progress'));
  await call('Page.reload');await until(()=>evaluate('window.Deck?.ready && Deck.snapshot().current===Deck.beats.length-1'),'saved click');
  await key('p','KeyP');let target;await until(async()=>{target=(await send('Target.getTargets')).targetInfos.find(t=>t.url.includes('/presenter.html'));return target},'presenter');
  const consolePage=await attach(target.targetId);
  await until(()=>consolePage.evaluate(`document.querySelector("#counter")?.textContent==="النقرة ${total} / ${total}"`),'presenter handshake');
  assert.equal(await consolePage.evaluate('document.documentElement.dir'),'rtl');
  await consolePage.evaluate('document.querySelector("[data-action=back]").click()');await until(async()=>await current()===total-2,'presenter back');
  await until(()=>consolePage.evaluate('document.querySelector("#notes p[lang=ar]")!==null && document.querySelector("#notes p[lang=en]")!==null'),'bilingual notes');
  await call('Page.navigate',{url:url+'?lite'});await until(()=>evaluate('window.Deck?.ready && Particles.count===10000'),'lite mode');
  console.log('Offline RTL, 9-page/15-beat structure, domain 3D forms, brand headers, QR/media bounds, presenter, and lite checks passed.');
}).catch(e=>{console.error(e);process.exitCode=1});
