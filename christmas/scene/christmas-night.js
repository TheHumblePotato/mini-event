export const christmasSky=`<g class="christmas-sleigh" aria-hidden="true" pointer-events="none">
  <g transform="translate(0 52)" fill="#293b42" stroke="#293b42" stroke-linecap="round" stroke-linejoin="round" stroke-width=".7">
    <path fill="none" d="M9 1q7 2 13-1m5 1 10-2m6 0 9-2"/>
    <path d="M-12 1q3 4 11 4h8l3-5-1-1-3 2h-6l-1-3h-8z"/>
    <path fill="none" d="M-13 6q7 2 18 1 4-.3 6-2M-8 4l-1 2m13-2 1 3"/>
    <path d="M-7-2v-2q1-2 4-1l2 3zM-5-5q0-3 3-3l1 2-4 1z"/>
    <path fill="#c78c61" stroke="none" d="M-7-4l3 .25-.7 1.8-2.5-.2z"/>
    <g class="sleigh-team">
      ${[20,35,50].map((x,i)=>`<g transform="translate(${x} ${1-i})"><path d="M-4 0q2-2 6-1l2-3 2 .4V-2L4-1l-1 2-6 1z"/><path fill="none" d="M-2 1l-2 2-2 0m8-2 2 2 2-.5M4-4l-.5-2m1.6 2L6-6"/></g>`).join('')}
    </g>
    <circle cx="56" cy="-4.6" r=".65" fill="#e4a375" stroke="none"/>
  </g></g>`;
export const christmasLanterns=`<g class="christmas-lanterns" aria-hidden="true" pointer-events="none">
  ${[[113,254],[126,243],[277,243],[290,254]].map(([x,y],i)=>`<g transform="translate(${x} ${y})" style="--flicker:-${i*.8}s">
    <ellipse cx=".8" cy="1" rx="10" ry="2.6" fill="#d9a766" opacity=".23"/>
    <path d="M-2.7-.5V-7h5.4v6.5z" fill="#eab977" stroke="#735c43" stroke-width=".75"/>
    <path d="M-3.3-7 0-10l3.3 3zM-3 .3h6v1h-6z" fill="#705942"/>
    <path class="christmas-flame" d="M0-5q-2 3 0 3t0-3z" fill="#fff5c3"/>
  </g>`).join('')}</g>`;
