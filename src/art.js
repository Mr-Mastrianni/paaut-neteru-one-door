function cosmicArt(core, host, state, pointer, update) {
  const {WIDTH:W, HEIGHT:H, SIZE, seats, reality, phase, slot, fits} = core;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed=29719;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const stars=Array.from({length:520},()=>({x:rand()*W,y:rand()*H,z:rand(),a:rand(),warm:rand()}));
  const noiseTable=Float32Array.from({length:1024},rand);
  const smooth=t=>t*t*(3-2*t);
  function noise(x,y) {
    const a=Math.floor(x), b=Math.floor(y), u=smooth(x-a), v=smooth(y-b);
    const h=(m,n)=>noiseTable[(m+n*37)&1023];
    return (1-v)*(h(a,b)*(1-u)+h(a+1,b)*u)+v*(h(a,b+1)*(1-u)+h(a+1,b+1)*u);
  }
  function cloud(x,y) {
    let a=0, f=.58;
    for(let i=0;i<5;i++) {a+=noise(x,y)*f; x=x*2.09+3.9; y=y*2.05+8.2; f*=.51;}
    return a;
  }
  const nebula=document.createElement('canvas');
  nebula.width=600; nebula.height=285;
  const ng=nebula.getContext('2d'), pixels=ng.createImageData(600,285);
  const hill=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
  for(let j=0;j<285;j++) for(let i=0;i<600;i++) {
    const x=i/600,y=j/285, wave=Math.sin(x*5.8)*.17+.37-x*.13;
    const detail=cloud(x*8.8+11,y*6.3+4);
    const vein=cloud(x*5.8+(detail-.5)*1.7,y*5.4+1);
    const band=hill(x,y,.62,wave,.81,.226)*Math.pow(vein,2.45);
    const red=band*hill(x,y,.31,.57,.66,.75)*2.2;
    const green=band*hill(x,y,.77,.26,.35,.65)*2.1;
    const amber=hill(x,y,.67,.41,.23,.42)*Math.max(0,detail-.49)**1.35;
    const dust=Math.max(0,1-noise(x*2.8+3.4,y*3.2+14)*1.35);
    const vignette=Math.max(.28,1-Math.abs(x-.54)*.67-Math.abs(y-.47)*.85);
    let a=(j*600+i)*4;
    pixels.data[a++]=3+(red*152+green*35+amber*200)*dust*vignette;
    pixels.data[a++]=4+(red*31+green*114+amber*120)*dust*vignette;
    pixels.data[a++]=7+(red*51+green*74+amber*63)*dust*vignette;
    pixels.data[a]=255;
  }
  ng.putImageData(pixels,0,0);
  const vignette=document.createElement('canvas');
  vignette.width=W;vignette.height=H;
  const vg=vignette.getContext('2d'), shade=vg.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'#03030652');shade.addColorStop(.37,'#03030600');shade.addColorStop(.85,'#03030655');shade.addColorStop(1,'#020205ee');
  vg.fillStyle=shade;vg.fillRect(0,0,W,H);
  const tree=[[0,26],[-69,94],[69,94],[0,63],[-69,137],[69,137],[0,167],[-69,210],[69,210],[0,244],[0,291]];
  const edges=[[0,1],[0,2],[0,3],[1,2],[1,4],[1,6],[2,5],[2,6],[3,4],[3,5],[3,6],[4,5],[4,6],[4,7],[5,6],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[7,10],[8,9],[8,10],[9,10]];
  function line(g,x,y,x1,y1,color,w=1) {
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke();
  }
  function ring(g,x,y,r,color,w=1) {
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();
  }
  function diamond(g,x,y,s,fill,stroke) {
    g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.closePath();
    if(fill) {g.fillStyle=fill;g.fill();}
    if(stroke) {g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
  }
  function glow(g,x,y,r,color) {
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function label(g,s,x,y,color='#cfb181',n=10,align='center') {
    g.font=n+'px monospace';g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y);
  }
  function ankh(g,x,y,s,color,width) {
    g.save();g.translate(x,y);
    g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-s*.75,-s*.40,-s*.52,-s*1.02,0,-s*.98);
    g.bezierCurveTo(s*.52,-s*1.02,s*.75,-s*.40,0,1);
    g.moveTo(-s*.65,s*.15);g.lineTo(s*.65,s*.15);g.moveTo(0,0);g.lineTo(0,s*1.19);
    g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke();g.restore();
  }
  function background(g,t,r) {
    g.fillStyle='#040407';g.fillRect(0,0,W,H);
    const par=reducedMotion?{x:0,y:0}:pointer;
    g.drawImage(nebula,-23+par.x*9,-14+par.y*5,W+46,H+28);
    for(const s of stars) {
      const x=(s.x+par.x*s.z*15+t*s.z*.14+W)%W, y=(s.y+par.y*s.z*8+H)%H;
      const a=(.18+s.a*.64)*(s.z>.9 ? .82+Math.sin(t*.8+s.x)*.18 : 1);
      g.fillStyle=s.warm>.74?'rgba(242,208,151,'+a+')':'rgba(213,228,233,'+a+')';
      const size=s.z>.965?1.8:s.z>.76?1.2:.67;
      g.fillRect(x,y,size,size);
      if(s.z>.987) {
        line(g,x-4,y+.5,x+5,y+.5,'#ffdda053',.65);
        line(g,x+.5,y-4,x+.5,y+5,'#ffdda053',.65);
      }
    }
    g.drawImage(vignette,0,0);
    g.save();g.translate(537+par.x*5,11+par.y*3);
    const order=[10,9,7,8,6,4,5,1,2,3,0];
    for(const [a,b] of edges) line(g,...tree[a],...tree[b],'#dfb27837',.8);
    tree.forEach(([x,y],i)=>{
      const current=order[core.levels.indexOf(r.level)]===i;
      ring(g,x,y,11,current?'#f1c879a0':'#d7ac664d',.8);
      ring(g,x,y,7,current?'#d9aa6060':'#d7ac6629',.65);
      if(current) {glow(g,x,y,23,'#edb86136');diamond(g,x,y,2.6,'#e7be72');}
      else diamond(g,x,y,1.5,'#d7ac6658');
    });
    g.restore();
    for(const size of [78,91,105,127]) {
      g.beginPath();g.ellipse(772,135,size*1.57,size,.42,0,Math.PI*2);
      g.strokeStyle='#cea86b1b';g.lineWidth=.8;g.stroke();
    }
    diamond(g,891,197,3,'#caa06883');diamond(g,684,58,2.3,'#dcb17773');
    line(g,24,444,976,444,'#d5a35c19',.8);
  }
  function rock(g,p,spectral=false) {
    const h=p.id==='ferry'?18:24;
    const body=g.createLinearGradient(0,p.y,0,p.y+h+12);
    body.addColorStop(0,spectral?'#215950':'#413022');body.addColorStop(.36,spectral?'#173435':'#1d1719');body.addColorStop(1,'#08080e');
    g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+p.w,p.y);g.lineTo(p.x+p.w-11,p.y+h);
    g.lineTo(p.x+p.w*.68,p.y+h+6);g.lineTo(p.x+p.w*.41,p.y+h+2);g.lineTo(p.x+12,p.y+h+5);g.closePath();
    g.fillStyle=body;g.fill();g.strokeStyle=spectral?'#4599838a':'#7f624e80';g.lineWidth=1;g.stroke();
    line(g,p.x,p.y,p.x+p.w,p.y,spectral?'#a7eac7':'#e6b575',2);
    line(g,p.x+6,p.y+7,p.x+p.w-6,p.y+7,spectral?'#579d8d90':'#e9b27151');
    for(let k=p.x+18;k<p.x+p.w-7;k+=17) diamond(g,k,p.y+13,k%3===0?2.4:1.6,null,spectral?'#75b69b80':'#b98d5a69');
    for(let k=p.x+10;k<p.x+p.w-6;k+=37) line(g,k,p.y+7,k-5,p.y+21,'#17101495');
  }
  function portal(g,r,t) {
    const d=r.level.door, x=d.x+d.w/2, floor=d.y+d.h;
    glow(g,x,floor-53,111,r.open?'#fff0a742':'#ed982333');
    const arch=(step, color, width, fill)=>{
      const l=d.x+step, end=d.x+d.w-step, top=d.y+step;
      g.beginPath();g.moveTo(l,floor);g.lineTo(l,top+42);g.quadraticCurveTo(l,top,x,top);
      g.quadraticCurveTo(end,top,end,top+42);g.lineTo(end,floor);
      if(fill) {g.fillStyle=fill;g.fill();}
      g.strokeStyle=color;g.lineWidth=width;g.stroke();
    };
    arch(0,'#e7b36d',1.6,r.open?'#d9923a73':'#181216e8');
    arch(7,'#966637',.9);arch(14,'#d6ab655a',.65);
    g.save();g.shadowColor='#f7b94a';g.shadowBlur=17;ankh(g,x,floor-53,20,'#f1c774',2.6);g.restore();
    for(let i=0;i<5;i++){
      const a=r.agents[i], inDoor=!!a.surface && fits(a,d), c=seats[i].color;
      diamond(g,slot(r,i),floor-11,4.5,inDoor?c:'#211610',c);
      if (r.level.dwell>1) line(g,slot(r,i),floor-52,slot(r,i),floor,'#b7905144',.7);
    }
    line(g,d.x-7,floor,d.x+d.w+7,floor,r.open?'#fff0bc':'#c99452',2);
    if (r.open) diamond(g,x,floor-110,6+Math.sin(t*2),'#ffe3a1');
    label(g,('DOOR '+r.inside+' / 5'),x,d.y-14,'#ffdfaa',11);
  }
  function fixtures(g,r,game,t) {
    const l=r.level, f=r.flags;
    if (l.bridge && !f.bridge) {
      g.save();g.setLineDash([5,8]);
      line(g,l.bridge.x,l.bridge.y,l.bridge.x+l.bridge.w,l.bridge.y,'#a882455e');g.restore();
      if(!l.pads) label(g,'RETURN RING BELOW',492,370,'#e9a587',9);
    }
    if(l.gate) {
      const {x,y}=l.gate;
      glow(g,x,y-3,42,'#fa69592e');ring(g,x,y-1,17,'#e478718e',1.5);ring(g,x,y-1,11,'#e478714b');diamond(g,x,y-1,4,'#e47871');
    }
    l.phases?.forEach((p,i)=>{
      const ph=phase(r,i);
      if(ph>=140) {
        g.save();g.setLineDash([3,5]);line(g,p.x,p.y,p.x+p.w,p.y,'#ae7d517f');g.restore();
      }
      let v=ph<140 ? 1-ph/175 : .25;
      g.globalAlpha=v; glow(g,p.x+p.w/2,p.y-8,21,'#f1ad5d46');diamond(g,p.x+p.w/2,p.y-12,4,'#fbc67d');g.globalAlpha=1;
    });
    if(l.ferry) {
      g.save();g.setLineDash([3,7]);line(g,316,341,685,341,'#89aa8d64');g.restore();
      diamond(g,r.ferry.x+r.ferry.w/2,344,5,'#79dfaa');
    }
    for(const [i,p] of (l.pads?.entries() || [])) {
      const a=p.seat==null?null:r.agents[p.seat];
      const held=a && a.surface && Math.abs(a.x-p.x)<=17 && Math.abs(a.y+40-p.y)<1;
      const live=held || (l.name==='SEBEK' && f.sequence>i) || (l.name==='HERUKHUTI' && i===1 && f.powered) || (l.name==='MAAT' && i===1 && f.latched);
      const c=a?seats[p.seat].color:'#f0bf76';
      glow(g,p.x,p.y-2,28,live?c+'55':c+'18');
      line(g,p.x-21,p.y-2,p.x+21,p.y-2,live?c:'#b9a081',3);
      let title=p.label.replace(' WATCH','');
      if (l.name==='SEBEK') title=(i+1)+' '+title;
      label(g,title,p.x,p.y-52,c,9);
      if(l.name==='SEKHER' && f.watch && !f.bridge) line(g,p.x-20,p.y+27,p.x-20+40*f.watch/60,p.y+27,c,2);
    }
    if(l.key && !f.key && reality(r)) {
      const p=l.key, y=p.y+Math.sin(t*5)*3;
      glow(g,p.x,y,38,'#f3c57062');ring(g,p.x,y-6,6,'#ffdea0',2);
      line(g,p.x,y,p.x,y+13,'#ffdea0',2);line(g,p.x,y+8,p.x+6,y+8,'#ffdea0',2);
      label(g,'KEY · '+p.x+', '+p.y,p.x,y-17,'#ffe3a0',11);
    }
    if(reality(r)) {
      g.strokeStyle='#9ae6ca30';g.lineWidth=.65;
      for(let x=50;x<W;x+=50) line(g,x,0,x,H,'#9ae6ca22',.6);
      for(let y=50;y<H;y+=50) line(g,0,y,W,y,'#9ae6ca22',.6);
      for(const p of game.platforms()) {
        g.strokeStyle='#a9efd1a9';g.strokeRect(p.x,p.y,p.w,15);
        label(g,p.x+', '+p.y,p.x+4,p.y+33,'#bef2dd',9,'left');
      }
    }
  }
  function person(g,a,t,all) {
    const s=seats[a.i], x=a.x-SIZE/2, y=a.y, color=s.color;
    const glowSize=34+(a.surface?2:4)*Math.sin(t*4+a.i);
    glow(g,a.x,y+SIZE*.49,glowSize,color+'57');
    const fill=g.createLinearGradient(x,y,x+SIZE,y+SIZE);
    fill.addColorStop(0,color+'d9');fill.addColorStop(.53,color+'84');fill.addColorStop(1,color+'36');
    g.beginPath();g.roundRect(x,y,SIZE,SIZE,9);g.fillStyle='#16151b';g.fill();g.fillStyle=fill;g.fill();
    g.strokeStyle=color;g.lineWidth=1.5;g.stroke();
    g.beginPath();g.roundRect(x+4,y+4,SIZE-8,SIZE-8,6);g.strokeStyle=color+'77';g.lineWidth=.7;g.stroke();
    if(a.i===0) ankh(g,a.x,y+18,9,'#fff4d5',1.6);
    else {
      ring(g,a.x,y+20,8,'#fff0e6b2',.9);
      if(a.i===1) line(g,a.x-5,y+20,a.x+5,y+20,'#fff5e1',1.5);
      else if(a.i===2) diamond(g,a.x,y+20,4,'#fff5e1');
      else if(a.i===3) line(g,a.x,y+15,a.x,y+25,'#fff5e1',1.6);
      else ring(g,a.x,y+20,3,'#fff5e1',1.5);
    }
    const group=all.filter(other=>Math.abs(a.x-other.x)<26 && Math.abs(a.y-other.y)<19);
    const row=group.findIndex(other=>other.i===a.i);
    const dy=y-12-row*11;
    g.fillStyle='#09090dd7';g.fillRect(a.x-33,dy-9,66,12);
    label(g,s.name,a.x,dy,color,9.4);
  }
  function render(g,t) {
    const game=state(), r=game.room, l=r.level;
    background(g,t,r);
    const platforms=game.platforms().filter(p=>!p.seatOnly);
    platforms.forEach(p=>rock(g,p,p.id==='bridge'||p.id==='ferry'||p.id==='stair'||p.id.startsWith('breath')));
    portal(g,r,t);
    fixtures(g,r,game,t);
    r.agents.forEach(a=>person(g,a,t,r.agents));
    label(g,'☥',25,460,'#d4a969',15,'left');
    label(g,r.realityUntil>r.frame?'REALITY CHECK · TRUE ROOM STATE':'RETURN IS PART OF THE ASCENT',47,460,'#b39d79',9,'left');
    label(g,l.mechanic.toUpperCase(),974,460,'#d1b78d',9,'right');
  }
  const frame=(ctx,now)=>{update(now);render(ctx,reducedMotion?0:now/1000);};
  function startP5(fallback) {
    new p5(p=>{
      p.setup=()=>{
        const canvas=p.createCanvas(W,H);
        canvas.elt.setAttribute('aria-hidden','true');
        p.pixelDensity(Math.min(devicePixelRatio,2));
        fallback?.remove();
      };
      p.draw=()=>frame(p.drawingContext,performance.now());
    },host);
  }
  if (typeof p5==='function') startP5();
  else {
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');host.append(canvas);
    const ctx=canvas.getContext('2d');
    function tick(now){
      if (!canvas.isConnected) return;
      frame(ctx,now);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    document.getElementById('p5-cdn')?.addEventListener('load',()=>{
      if (typeof p5==='function') startP5(canvas);
    },{once:true});
  }
}
