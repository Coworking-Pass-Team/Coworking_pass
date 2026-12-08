/* Real Muttaka website captures shown in the left visual column.
   Keys are "page:step". Mark rectangles use percentages of the captured image. */
window.SceneMedia = (function () {
  const shots = {
    '1:0': {kind:'combo', src:'desktop-home', phone:'mobile-home', label:'الصفحة الرئيسية لمنصة مُتَّكَأ'},
    '2:1': {kind:'photo', src:'workspace-hero', tag:'سعة قائمة تنتظر من يراها', label:'مساحة عمل مشتركة'},
    '3:1': {kind:'browser', src:'desktop-spaces', label:'تصفّح المساحات وسعتها', mark:{x:5.6,y:54.2,w:89,h:5.2,text:'السعة المتاحة لكل مساحة'}},
    '4:0': {kind:'phone', src:'mobile-home', label:'البحث من الجوال', mark:{x:7,y:80.5,w:86,h:16.2,text:'المدينة · نوع المساحة'}},
    '4:2': {kind:'browser', src:'desktop-pricing', label:'صفحة الباقات', mark:{x:36.8,y:35.8,w:26.4,h:63.2,text:'الباقة الشهرية'}},
    '7:0': {kind:'phone', src:'mobile-spaces', label:'المساحة كما يراها العميل بعد النشر', mark:{x:7,y:41,w:86,h:22.5,text:'السعر · المزايا · السعة',below:true}},
    '11:0': {kind:'phone', src:'mobile-pricing', label:'باقة اليوم', mark:{x:9,y:56.8,w:82,h:8.4,text:'التزام ليوم واحد'}},
    '12:2': {kind:'duo', src:'mobile-home', phone:'mobile-spaces', label:'تجربة الجوال الحالية'}
  };
  const path=name=>'assets/screens/'+name+'.jpg';
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
  function image(name,alt){const img=new Image();img.src=path(name);img.alt=alt||'';img.decoding='async';return img}
  function mark(view,spec){
    if(!spec)return null;
    const m=el('div','mark'+(spec.below?' below':''));
    Object.assign(m.style,{left:spec.x+'%',top:spec.y+'%',width:spec.w+'%',height:spec.h+'%'});
    m.append(el('b','',spec.text));view.append(m);return m;
  }
  function browser(name,alt){
    const f=el('figure','shot frame-browser'),bar=el('div','bar'),view=el('div','view');
    bar.append(el('i'),el('i'),el('i'),el('span','','Muttaka · مُتَّكَأ'));
    view.append(image(name,alt));f.append(bar,view);f.style.margin='0';return {frame:f,view};
  }
  function phone(name,alt){
    const f=el('figure','shot frame-phone'),view=el('div','view');
    view.append(image(name,alt));f.append(view);f.style.margin='0';return {frame:f,view};
  }
  function build(page,step,mount){
    const spec=shots[page+':'+step];if(!spec)return null;
    let root,view;
    if(spec.kind==='browser'){({frame:root,view}=browser(spec.src,spec.label))}
    else if(spec.kind==='phone'){({frame:root,view}=phone(spec.src,spec.label))}
    else if(spec.kind==='photo'){
      root=el('figure','shot frame-photo');root.style.margin='0';view=el('div','view');
      view.append(image(spec.src,spec.label));if(spec.tag)view.append(el('span','tag',spec.tag));root.append(view);
    }else if(spec.kind==='combo'){
      root=el('div','combo');const b=browser(spec.src,spec.label),p=phone(spec.phone,spec.label);root.append(b.frame,p.frame);view=b.view;
    }else if(spec.kind==='duo'){
      root=el('div','duo');const a=phone(spec.src,spec.label),b=phone(spec.phone,spec.label);root.append(a.frame,b.frame);view=a.view;
    }
    root.setAttribute('role','img');root.setAttribute('aria-label',spec.label);
    mount.append(root);
    return {root,mark:mark(view,spec.mark)};
  }
  return {shots,build};
})();
