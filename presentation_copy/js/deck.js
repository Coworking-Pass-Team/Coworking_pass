Deck.start(function (B) {
  const names=['','هوية المنصة','تحديات السوق','منظومة B2B2C','الاكتشاف والحجز','البنية المالية','محرك الولاء','عمليات الشركاء','البنية التقنية','المعالجة الأمنية','التحقق','الأثر التجاري','خارطة النشر','مناقشة اللجنة'];
  const acts=['','الفصل الأول','الفصل الثاني','الفصل الثالث','الفصل الرابع'];
  const shapes=[0,1,2,3,4,5,6,7,8,11,12,13,14,15];
  const actFor=p=>p<4?1:p<8?2:p<11?3:4;
  const arabic=/[\u0600-\u06ff]/;
  let page=0, previous=null;
  function element(tag,cls,text){
    const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
  }
  // Latin-only strings (technical terms, metrics) keep LTR order inside the RTL column
  function direct(el,text){el.dir=arabic.test(text)?'rtl':'ltr';return el}
  function caption(value){
    if(Array.isArray(value)){
      const list=element('ul','chips caption-chips');
      value.forEach(item=>list.append(direct(element('li','',item),item)));
      return list;
    }
    return element('p','caption',value);
  }
  B.sequence=function(title,beats){
    page++;B.scene(title);
    beats.forEach(([headline,accent,note,en,ar],step)=>{
      const at=B.t(),panel=element('section','sequence scene-'+page);
      const heading=direct(element('h1','',headline),headline),emphasis=direct(element('em','',accent),accent);
      const chapter=element('div','chapter');chapter.append(element('b','',String(page).padStart(2,'0')),acts[actFor(page)]+'  ·  '+names[page]);
      panel.append(chapter,heading,emphasis,caption(note));
      // Left column: website capture or detail chart above the particle form
      const stage=element('div','visual-stage scene-'+page);stage.setAttribute('aria-hidden','true');
      const media=SceneMedia.build(page,step,stage);
      let illustration=null;
      if(!media){const visual=element('div','detail-visual');stage.append(visual);illustration=SceneVisuals(page,step,visual)}
      panel.visual=stage;
      document.querySelector('#sequence').append(stage,panel);
      gsap.set(panel,{autoAlpha:0,yPercent:-50,y:28});
      gsap.set(stage,{autoAlpha:0,x:-36});
      if(media?.mark)gsap.set(media.mark,{opacity:0,scale:1.04});
      if(previous){
        B.timeline.to(previous,{autoAlpha:0,y:-18,duration:.28},at);
        B.timeline.to(previous.visual,{autoAlpha:0,x:24,duration:.28},at);
      }
      B.timeline.to(panel,{autoAlpha:1,y:0,duration:.72,ease:'power2.out'},at+.27);
      B.timeline.to(stage,{autoAlpha:1,x:0,duration:.8,ease:'power2.out'},at+.3);
      if(media?.mark)B.timeline.to(media.mark,{opacity:1,scale:1,duration:.5,ease:'power2.out'},at+.95);
      const shape=page===8?8+Math.min(2,step):shapes[page];
      B.timeline.to(Particles.state,{focus:1,form:shape,fade:media?1:0,duration:1.25,ease:'sine.inOut'},at);
      if(illustration)B.timeline.to(illustration,{progress:1,duration:.85},at+.3);
      if(page===10&&step===0){
        const metric=Deck.counter(heading,n=>Math.round(n)+' / 129');
        B.timeline.to(metric,{value:129,duration:.9,ease:'power1.out'},at+.28);
      }
      // Arabic notes lead; the English version follows for questions in English
      B.beat(headline,ar+'\n\n'+en);previous=panel;
    });
  };
  gsap.set(Particles.state,{focus:0,form:0,fade:0});
  B.scene('البداية');B.beat('افتتاحية هادئة','اترك أضواء المدن الأربع تتحرك بهدوء، واضغط زر التقدم عندما تكون اللجنة جاهزة.\n\nLet the four city lights settle. Press Next when the committee is ready.');
  for(const act of ['act1','act2','act3','act4'])B.slot(act);
});
