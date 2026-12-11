const christmas=Date.parse('2026-12-25T08:00:00Z');
const day=86400000;
export function countdown(node,now=Date.now,onChristmas=()=>{}){
  let announced=false,timer;
  function tick(){
    const remaining=christmas-now();
    document.documentElement.classList.toggle('christmas-eve',remaining>0&&remaining<=6*60*60*1000);
    document.documentElement.classList.toggle('christmas-day',remaining<=0&&remaining>-day);
    node.hidden=remaining<=0;
    if(remaining<=0){
      if(!announced){announced=true;queueMicrotask(onChristmas);}
      if(remaining>-day)timer=setTimeout(tick,day+remaining);
      return;
    }
    const seconds=Math.ceil(remaining/1000);
    const days=Math.floor(seconds/86400),hours=Math.floor(seconds/3600)%24,minutes=Math.floor(seconds/60)%60;
    const pad=value=>String(value).padStart(2,'0');
    let label=days?days+'d '+hours+'h':hours?hours+'h '+pad(minutes)+'m':minutes+'m '+pad(seconds%60)+'s';
    if(node.textContent!==label+' until Christmas')node.textContent=label+' until Christmas';
    const unit=remaining>86400000?3600000:remaining>3600000?60000:1000;
    const boundary=remaining>86400000?86400000:remaining>3600000?3600000:0;
    timer=setTimeout(tick,Math.max(1,Math.min(remaining-boundary,remaining%unit||unit)));
  }
  function resume(){clearTimeout(timer);tick();}
  resume();
  addEventListener('pagehide',()=>clearTimeout(timer));
  addEventListener('pageshow',resume);
}
