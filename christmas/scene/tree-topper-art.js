export const newToppers={
 'Bethlehem star':`<path fill="#b28b4c" d="m0-19 3.2 13.4 10.8-5.1L8-2l13 2-13 2 6 8.3L3.2 5.6 0 16-3.2 5.6-14 10.3-8 2-21 0l13-2-6-8.7 10.8 5.1z"/><path fill="#f0d392" d="M0-18V0l3-5.4zm0 18L-13 9.4l9.8-4.2zm0 0 20-.1L8-1.5zm0 0v15l3-9.8z"/><path fill="#fff2c5" d="m0-14 .8 9.5L0-1l-.8-3.5zm-15 14 10-.7L-2 0l-3 .7z"/><circle r="3.3" fill="#9c7541"/><circle r="2.35" fill="#edc979"/><circle cx="-.7" cy="-.7" r=".7" fill="#fff2bc"/>`,
 'Blown glass finial':`<path fill="#a8c9c5" stroke="#688b89" stroke-width=".55" d="M0-22q1.7 12 3 15 7 5 5 11-1 4-6.5 5L2 12h-4l.5-3q-5.5-1-6.5-5-2-6 5-11 1.3-3 3-15z"/><path fill="#dfeadd" d="M-.4-17Q-1-6-4-3q-5 6 .8 10Q-8 1-1-6z"/><path fill="#6f9b9d" opacity=".55" d="M2-5q8 8-.5 13 5-6 .5-13z"/><path d="M-6 1q6 3 12 0m-12 1.5q6 3 12 0" fill="none" stroke="#eed6a3" stroke-width=".6"/><path d="M-1.5-6h3m-3.3 15h3.6m-3.8 1.5h4" stroke="#ba985f" stroke-width=".7"/><path d="M-4.5-.7q-1 2-.1 3" stroke="#fff7df" fill="none" stroke-width=".65" stroke-linecap="round"/>`,
 'Lace angel':`<path fill="#ddceb0" stroke="#ae9875" stroke-width=".45" d="M-2-2q-12-11-13-6-2 8 11 11l-4 9H8L4 3q13-3 11-11-1-5-13 6z"/><path d="m-12-6 8 6m-8-3 7 4m17-7-8 6m8-3-7 4M0 1l-3 9m4-8 3 8" fill="none" stroke="#f9efd4" stroke-width=".7"/><g fill="#997f5b"><circle cx="-10" cy="-4" r=".4"/><circle cx="-7" cy="-2" r=".4"/><circle cx="10" cy="-4" r=".4"/><circle cx="7" cy="-2" r=".4"/></g><path d="M-2 1h4l-2 3z" fill="#c7a56f"/><circle cy="-5" r="2.8" fill="#cba273"/><path d="M-2.7-5q-.6-4 2.7-3.4Q3-8.5 3-5L1-7l-2 1z" fill="#9c7952"/><path d="m-.9-4.5 .2 0m1.4 0h.2m-1.5 1.1q.5.5 1 0" stroke="#71583e" fill="none" stroke-width=".35"/><ellipse cy="-10" rx="3.5" ry=".85" stroke="#d2af6d" stroke-width=".7" fill="none"/>`
};
export function treeTip(species){
 if(species==='Fir'||species==='Monkey puzzle')return [200,species==='Fir'?49:48];
 if(species==='Paper birch')return [201,48];
 if(species==='European larch')return [200,48];
 if(species==='Stone pine')return [202,51];
 const specimenCounts={'Atlas cedar':8,'Giant sequoia':9,'Western hemlock':7};
 if(specimenCounts[species]){
  const row=specimenCounts[species]-1,angle=Math.sin(row*2)*(species==='Atlas cedar'?4:2)*Math.PI/180;
  return [200+36*Math.sin(angle),84-36*Math.cos(angle)];
 }
 const count=species==='Scots pine'?4:species==='Cypress'?9:species==='Blue cedar'?7:6;
 const row=count-1,angle=Math.sin(row*2.1)*2.2*Math.PI/180,scale=species==='Cypress'?.62:species==='Spruce'?.82:1;
 return [200+scale*(Math.sin(row*1.9)*2.4+48.96*Math.sin(angle)),97-48.96*Math.cos(angle)];
}
