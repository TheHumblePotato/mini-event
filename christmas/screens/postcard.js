// The postcard takes its illustration from the visible branches. The letter
// reader and the tree link never enter the image.
function framedScene(live) {
  const art = live.cloneNode(true);
  art.setAttribute('viewBox', '-90 0 580 310');
  art.setAttribute('width', '1392');
  art.setAttribute('height', '744');
  // Standalone SVG images do not inherit the page's day/night palette or
  // animated poses. Freeze the styled artwork at the moment of capture.
  const selector = '[class], .curtain > path, .harbor-gulls > path, .mist-bank > g';
  const originals = live.querySelectorAll(selector);
  art.querySelectorAll(selector).forEach((copy, index) => {
    const node = originals[index];
    const style = getComputedStyle(node);
    for (const property of ['opacity','display']) copy.style.setProperty(property, style.getPropertyValue(property));
    if(node.getAttribute('filter'))copy.setAttribute('filter',node.getAttribute('filter'));
    if (node.matches('.sky, .moon, .powder, .ink-shadow')) {
      for (const property of ['fill','stroke','stroke-width']) copy.style.setProperty(property, style.getPropertyValue(property));
    }
    // Center the tree in the print regardless of pointer position. Keep the
    // boats, cable cars, aurora and hanging charms in their current poses.
    copy.style.removeProperty('translate');
    if (node.matches('.horizon, .village, .ground-plane, .near-ground, .crown')) return;
    if (style.transform !== 'none' || node.matches('.gondola')) {
      const parent = node.parentElement.getCTM?.(), current = node.getCTM();
      if (parent && current) {
        const m = parent.inverse().multiply(current);
        copy.setAttribute('transform', `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
      }
    }
  });
  return new Blob([new XMLSerializer().serializeToString(art)], {type:'image/svg+xml;charset=utf-8'});
}

function winterSprig(ctx){
  ctx.save();ctx.translate(1310,891);ctx.rotate(-.3);
  ctx.strokeStyle='#516e57';ctx.lineWidth=1.6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-64,22);ctx.bezierCurveTo(-18,7,18,-13,65,-33);ctx.stroke();
  for(let i=0;i<15;i++){
    const x=-48+i*7,y=11-i*3;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-7,y-14,x-18,y-22);
    ctx.moveTo(x+1,y);ctx.quadraticCurveTo(x+6,y+8,x+21,y+10);ctx.stroke();
    ctx.strokeStyle=i%3?'#668365':'#8b9c75';
  }
  ctx.fillStyle='#a65147';
  for(const [x,y] of [[-22,9],[-10,14],[-12,0]]){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#e8c9a1';
  for(const [x,y] of [[-23,7],[-11,12],[-13,-2]]){ctx.beginPath();ctx.arc(x,y,1.2,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}

async function postcardImage(live, tree) {
  const artUrl = URL.createObjectURL(framedScene(live));
  try {
    const image = new Image();
    image.src = artUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1500;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f0dd';
    ctx.fillRect(0,0,1500,1000);
    ctx.strokeStyle = '#a79576';
    ctx.strokeRect(28.5,28.5,1443,943);
    ctx.drawImage(image,54,48,1392,744);
    const air = document.querySelector('.winter-air');
    if (air && air.width && air.height) {
      const scale = Math.max(1392 / air.width, 744 / air.height);
      const w = 1392 / scale, h = 744 / scale;
      ctx.drawImage(air,(air.width-w)/2,(air.height-h)/2,w,h,54,48,1392,744);
    }
    ctx.fillStyle = '#795346';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Christmas 2026', 68, 850);
    ctx.fillStyle = '#24493e';
    ctx.font = '56px Georgia, serif';
    ctx.fillText(tree.name + '’s Tree', 65, 923, 1050);
    winterSprig(ctx);
    ctx.strokeStyle='#c4b493';ctx.lineWidth=.7;ctx.strokeRect(36.5,36.5,1427,927);
    return await new Promise((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(Error('Could not create the postcard.')), 'image/png'
    ));
  } finally {
    URL.revokeObjectURL(artUrl);
  }
}

export async function showPostcard(dialog, live, tree) {
  const sheet = dialog.querySelector('#sheet');
  sheet.innerHTML = '<section class="postcard"><h2>Winter postcard</h2><p role="status">Preparing your postcard…</p></section>';
  const panel = sheet.firstChild;
  dialog.setAttribute('aria-label', 'Winter postcard');
  dialog.showModal();
  try {
    const png = await postcardImage(live, tree);
    if (!dialog.open || !panel.isConnected) return;
    const url = URL.createObjectURL(png);
    dialog.addEventListener('close', () => URL.revokeObjectURL(url), {once:true});
    const preview = new Image();
    preview.src = url;
    preview.alt = 'Christmas 2026 · ' + tree.name + '’s Tree';
    const download = document.createElement('a');
    download.href = url;
    download.download = tree.name.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,'') + '-christmas-tree-' + tree.page + '.png';
    download.className = 'button primary';
    download.textContent = 'Save postcard (PNG)';
    panel.querySelector('p').replaceWith(preview, download);
  } catch {
    panel.querySelector('p').textContent = 'The image could not be prepared. Close the postcard and try again.';
  }
}
