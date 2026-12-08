/* Small reversible detail charts. Each drawing is a pure function of progress. */
window.SceneVisuals = function (page, step, mount) {
  const ns='http://www.w3.org/2000/svg';
  const on='#047857', onFill='#E7F3EE', off='#C9C4B8', offFill='#F3F0E9';
  if([4,9].includes(page)){
    const canvas=document.createElement('canvas');canvas.width=650;canvas.height=100;mount.append(canvas);
    const ctx=canvas.getContext('2d');
    return Deck.watch({progress:0},({progress})=>{
      ctx.clearRect(0,0,650,100);ctx.lineWidth=2.5;
      const total=page===4?8:10;
      for(let i=0;i<total;i++){
        // Light seats/shields from right to left so the strip reads in RTL order
        const k=total-1-i;
        const lit=page===9?k<Math.ceil([2,4,7,10][step]*progress):step===0?k<Math.ceil(8*progress):step===1?k===3&&progress>.3:k%2===0&&k<Math.ceil(8*progress);
        ctx.strokeStyle=lit?on:off;ctx.fillStyle=lit?onFill:offFill;
        const x=(page===4?44:10)+i*(page===4?72:62),y=24;
        if(page===4){ctx.fillRect(x,y,40,30);ctx.strokeRect(x,y,40,30);ctx.strokeRect(x+10,y+35,20,8)}
        else{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+30,y);ctx.lineTo(x+28,y+18);ctx.lineTo(x+15,y+31);ctx.lineTo(x+2,y+18);ctx.closePath();ctx.fill();ctx.stroke()}
      }
    });
  }
  if([7,11].includes(page)&&step===1){
    const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 570 100');mount.append(svg);
    const base=document.createElementNS(ns,'path');base.setAttribute('d','M5 92 H565');base.setAttribute('stroke',off);base.setAttribute('stroke-width','2');svg.append(base);
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',page===7?'M5 87 H65 V64 H127 V71 H195 V46 H257 V53 H319 V31 H381 V39 H443 V22 H534':'M5 85 C150 85 310 74 385 47 S486 24 545 8');
    path.setAttribute('pathLength','1');path.setAttribute('fill','none');path.setAttribute('stroke',on);path.setAttribute('stroke-width','4');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.style.strokeDasharray='1';svg.append(path);
    return Deck.watch({progress:0},s=>path.style.strokeDashoffset=1-s.progress);
  }
};
