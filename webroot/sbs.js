/* SBS 3D presentation, isolated from the existing Normal/Dual/Triple renderer.
   The original center panel supplies the projection; each eye has a separate,
   hard-clipped viewport. No stereo depth is generated here. */
(function(){
'use strict';
const W=1600,H=900;
// A homography from the unit rectangle to a clockwise projected quadrilateral.
function quadMatrix(q){
  if(q.length!==4||q.some(p=>!p.every(Number.isFinite)||p.some(v=>Math.abs(v)>1e6)))return null;
  for(let i=0;i<4;i++){
    const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4];
    if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<=0.001)return null;
  }
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q;
  const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3;
  const dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;
  let g=0,h=0;
  if(Math.abs(dx3)+Math.abs(dy3)>1e-7){
    const det=dx1*dy2-dx2*dy1;if(Math.abs(det)<1e-8)return null;
    g=(dx3*dy2-dx2*dy3)/det;h=(dx1*dy3-dx3*dy1)/det;
  }
  // Do not render a plane whose perspective denominator crosses the eye plane.
  if(Math.min(1,1+g,1+h,1+g+h)<.015)return null;
  const a=x1-x0+g*x1,b=x3-x0+h*x3,c=x0;
  const d=y1-y0+g*y1,e=y3-y0+h*y3,f=y0;
  return [a/W,d/W,0,g/W,b/H,e/H,0,h/H,0,0,1,0,c,f,0,1];
}
// Input format is independent of the display projection. A Full SBS movie
// captured inside a 16:9 player needs its top/bottom letterbox removed, not
// the horizontal expansion appropriate for Half SBS.
function sourceGeometry(w,h,format){
  const half=format==='half'||(format==='auto'&&w/h<2.7);
  const cropHeight=format==='full'&&w/h<32/9?Math.min(h,Math.round(w*9/32)):h;
  return {half,cropHeight,top:Math.floor((h-cropHeight)/2)};
}
function create(){
  const layer=document.createElement('div');layer.id='sbsLayer';layer.hidden=true;layer.setAttribute('aria-hidden','true');
  const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;video.className='sbsInput';layer.append(video);
  const eyes=[0,1].map(i=>{
    const viewport=document.createElement('div');viewport.className='sbsEye';viewport.dataset.eye=String(i);
    const plane=document.createElement('div');plane.className='sbsPlane';plane.style.width=W+'px';plane.style.height=H+'px';plane.style.visibility='hidden';
    const canvas=document.createElement('canvas');plane.append(canvas);viewport.append(plane);layer.append(viewport);
    return {viewport,plane,canvas,ctx:canvas.getContext('2d',{alpha:false})};
  });
  document.body.append(layer);
  let running=false,source=null,probe=null,probeTarget=null,points=[],raf=0,lastTime=-1,scaleX=null,scaleY=null,calibrationPending=0,zoom=1,format='full',outputWidth=0,outputHeight=0,status='Choose an SBS source.',lastProbeStyle='',lastWidth=0,lastHeight=0;
  let report=()=>{}, neutralX=0,neutralY=0;
  function hidePlanes(){for(const eye of eyes)eye.plane.style.visibility='hidden';}
  function removeProbe(){probe?.remove();probe=null;probeTarget=null;points=[];lastProbeStyle='';}
  function attachProbe(target){
    if(!target?.parentNode)return false;
    if(probeTarget===target&&probe?.parentNode===target.parentNode)return true;
    removeProbe();probeTarget=target;probe=document.createElement('div');probe.setAttribute('aria-hidden','true');
    for(const [x,y] of [[0,0],[100,0],[100,100],[0,100]]){
      const p=document.createElement('span');p.style.cssText=`position:absolute;left:${x}%;top:${y}%;width:0;height:0;margin:0;padding:0;border:0;display:block;pointer-events:none`;probe.append(p);points.push(p);
    }
    target.parentNode.append(probe);return true;
  }
  function getQuad(){
    const screen=document.getElementById('mirrorScreen');
    const target=screen?.object3D?.element;
    if(!target||!attachProbe(target))return null;
    const cs=getComputedStyle(target),w=target.offsetWidth||parseFloat(cs.width),h=target.offsetHeight||parseFloat(cs.height);
    if(!w||!h)return null;
    // Copy the renderer's actual local CSS transform and layout into a nonpainted
    // sibling. Its four zero-size markers inherit the very same camera transform.
    const css=`position:${cs.position==='static'?'absolute':cs.position};left:${cs.left};top:${cs.top};right:${cs.right};bottom:${cs.bottom};width:${w}px;height:${h}px;box-sizing:border-box;margin:${cs.margin};transform:${cs.transform};translate:${cs.translate};rotate:${cs.rotate};scale:${cs.scale};transform-origin:${cs.transformOrigin};transform-style:preserve-3d;visibility:hidden;pointer-events:none;border:0;padding:0;overflow:visible;background:none;`;
    if(css!==lastProbeStyle){probe.style.cssText=css;lastProbeStyle=css;}
    return points.map(p=>{const r=p.getBoundingClientRect();return [r.left,r.top];});
  }
  function drawFrame(){
    if(!source||video.readyState<2||!video.videoWidth||!video.videoHeight)return false;
    const w=video.videoWidth,h=video.videoHeight;
    if(w!==lastWidth||h!==lastHeight){lastWidth=w;lastHeight=h;lastTime=-1;report(source,w,h);}
    if(video.currentTime===lastTime)return true;
    // Common full SBS is 32:9; common half SBS is 16:9. Each decoded half
    // remains isolated; half-SBS is expanded horizontally to restore aspect.
    const {half,cropHeight,top}=sourceGeometry(w,h,format);
    for(let i=0;i<2;i++){
      const e=eyes[i],x0=Math.round(w*i/2),x1=Math.round(w*(i+1)/2),sw=x1-x0,dw=half?sw*2:sw;
      if(sw<1||!e.ctx)return false;
      if(e.canvas.width!==sw||e.canvas.height!==cropHeight){e.canvas.width=sw;e.canvas.height=cropHeight;}
      // Crop at native resolution, then stretch only the isolated canvas for half SBS.
      const fit=Math.min(W/dw,H/cropHeight);
      e.canvas.style.width=dw*fit+'px';e.canvas.style.height=cropHeight*fit+'px';
      e.ctx.drawImage(video,x0,top,sw,cropHeight,0,0,sw,cropHeight);
    }
    lastTime=video.currentTime;return true;
  }
  function tick(){
    raf=0;if(!running)return;
    try{
      const ew=layer.clientWidth/2,eh=layer.clientHeight;
      // Full SBS output: each eye must have a 16:9 viewport. Do not present an
      // incorrectly scaled stereo image while still on the regular monitor.
      if(!ew||!eh||Math.abs(ew/eh-16/9)>.10){hidePlanes();status='Move viewer to full 3D glasses (3840 × 1080), then F11.';return;}
      if(!source){hidePlanes();status='Choose an SBS source.';return;}
      if(!drawFrame()){hidePlanes();status='Waiting for video frames…';return;}
      const q=getQuad();if(!q){hidePlanes();status='Waiting for center-screen geometry…';return;}
      if(outputWidth!==ew||outputHeight!==eh){outputWidth=ew;outputHeight=eh;scaleX=scaleY=null;calibrationPending=12;}
      if(calibrationPending>0||scaleX===null){
        const [a,b,c,d]=q;
        const cx=q.reduce((v,p)=>v+p[0],0)/4,cy=q.reduce((v,p)=>v+p[1],0)/4;
        const width=(b[0]-a[0]+c[0]-d[0])/2,height=(d[1]-a[1]+c[1]-b[1])/2;
        // Wait for a nearly front-facing plane after recentering. Correct the
        // horizontal and vertical focal scales independently, once, not every
        // frame: this retains natural foreshortening during head movement.
        const frontal=width>1&&height>1&&Math.abs(b[1]-a[1])+Math.abs(c[1]-d[1])<height*.16&&Math.abs(d[0]-a[0])+Math.abs(c[0]-b[0])<width*.16&&Math.abs(cx-ew)<ew*.2&&Math.abs(cy-eh/2)<eh*.2;
        if(frontal){
          const normalWidth=Number(document.getElementById('mirrorScreen')?.width)||1333.33;
          const wanted=ew*(normalWidth*.0535/200)/Math.tan(44.2*Math.PI/360)*zoom;
          const sx=wanted/width,sy=(wanted*9/16)/height;
          if(Number.isFinite(sx)&&Number.isFinite(sy)&&sx>.01&&sx<20&&sy>.01&&sy<20){scaleX=sx;scaleY=sy;neutralX=cx;neutralY=cy;calibrationPending=0;}
        }
        if(calibrationPending>0)calibrationPending--;
      }
      if(scaleX===null||scaleY===null){hidePlanes();status='Look straight ahead and recenter (Ctrl + Alt + C) to calibrate the stereo aspect ratio.';return;}
      // Both eyes have the same normalized projection, with square pixels in
      // the neutral 16:9 plane. No cross-eye sampling or independent scaling.
      const local=q.map(([x,y])=>[ew/2+(x-neutralX)*scaleX,eh/2+(y-neutralY)*scaleY]);
      const matrix=quadMatrix(local);
      if(!matrix){hidePlanes();status='Screen outside the forward viewing area.';return;}
      const transform='matrix3d('+matrix.join(',')+')';
      for(const e of eyes){e.plane.style.transform=transform;e.plane.style.visibility='visible';}
      status='SBS active · '+(sourceGeometry(lastWidth,lastHeight,format).half?'Half SBS':'Full SBS')+' · '+lastWidth+' × '+lastHeight;
    }catch(e){hidePlanes();status='SBS projection unavailable: '+e.message;}
    finally{if(running)raf=requestAnimationFrame(tick);}
  }
  function update(on,stream,nextZoom,onDimensions){
    zoom=nextZoom;report=onDimensions||report;
    if(on!==running){running=on;layer.hidden=!on;if(!on){cancelAnimationFrame(raf);raf=0;removeProbe();hidePlanes();calibrationPending=0;scaleX=scaleY=null;outputWidth=outputHeight=0;}else{calibrationPending=12;}}
    if(source!==stream){source=stream;video.srcObject=stream;lastTime=-1;lastWidth=lastHeight=0;hidePlanes();if(stream)video.play().catch(()=>{});}
    if(running&&!raf)raf=requestAnimationFrame(tick);
  }
  function recenter(){if(running){calibrationPending=12;scaleX=scaleY=null;}}
  function setFormat(next){if(!['auto','full','half'].includes(next))return;format=next;lastTime=-1;}
  return {update,recenter,setFormat,get format(){return format;},get status(){return status;}};
}
// Duplicate the existing live HUD and source dialog. Preserve the original
// nodes and listeners; right-eye controls forward actions to their originals.
function createHud(){
  const roots=['toolbar','hudShareChoice','restorePrompt'];
  const copies=[];let enabled=false;
  const cursors=[0,1].map(i=>{const c=document.createElement('div');c.className='sbsCursor';c.hidden=true;c.setAttribute('aria-hidden','true');c.innerHTML='<svg width="24" height="28" viewBox="0 0 24 28"><path d="M2 2 L2 23 L8 17 L12 26 L16 24 L12 15 L21 15 Z" fill="white" stroke="black" stroke-width="1.5" stroke-linejoin="round"/></svg>';document.body.append(c);return c;});
  function hideCursor(){for(const c of cursors)c.hidden=true;document.body.classList.remove('sbs-cursor-active');}
  function moveCursor(e){
    if(!enabled||document.body.classList.contains('sbs-hud-hidden')||document.getElementById('toolbar').hidden||!document.hasFocus()||e.pointerType==='touch'){hideCursor();return;}
    const ew=window.innerWidth/2;if(!ew||e.clientX<0||e.clientX>=2*ew||e.clientY<0||e.clientY>=window.innerHeight){hideCursor();return;}
    const x=e.clientX%ew;
    // Clip each pointer at its own viewport edge. Real input remains untouched.
    cursors.forEach((c,i)=>{c.style.left=(x+i*ew)+'px';c.style.top=e.clientY+'px';c.style.clipPath=`inset(0 ${Math.max(0,24-(ew-x))}px ${Math.max(0,28-(window.innerHeight-e.clientY))}px 0)`;c.hidden=false;});
    document.body.classList.add('sbs-cursor-active');
  }
  window.addEventListener('pointermove',moveCursor,true);
  document.addEventListener('pointerleave',hideCursor);
  window.addEventListener('blur',hideCursor);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hideCursor();});
  for(const id of roots){
    const original=document.getElementById(id),copy=original.cloneNode(true);
    const src=[original,...original.querySelectorAll('*')],dst=[copy,...copy.querySelectorAll('*')];
    for(let i=0;i<src.length;i++){
      const a=src[i],b=dst[i];if(a.id)b.id='sbsCopy-'+a.id;
      if(a.hasAttribute('aria-labelledby'))b.setAttribute('aria-labelledby',a.getAttribute('aria-labelledby').split(/\s+/).map(x=>'sbsCopy-'+x).join(' '));
      if(a.tagName==='BUTTON')b.addEventListener('click',e=>{e.stopPropagation();a.click();sync();});
      if(a.tagName==='SELECT')b.addEventListener('change',()=>{a.value=b.value;a.dispatchEvent(new Event('change',{bubbles:true}));sync();});
    }
    copy.classList.add('sbsHudCopy');document.body.append(copy);copies.push({src,dst});
  }
  function sync(){
    if(!enabled)return;
    if(document.getElementById('toolbar').hidden||document.body.classList.contains('sbs-hud-hidden'))hideCursor();
    for(const {src,dst} of copies)for(let i=0;i<src.length;i++){
      const a=src[i],b=dst[i];
      for(const name of ['hidden','disabled','title','aria-pressed','data-live','style']){
        const v=a.getAttribute(name);if(v===null)b.removeAttribute(name);else if(b.getAttribute(name)!==v)b.setAttribute(name,v);
      }
      const classes=a.className+(i===0?' sbsHudCopy':'');if(b.className!==classes)b.className=classes;
      if(!a.children.length&&b.textContent!==a.textContent)b.textContent=a.textContent;
      if(a.tagName==='SELECT'&&b.value!==a.value)b.value=a.value;
    }
  }
  const observer=new MutationObserver(sync);
  for(const {src} of copies)observer.observe(src[0],{attributes:true,childList:true,characterData:true,subtree:true});
  return {update(on){enabled=on&&Math.abs(window.innerWidth/window.innerHeight-32/9)<.20;document.body.classList.toggle('sbs-stereo-output',enabled);if(!enabled)hideCursor();sync();}};
}
window.RokidSBS={create,quadMatrix,sourceGeometry,createHud};
})();
