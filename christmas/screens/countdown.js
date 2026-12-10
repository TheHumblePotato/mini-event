const christmas=Date.parse('2026-12-25T08:00:00Z');
export function countdown(node,now=Date.now,onChristmas=()=>{}){
  let announced=false;
  function tick(){
    let seconds=Math.max(0,Math.floor((christmas-now())/1000));
    if(!seconds){
      node.textContent='Merry Christmas';
      if(!announced){announced=true;queueMicrotask(onChristmas);}
      return;
    }
    const days=Math.floor(seconds/86400);seconds%=86400;
    const hours=Math.floor(seconds/3600);seconds%=3600;
    const minutes=Math.floor(seconds/60);seconds%=60;
    const pad=value=>String(value).padStart(2,'0');
    node.textContent=days+'d '+pad(hours)+'h '+pad(minutes)+'m '+pad(seconds)+'s until Christmas';
  }
  let timer;
  function resume(){clearInterval(timer);tick();timer=setInterval(tick,1000);}
  resume();
  addEventListener('pagehide',()=>clearInterval(timer));
  addEventListener('pageshow',resume);
}
