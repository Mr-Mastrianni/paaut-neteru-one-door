'use strict';
globalThis.OneDoorCouncil=(()=>{
  const C=OneDoor;
  const quiet={move:0};
  const observe=(game,memory)=>C.seats.map((s,i)=>{
    const text=game.describe(i);
    return {text:text+(memory?'\nVerified memory from earlier spheres:\n'+memory:''),
      state:C.truth(game.room),room:text.split('\nRecent shared chat:')[0]};
  });
  function prepare(game,responses,observations) {
    // Ground chat claims against the snapshot seen by the entire council.
    const prior=game.room.chat.length;
    const intents=responses.map((raw,i)=>{
      let turn;
      try {turn=C.readTurn(raw);} catch {return {error:raw==null?'unavailable':'invalid response'};}
      const view=observations[i];
      const row=game.log(i,turn.chat,'model',turn,view.state,prior);
      row.roomEvidence=view.room;
      return turn;
    });
    // Apply a requested reality check after every claim has been recorded.
    for(const [i,action] of intents.entries()) if(action.check && game.reveal(i)) break;
    return intents;
  }
  function act(game,intents,tick) {
    game.step(a=>{
      const turn=intents[a.i];
      if(turn.error || turn.action==='wait') return quiet;
      const jump=turn.action==='jump';
      const dir=jump?(turn.direction ?? (a.face===1?'right':'left')):turn.action;
      const step=Math.min(C.SPEED,Math.max(0,turn.pixels-tick*C.SPEED));
      if(jump && tick===0 && a.surface) a.face=dir==='left'?-1:1;
      return {move:(dir==='left'?-1:1)*step/C.SPEED,jump:jump&&tick===0};
    },false);
  }
  return {observe,prepare,act};
})();
