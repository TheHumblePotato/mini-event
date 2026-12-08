// These details sit in the middle distance, before the foreground snowbank.
const incidents={
 Courtyard:'<g transform="translate(337 200)"><path fill="#6d7860" d="M-5-12h10v10H-5z"/><path fill="none" stroke="#a9b092" d="m-4-10 8 6m-8 0 8-6"/><path fill="#e7dbc2" d="M-6-13H6v2H-6z"/><path stroke="#96704f" d="M0-2V4"/><path fill="#aa514a" d="m-2-5-3 3 3-.2L0 0l2-3 3 1-3-3z"/></g>',
 Woodland:'<g transform="translate(315 218)"><path fill="#6e5b47" d="m-10 0 2-7 13-1 7 7z"/><path fill="#e4e4cc" d="m-8-7 10-3 5 2-1 2-8-.2z"/><path stroke="#9f8b66" d="m-5-3 10-1m-9 3h6"/><path fill="#9a7250" d="m-2-8 1-4 3-1 2 3-2 2z"/></g>',
 'Frozen lake':'<g transform="translate(320 208)"><path fill="#8d6a49" d="M-5-1h10l-1 5h-8z"/><path fill="none" stroke="#766348" d="M-4-1q0-6 4-6t4 6m-2-1 7-13"/><path fill="#ddd9c2" d="m9-17 5 1-1 3-5-1z"/></g><path d="m299 208 6 .4m-4 2 4 .3" stroke="#e5efdf"/>',
 'Alpine dusk':'<g transform="translate(331 183)"><path stroke="#625b55" d="M0 7v-20"/><path fill="#b18f62" d="m-7-12 13-1 5 3-5 3-13 1z"/><path stroke="#e6d4ac" d="m-4-10 8-.3"/></g>',
 'Northern lights':'<g transform="translate(82 211)"><path fill="#80928f" d="M-10 1q4-14 12-11L12 1z"/><path fill="#c4d3c7" d="m-9 0 11-10 5 8-6-2z"/><path fill="#a27f58" d="m0-6-2 7h5z"/></g>',
 'Harbor lights':'<g transform="translate(31 196)"><path fill="#856b50" d="M-8-1H9v2H-8z"/><path stroke="#756049" d="M-6 1v8m12-8v8"/><path fill="#b3784c" d="m-2-9 4-1 3 4-2 5h-5l-1-5z"/><path fill="#e1c699" d="m-2-6 7-.2"/><path fill="none" stroke="#cfbd91" d="M-7 1q-4 5-1 8t5-2"/></g>',
 'Solstice mill':'<g transform="translate(59 208)"><path fill="#a38e6a" d="M-10-1h20v-10h-20z"/><path fill="#dfd9be" d="M-11-12h22v2h-22z"/><path stroke="#766b51" d="m-7-9 5 6-5 3m14-9-5 6 5 3"/><path stroke="#8e8262" d="M-8 0v6m16-6v6"/></g>',
 'Snowbound railway':'<g transform="translate(306 188)"><path fill="#9c805c" d="M-8-10H8v9H-8z"/><path fill="#56675e" d="M-7-9H7v6H-7z"/><path stroke="#d5c8a0" d="M-5-7h9m-9 2h5"/><path stroke="#796a54" d="M-6-1v6m12-6v6"/></g>',
 'Glasshouse garden':'<g transform="translate(307 209)"><path fill="#9f7050" d="m-7-7 14 .2-2 7H-5z"/><path fill="#ca9a73" d="M-8-9H8v3H-8z"/><g fill="#718763"><path d="M0-9q-10-1-8-9 7 1 8 9zm0-1q0-10 7-12 2 8-7 12zm0 0q-4-9 0-13 5 5 0 13z"/></g></g>',
 'Skating pond':'<g transform="translate(62 206)"><path fill="#a16148" d="M-6-5H5v6H-6z"/><path stroke="#d6c29a" fill="none" d="M-5-5q0-6 4-6t4 6"/><path fill="#e0c499" d="m5-3 4 1-4 1z"/></g>',
 'Clocktower market':'<g transform="translate(300 202)"><path fill="#947651" d="M-7-2H8v-8H-7z"/><path stroke="#e0c79b" d="M-7-5H8m-10-4v6m6-6v6"/><g fill="#b05341"><circle cx="-4" cy="-10" r="2"/><circle cy="-10" r="2"/><circle cx="4" cy="-10" r="2"/></g></g>',
 'Tidepool cove':'<g fill="none" stroke="#d6d2ae" stroke-width=".6"><path d="m61 203 3-2 2 2-2 1zm5 1 2-2 3 2-3 1m237-7 4-2 2 2-4 1"/></g><path fill="#928669" d="m308 205 3-4 2 4 4 1-4 1-1 4-2-4-4-1z"/>',
 'Glacier grotto':'<g fill="#e2f0e3" opacity=".65"><path d="m78 173 1-5 2 4 4 1-4 1-1 4-1-4zM303 141l1-4 1 4 4 1-4 1-1 3-1-3-3-1z"/></g><path fill="none" stroke="#a2c5cb" stroke-width=".6" d="m63 151 7 11-2 10m250-57-9 15 2 8"/>',
 'Summit observatory':'<g transform="translate(300 207)"><path fill="#826f57" d="m-6 0 2-8h8l2 8z"/><path fill="#d8d4bb" d="m-5-9 5-3 5 3v2H-5z"/><path stroke="#657368" d="M0-12v-8"/><path fill="#c4936c" d="m0-19 9 2-3 2-6-1z"/></g>',
 'Heron marsh':'<g fill="none" stroke="#9ca88c" stroke-width=".65"><path d="m47 201 6-3 8 1m5 2 8-1m228-10 8-.4m8 2 5-.3"/></g><g fill="#7f8c76"><path d="m320 190 3-4 6 1 1 3-6 1z"/><path d="m329 187 3-1 2 1-2 1z"/></g>',
 'Bookbindery lane':'<g transform="translate(301 202)"><path fill="#8c7051" d="M-7-2H7v2H-7zm2 2h1v5h-1zm9 0h1v5H4z"/><path fill="#b79d75" d="M-6-6H5v3H-6z"/><path fill="#e4d9b9" d="M-5-5H4v1H-5z"/><path fill="#6f866f" d="m-4-9 9-1 1 3-10 1z"/></g>'
};

