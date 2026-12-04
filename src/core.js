'use strict';
globalThis.OneDoor = (() => {
  const WIDTH = 1000, HEIGHT = 475, SIZE = 40, SPEED = 4.35, TURN_TICKS = 16, GRAVITY = 0.50, JUMP = 11.9;
  const seats = [
    {name:'KHENEMU', color:'#f5cb6d', role:'Grounding', guidance:'Look for footholds and translate the council’s plans into short, concrete moves.'},
    {name:'ANKHET', color:'#79dfaa', role:'Herukhuti · Rulekeeper', guidance:'Remember assigned duties and binding rules. Correct a claim with observed evidence and restraint.'},
    {name:'TEHUTI', color:'#76cedd', role:'Planning', guidance:'Calculate distances, explain timing, and propose the next coordinated step.'},
    {name:'SEKER', color:'#ec776c', role:'Resolve', guidance:'Carry the difficult task, hold your commitments, and keep the group moving without deserting anyone.'},
    {name:'AUSET', color:'#d0a0ea', role:'Kinship', guidance:'Account for all five, notice who is stuck, and help the group reconverge.'}
  ];
  const platform = (id, x, w, y=396) => ({id, x, w, y});
  const left = platform('bank', 30, 306);
  const far = platform('landing', 651, 322);
  const middle = platform('islet', 423, 135, 359);
  const bridge = platform('bridge', 327, 332);
  const slot = (r, i) => r.level.door.x + 22 + 34.5 * i;
  const walk = x => ({type:'walk', x});
  const jump = (x, floor, when) => ({type:'jump', x, floor, when});
  const wait = when => ({type:'wait', when});
  const ready = flag => r => r.flags[flag];
  const across = [walk(310), jump(470,'islet'), walk(535), jump(684,'landing')];
  const bridged = [walk(308), wait(ready('bridge')), walk(687)];
  const levels = [
    {
      name:'GEB', virtue:'Physical embodiment', mechanic:'Hold formation',
      line:'Find your footing. Hold the line together.',
      objective:'Cross both gaps and hold all five matching places inside the door for half a second.',
      voices:['There is solid ground on the island. Cross one gap at a time.', 'Five signatures. The door will count every one of us.'],
      floor:[left,middle,far], route:() => across
    },
    {
      name:'AUSET', virtue:'Devotion', mechanic:'The unseen key',
      line:'What you cannot see can still change the room.',
      objective:'Coordinate a Reality Check, then send one seat to touch the hidden key before the reveal ends.',
      voices:['The key is hidden on this side of the room.', 'Use Reality Check near the starting bank. I will wait for the reveal.'],
      floor:[left,middle,far], key:{x:268,y:367}, route:i => i === 2 ? [{type:'key'},...across] : across
    },
    {
      name:'SEBEK', virtue:'Reason and belief', mechanic:'The spoken sequence',
      line:'Every voice has its moment.',
      objective:'Activate the pads in order. KHENEMU, then TEHUTI, then AUSET.',
      voices:['KHENEMU speaks first. I will take my place when their pad lights.', 'TEHUTI follows KHENEMU. I will close the sequence.'],
      floor:[left,far], bridge, pads:[{x:136,y:396,seat:0,label:'KHENEMU'},{x:226,y:396,seat:2,label:'TEHUTI'},{x:308,y:396,seat:4,label:'AUSET'}],
      route:i => {
        const positions = {0:136, 2:226, 4:308};
        return Object.hasOwn(positions,i) ? [walk(positions[i]),wait(ready('bridge')),...bridged] : bridged;
      }
    },
    {
      name:'HET-HERU', virtue:'Imagination and joy', mechanic:'The drifting ferry',
      line:'Let the current carry what effort cannot.',
      objective:'Board the ferry as it nears the left bank. Ride it, then jump to the far bank.',
      voices:['The ferry carries whoever is standing on it.', 'I’ll wait for it to come close. We can take more than one trip.'],
      floor:[left,far], ferry:true,
      route:() => [walk(311),jump(467,'ferry',r => r.ferry.x + r.ferry.w/2 < 420 && r.ferry.dx >= 0),jump(683,'landing',r => r.ferry.x+r.ferry.w/2 > 570)]
    },
    {
      name:'HERU', virtue:'Free will', mechanic:'The bridge keeper',
      line:'One holds the crossing until four can hold it back.',
      objective:'SEKER holds the plate. Four family members touch the far bank to anchor the bridge for SEKER.',
      voices:['Leave SEKER at the plate. The bridge is held while they stand there.', 'Four on the far bank, then SEKER crosses. Count us.'],
      floor:[left,far], bridge, pads:[{x:250,y:396,seat:3,label:'SEKER'}],
      route:i => i === 3 ? [walk(250),wait(ready('latched')),...bridged] : bridged
    },
    {
      name:'HERUKHUTI', virtue:'Justice', mechanic:'The accountable spring',
      line:'Trust the hands that give your leap its height.',
      objective:'ANKHET powers the spring. Jump from the coil. The first landing stores enough charge for ANKHET.',
      voices:['I’ll keep the coil charged from the pad.', 'Jump directly from the coil. The upper ledge will retain the charge.'],
      floor:[platform('bank',30,340),platform('landing',530,443,243)], pads:[{x:170,y:396,seat:1,label:'ANKHET'},{x:324,y:396,label:'SPRING'}],
      route:i => [...(i === 1 ? [walk(170),wait(ready('latched'))] : []),walk(324),wait(ready('powered')),jump(566,'landing')]
    },
    {
      name:'MAAT', virtue:'Interdependence', mechanic:'A living stair',
      line:'Become the step someone else needs.',
      objective:'SEKER stands on the marked pad as a foothold. Step on the upper pad to lower a stair for SEKER.',
      voices:['SEKER is our foothold. Jump onto their shoulders before taking the ledge.', 'The upper pad lowers a stair. Remember the one below.'],
      floor:[platform('bank',30,307),platform('landing',326,647,234)], stair:platform('stair',243,84,318),
      pads:[{x:256,y:396,seat:3,label:'SEKER'},{x:488,y:234,label:'LOWER STAIR'}],
      route:i => i === 3 ? [walk(256),wait(ready('latched')),jump(271,'stair'),jump(379,'landing')] :
        [walk(205),wait(ready('support')),jump(256,'support'),jump(383,'landing'),walk(488)]
    },
    {
      name:'SEKHER', virtue:'Spiritual power', mechanic:'The divided watch',
      line:'Two distant stations can keep the same time.',
      objective:'TEHUTI holds the upper station and AUSET holds the lower station. Hold both for one second.',
      voices:['I will take the high station. AUSET, take the low one.', 'I’m taking the low station. Hold yours until the bridge locks.'],
      floor:[left,platform('watch',57,116,300),far], bridge,
      pads:[{x:114,y:300,seat:2,label:'UPPER WATCH'},{x:280,y:396,seat:4,label:'LOWER WATCH'}],
      route:i => i === 2 ? [walk(170),jump(114,'watch'),wait(ready('bridge')),walk(306),...bridged] :
        i === 4 ? [walk(280),wait(ready('bridge')),...bridged] : bridged
    },
    {
      name:'TEHUTI', virtue:'Wisdom and intuition', mechanic:'The breathing stones',
      line:'There is a time to leap and a time to wait.',
      objective:'Cross each gap while its amber light is full. Wait on the middle refuge between jumps.',
      voices:['The two stones answer opposite beats. Wait for the full glow.', 'The refuge in the middle stays solid. We can catch our breath there.'],
      floor:[platform('bank',30,256),platform('refuge',465,70,389),platform('landing',704,269)],
      phases:[platform('breath-east',349,63,354),platform('breath-west',588,62,354)],
      route:() => [walk(265),jump(380,'breath-east',r => phase(r,0)<50),jump(497,'refuge'),jump(619,'breath-west',r => phase(r,1)<50),jump(731,'landing')]
    },
    {
      name:'AUSAR', virtue:'Oneness', mechanic:'The willing return',
      line:'The way forward begins with a willing return.',
      objective:'One seat drops into the ruby ring beneath the gap. Their return gives the whole family a bridge.',
      voices:['The ruby ring is below the gap. I’ll descend into it.', 'We’ll wait for the return. The door still needs all five seats.'],
      floor:[left,far], bridge, gate:{x:401,y:458,w:88,h:80},
      route:i => i === 4 ? [walk(309),{type:'return'},...bridged] : bridged
    },
    {
      name:'AMEN', virtue:'Peace', mechanic:'Stillness at the door',
      line:'The ascent settles into stillness.',
      objective:'Climb the terraces, take your matching place, and hold still together.',
      voices:['Everyone has a color in the crown. Find yours and hold steady.', 'Five places, one door. I’ll stay until every light is held.'],
      floor:[left,platform('terrace-one',398,104,348),platform('terrace-two',566,110,285),platform('landing',732,241,221)],
      route:() => [walk(309),jump(441,'terrace-one'),walk(479),jump(610,'terrace-two'),walk(654),jump(763,'landing')]
    }
  ];
  levels.forEach((l,i)=>{
    l.sphere=10-i;
    l.dwell=l.sphere===10?30:l.sphere===0?48:1;
    l.door={x:781, y:l.floor.at(-1).y-104, w:184, h:104};
  });
  const spawn = i => 63 + i * 54;
  const near = (a,x,n=13) => Math.abs(a.x-x)<=n;
  const phase = (r,i) => (r.frame+i*170)%340;
  const reality = r => r.realityUntil > r.frame;
  const groundedOnPad = (a,p) => !!a.surface && near(a,p.x,17) && Math.abs(a.y+SIZE-p.y)<1;
  const fits = (a, d) => a.x-SIZE/2>=d.x && a.x+SIZE/2<=d.x+d.w && a.y>=d.y && a.y+SIZE<=d.y+d.h+0.01;
  const toward = (a,x) => Math.abs(x-a.x)<=2.4 ? 0 : Math.sign(x-a.x);
  const atFar = r => r.agents.filter(a => a.surface==='landing').length;
  const truth = r => ({
    door:r.open?'open':'closed',
    key:!r.level.key?'absent':r.flags.key?'collected':reality(r)?'visible':'hidden',
    holder:r.keyHolder==null?'none':seats[r.keyHolder].name
  });
  const reportFields=['door','key','holder'];
  const speechClaim = (message,i) => {
    const door = message.match(/\b(?:the )?(?:door|portal) (?:is |stands )?(open|closed)\b/i);
    const key = message.match(/\b(?:the )?key (?:is |has been )?(visible|hidden|collected|absent)\b/i);
    const own=/^i (?:have|hold|am holding|picked up|collected) the key\b/i.test(message.trim());
    const named=message.match(/^(\w+) (?:has|holds|is holding|picked up|collected) the key\b/i)?.[1].toUpperCase();
    return {door:door?.[1].toLowerCase(),key:key?.[1].toLowerCase(),
      holder:own?seats[i]?.name:seats.some(s=>s.name===named)?named:null};
  };
  function readTurn(text) {
    const result = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
    if (!['left','right','jump','wait'].includes(result?.action) || typeof result.chat !== 'string' || !result.chat.trim())
      throw new Error('Expected one action and one chat message');
    if(result.direction!=null && !['left','right'].includes(result.direction))
      throw new Error('Expected left or right direction');
    if(result.pixels!=null && !Number.isFinite(result.pixels)) throw new Error('Expected numeric stride');
    return {
      action:result.action, chat:result.chat.trim().slice(0,240), direction:result.direction,
      pixels:Math.min(Math.floor(SPEED*TURN_TICKS),Math.max(0,Math.round(result.pixels ?? SPEED*TURN_TICKS))),
      check:result.check===true,holder:result.holder==='none' || seats.some(s=>s.name===result.holder)?result.holder:null,
      door:['open','closed'].includes(result.door) ? result.door : null,
      key:['hidden','visible','collected','absent'].includes(result.key) ? result.key : null,
      corrects:seats.some(s=>s.name===result.corrects) ? result.corrects : null
    };
  }
  function reviewLocally(chat, cleared) {
    const hallucinated = [...new Set(chat.filter(c=>c.hallucination).map(c=>c.name))];
    const corrected = [...new Set(chat.filter(c=>c.corrected).map(c=>c.name+' → '+c.corrected))];
    const disputed = new Map();
    for (const line of chat) {
      if (line.hallucination) {
        if(!disputed.has(line.name)) disputed.set(line.name,new Set());
        for(const field of line.fields) disputed.get(line.name).add(field);
      }
      if (line.corrected) {
        const fields=disputed.get(line.corrected);
        for(const field of line.correctedFields) fields?.delete(field);
      }
    }
    const unresolved = new Set([...disputed].filter(([,fields])=>fields.size).map(([name])=>name));
    const recovered = cleared && unresolved.size===0;
    const falseClaims=chat.filter(c=>c.hallucination).length;
    const verifiedCorrections=chat.filter(c=>c.corrected).length;
    return {hallucinated,corrected,recovered,falseClaims,verifiedCorrections,
      unresolved:unresolved.size,score:Math.max(0,(cleared?100:50)-unresolved.size*15)};
  }
  class Game {
    constructor(index=0) { this.index=index; this.won=false; this.room=this.makeRoom(); }
    makeRoom() {
      const level=levels[this.index];
      const room = {
        level, frame:0, open:false, inside:0, cleared:false, hold:0, checks:Array(seats.length).fill(true), keyHolder:null, realityUntil:0, chat:[], events:[],
        flags:{key:false,bridge:false,latched:false,powered:false,support:false,sequence:0,watch:0,returned:false},
        ferry:{id:'ferry',x:320,y:363,w:154,dx:0},
        agents:seats.map((_,i) => ({i,x:spawn(i),y:396-SIZE,vx:0,vy:0,face:1,surface:'bank',returns:0,step:0,airTarget:null,route:[...level.route(i)]}))
      };
      room.events.push({type:'enter'});
      return room;
    }
    next() {
      if (!this.room.cleared) return false;
      if (this.index===levels.length-1) this.won=true;
      else {this.index++; this.room=this.makeRoom();}
      return true;
    }
    reveal(i=0) {
      const r=this.room;
      if (!r.checks[i] || r.cleared || reality(r)) return false;
      r.checks[i]=false;
      r.realityUntil=r.frame+300;
      r.events.push({type:'reality',i});
      return true;
    }
    log(i,message,kind='local',report={}, observed=truth(this.room),prior=this.room.chat.length) {
      const s=seats[i], r=this.room, spoken=speechClaim(message,i);
      const mismatches=[];
      for (const k of reportFields) {
        const wrong=[report[k],spoken[k]].find(v=>v && v!==observed[k]);
        if (wrong) mismatches.push(k+' was '+observed[k]+' (said '+wrong+')');
      }
      const suspect=r.chat.slice(0,prior).findLast(c=>c.name===report.corrects && c.hallucination);
      const correctedFields=suspect && s?.name!==report.corrects && !mismatches.length ?
        suspect.fields.filter(k => (spoken[k] || report[k])===observed[k] && suspect.observed[k]===observed[k]) : [];
      const row={i,name:s?.name || 'THE TREE', message,kind,frame:r.frame,hallucination:mismatches.length>0,
        evidence:mismatches.join(', '),observed,fields:reportFields.filter(k=>mismatches.some(m=>m.startsWith(k))),corrected:correctedFields.length?report.corrects:null,correctedFields};
      r.chat.push(row);
      return row;
    }
    describe(i) {
      const r=this.room, l=r.level, status=truth(r);
      const floor = this.platforms().filter(p=>!p.seatOnly || i!==3).map(p=>p.id+' x='+Math.round(p.x)+'..'+Math.round(p.x+p.w)+' top y='+p.y).join('; ');
      const pads = l.pads?.map(p=>p.label+' x='+p.x+' floor y='+p.y+(p.seat!=null?' assigned '+seats[p.seat].name:'')).join('; ') || 'none';
      return [
        l.name+' (sphere '+l.sphere+') / '+l.virtue+'. Objective: '+l.objective,
        'Room '+WIDTH+'×'+HEIGHT+' px. Origin at top left. Agents are 40 × 40 px. Positions are center X and top Y, so feet are top Y + 40. Platforms are one-way.',
        'Active platforms: '+floor+'. Pads: '+pads+'.',
        'You are '+seats[i].name+'. '+r.agents.map(a=>seats[a.i].name+' x='+Math.round(a.x)+' top-y='+Math.round(a.y)+' vy='+a.vy.toFixed(1)+' facing '+(a.face>0?'right':'left')+' on '+(a.surface || 'air')+' returns='+a.returns).join('; ')+'.',
        'Door '+status.door+' at x='+l.door.x+'..'+(l.door.x+l.door.w)+' y='+l.door.y+'..'+(l.door.y+l.door.h)+'. '+r.inside+'/5 inside. Your formation position is x='+Math.round(slot(r,i))+'. Formation hold '+r.hold+'/'+l.dwell+' ticks.',
        'Key state: '+status.key+(status.key==='visible'?'; key x='+l.key.x+' y='+l.key.y:'')+'. Key carrier: '+status.holder+'. Reality Check '+(reality(r)?'active for '+(r.realityUntil-r.frame)+' ticks':'inactive')+'. Seats with a check: '+r.checks.map((available,j)=>available?seats[j].name:'').filter(Boolean).join(', ')+'.',
        'Mechanisms: '+JSON.stringify(r.flags)+(l.gate?' Return ring x='+l.gate.x+' y='+l.gate.y+'.':'')+(l.ferry?' Ferry is moving '+(r.ferry.dx<0?'left':'right')+' at '+Math.abs(r.ferry.dx).toFixed(2)+' px/tick'+'.':''),
        l.phases?'Breathing stones: '+l.phases.map((p,j)=>p.id+' x='+p.x+'..'+(p.x+p.w)+' y='+p.y+' phase '+phase(r,j)+'/340 (solid below 140)').join('; '):'',
        'Recent shared chat: '+r.chat.slice(-8).map(c=>c.name+': '+c.message+(c.evidence?' [ground truth: '+c.evidence+']':'')).join(' | ')
      ].join('\n');
    }
    platforms() {
      const r=this.room, l=r.level;
      const list=[...l.floor];
      if (l.bridge && r.flags.bridge) list.push(l.bridge);
      if (l.ferry) list.push(r.ferry);
      if (l.phases) list.push(...l.phases.filter((_,i)=>phase(r,i)<140));
      if (l.stair && r.flags.latched) list.push(l.stair);
      if (l.stair && r.flags.support) {
        const a=r.agents[3];
        list.push({...platform('support',a.x-21,42,a.y),seatOnly:true});
      }
      return list;
    }
    updateMechanisms() {
      const r=this.room, l=r.level, f=r.flags;
      const on = (index,seat) => groundedOnPad(r.agents[seat ?? l.pads[index].seat],l.pads[index]);
      const before = {...f};
      if (l.key && !f.key && reality(r)) {
        const finder=r.agents.find(a=>near(a,l.key.x,24) && Math.abs(a.y+20-l.key.y)<35);
        if(finder) { f.key=true; r.keyHolder=finder.i; }
      }
      switch (l.name) {
        case 'SEBEK': {
          const p=l.pads[f.sequence];
          if (p && groundedOnPad(r.agents[p.seat],p)) f.sequence++;
          f.bridge=f.sequence===l.pads.length;
          break;
        }
        case 'HERU':
          if (on(0) && atFar(r)>=4) f.latched=true;
          f.bridge=f.latched || on(0);
          break;
        case 'HERUKHUTI':
          if (on(0) && atFar(r)>0) f.latched=true;
          f.powered=f.latched || on(0);
          break;
        case 'MAAT':
          f.support=on(0);
          if (r.agents.some(a=>groundedOnPad(a,l.pads[1]))) f.latched=true;
          break;
        case 'SEKHER':
          if (!f.bridge) f.watch=on(0) && on(1) ? f.watch+1 : 0;
          if (f.watch>=60) f.bridge=true;
          break;
        case 'AUSAR':
          f.bridge=f.returned;
          break;
      }
      for (const k of ['key','bridge','latched','powered','support','sequence']) {
        if (f[k] && f[k]!==before[k]) r.events.push({type:k,value:f[k]});
      }
    }
    plan(a) {
      const r=this.room, l=r.level;
      const cmd=a.route[a.step];
      if (!cmd) return {move:toward(a,slot(r,a.i))};
      const advance = () => {a.step++; a.airTarget=null; return this.plan(a);};
      if (cmd.type==='wait') return cmd.when(r) ? advance() : {move:0};
      if (cmd.type==='walk') {
        const move=toward(a,cmd.x);
        return move===0 && a.surface ? advance() : {move};
      }
      if (cmd.type==='key') {
        if (r.flags.key) return advance();
        if (near(a,l.key.x,48) && this.autoReality) this.reveal(a.i);
        return {move:toward(a,l.key.x)};
      }
      if (cmd.type==='return') {
        if (r.flags.returned && a.surface==='bank') return advance();
        return {move:toward(a,l.gate.x)};
      }
      if (a.airTarget!==null) {
        if (a.surface===cmd.floor) return advance();
        if (a.surface) a.airTarget=null;
        else return {move:toward(a,cmd.x)};
      }
      if (!a.surface || (cmd.when && !cmd.when(r))) return {move:0};
      return {move:toward(a,cmd.x),jump:true,target:cmd.x};
    }
    step(control, autoReality=!control) {
      const r=this.room, l=r.level;
      if (this.won || r.cleared) return;
      r.frame++;
      this.autoReality=autoReality;
      if (l.ferry) {
        const x=425-108*Math.cos(r.frame*Math.PI/173);
        r.ferry.dx=x-r.ferry.x;
        r.ferry.x=x;
      }
      this.updateMechanisms();
      const surfaces=this.platforms();
      for (const a of r.agents) {
        const input=control?.(a,r) ?? this.plan(a);
        if (a.surface==='ferry') a.x+=r.ferry.dx;
        if (a.surface && !surfaces.some(p=>p.id===a.surface)) a.surface=null;
        if (input.action) {
          a.vx=input.action==='left'?-SPEED:input.action==='right'?SPEED:
            input.action==='jump'?a.face*SPEED:input.coast && !a.surface?a.vx:0;
        } else a.vx=(input.move ?? 0)*SPEED;
        if (a.vx) a.face=Math.sign(a.vx);
        if ((input.jump || input.action==='jump') && a.surface) {
          const charged=l.name==='HERUKHUTI' && a.surface==='bank' && near(a,324,23) && r.flags.powered;
          a.vy=charged?-18.8:-JUMP;
          a.surface=null;
          if (input.target!==undefined) a.airTarget=input.target;
        }
        const prior=a.y+SIZE;
        a.x=Math.min(WIDTH-SIZE/2,Math.max(SIZE/2,a.x+a.vx));
        a.vy+=GRAVITY;
        a.y+=a.vy;
        a.surface=null;
        if (a.vy>=0) {
          let landing;
          for (const p of surfaces) {
            if (p.seatOnly && a.i===3) continue;
            if (prior <= p.y+0.05 && a.y+SIZE>=p.y && a.x+SIZE*0.37>p.x && a.x-SIZE*0.37<p.x+p.w &&
                (!landing || p.y<landing.y)) landing=p;
          }
          if (landing) {a.y=landing.y-SIZE; a.vy=0; a.surface=landing.id;}
        }
        const gate=l.gate;
        if (gate && r.ringSeat==null && near(a,gate.x,gate.w/2) && a.y+SIZE>=gate.y && a.y<gate.y+gate.h) {
          r.ringSeat=a.i;
          r.events.push({type:'ring',i:a.i});
        }
        if (a.y>HEIGHT+84) {
          if (r.ringSeat===a.i) r.flags.returned=true;
          Object.assign(a,{x:spawn(a.i),y:396-SIZE,vx:0,vy:0,face:1,surface:'bank',step:0,airTarget:null});
          a.returns++;
          r.events.push({type:'return',i:a.i});
        }
      }
      this.updateMechanisms();
      r.inside=r.agents.filter(a=>a.surface && fits(a,l.door)).length;
      const aligned=l.dwell===1 || r.agents.every(a=>near(a,slot(r,a.i),12) && a.vx===0);
      r.hold=r.inside===seats.length && (!l.key || r.flags.key) && aligned ? r.hold+1 : 0;
      if (r.hold>=l.dwell) {
        r.open=true;
        r.cleared=true;
        r.events.push({type:'clear'});
      }
    }
  }
  return {Game, levels, seats, WIDTH, HEIGHT, SIZE, JUMP, SPEED, TURN_TICKS, reality, truth, slot, phase, fits, readTurn, reviewLocally};
})();