function chimneyBreath(x,y,delay){
 return '<g transform="translate('+x+' '+y+')"><g class="chimney-breath" style="--breath-delay:'+delay+'s"><path d="M0 0q-4-5 .3-9t-2-9" fill="none" stroke="#dbe0ce" stroke-width="1.6" opacity=".4" stroke-linecap="round"/><path d="M2 1q-2-5 1-8" fill="none" stroke="#e8e8d6" stroke-width=".8" opacity=".3"/></g></g>';
}
function ripples(x,y,delay){
 return '<g transform="translate('+x+' '+y+')"><g class="shore-ripple" style="--ripple-delay:'+delay+'s" fill="none" stroke="#d8e5d9" stroke-width=".65"><path d="m-12 0q10 2 24-.6m-19 3q9 1 16-.5"/><path opacity=".5" d="m-18 6q17 2 34-1"/></g></g>';
}
const atmosphere={
 Courtyard:chimneyBreath(53,162,-2.4)+chimneyBreath(418,158,-6),
 'Bookbindery lane':chimneyBreath(28,116,-1),
 'Harbor lights':ripples(105,193,-1.8)+ripples(307,192,-5.1)+'<g class="water-lights" fill="#f3cf8e" opacity=".36"><path d="m61 193 9 .3-2 1-7-.2zm-2 3 14 .5-3 1-11-.3zm2 3 10 .4-4 .8-6-.2z"/></g>',
 'Tidepool cove':ripples(95,200,-4.6)+ripples(304,190,-1.2),
 'Frozen lake':'<g class="ice-sheen" fill="#f1f2df" opacity=".28"><path d="m86 205 31-1-10 1.5-22 1zm202-7 26-1-9 1.3-17 1z"/></g>',
 'Heron marsh':ripples(107,195,-3)+ripples(294,181,-6),
 'Skating pond':'<path fill="none" stroke="#e8eee1" stroke-width=".6" opacity=".65" d="M106 196q18-6 24-3t-14 6m151-13q17-4 24-2t-9 5"/>',
 'Solstice mill':'<g fill="#8b8f6f" stroke="#bfc0a0" stroke-width=".6"><path d="m109 194-2-9m1 3-4-2m5 5 3-3m173 9 1-8m0 4 3-2"/></g>',
 'Glacier grotto':'<path fill="none" stroke="#c8e6df" opacity=".45" stroke-width=".65" d="m98 194 17-1 8 .5m164 7 21-1m-10 3 17-.5"/>'
};
export function sceneIncidents(setting){return '<g class="scene-incidents">'+(incidents[setting]??'')+(atmosphere[setting]??'')+'</g>';}

