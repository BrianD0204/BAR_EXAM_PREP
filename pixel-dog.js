/* Pixel Dog companion — purely decorative, optional and independent of study-progress data.
   Original pixel artwork stored alongside this file. No tracking, libraries or network calls. */
(() => {
  'use strict';
  const el = document.getElementById('pixelDog');
  const dogImg = document.getElementById('pixelDogSprite');
  const toggle = document.getElementById('dogToggle');
  const toggleText = document.getElementById('dogToggleText');
  if (!el || !dogImg || !toggle) return;
  const DOG_KEY = 'bar-study-studio-pixel-dog-visible-v1';
  const frames = ['pixel-dog-1.png','pixel-dog-2.png','pixel-dog-3.png','pixel-dog-4.png'];
  frames.forEach(file => { const img = new Image(); img.src = file; });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n,min,max) => Math.min(max, Math.max(min,n));
  let enabled = true;
  try { enabled = localStorage.getItem(DOG_KEY) !== 'false'; } catch (e) { /* private browsing */ }
  let size=54, height=41, position={x:16,y:16}, route=[], leg=0, pauseUntil=0;
  let frame=0, prev=0, strideElapsed=0, running=false, routeDirty=true;
  const speed = () => Math.min(58, Math.max(35,window.innerWidth / 20));

  function dimensions(){
    size = window.matchMedia('(max-width:760px)').matches ? 42 : 54;
    height=size*.76;
    return {w:Math.max(window.innerWidth,140),h:Math.max(window.innerHeight,160),pad:9};
  }
  function spot(x,y,type='edge'){
    const d=dimensions();
    return {x:clamp(x,d.pad,d.w-size-d.pad),y:clamp(y,d.pad,d.h-height-d.pad),type};
  }
  function visibleCards(){
    const d=dimensions(), results=[];
    const nodes=document.querySelectorAll('#content .intro-panel,#content .card,#content .stat-card,#content .question-card,#content .flashcard,#content .action-tile,#content .mee-reader');
    for(const node of nodes){
      const r=node.getBoundingClientRect();
      if(r.width<160||r.height<70||r.bottom<height+16||r.top>d.h-height-10||r.left>=d.w||r.right<=0)continue;
      // The dog travels along the TOP edge of cards, not through their text.
      const y=clamp(r.top-height+9,d.pad,d.h-height-d.pad);
      const left=clamp(r.left+8,d.pad,d.w-size-d.pad);
      const right=clamp(r.right-size-8,d.pad,d.w-size-d.pad);
      if(right-left>40 && y>16){ results.push([spot(left,y,'card'),spot(right,y,'card')]); }
      if(results.length>=2)break; // limits detours so the dog keeps wandering
    }
    return results;
  }
  function buildRoute(){
    const {w,h,pad}=dimensions();
    const right=w-size-pad, bottom=h-height-pad;
    const edge=[spot(right,bottom),spot(pad,bottom),spot(pad,pad),spot(right,pad),spot(right,bottom)];
    const cards=visibleCards();
    // Return to the page edge after each short stroll on a study card.
    const extra=[];
    for(const pair of cards){
      extra.push(pair[0],pair[1],spot(right,pair[1].y),spot(right,bottom));
    }
    route=[...edge,...extra];
    leg=0;routeDirty=false;
  }
  function draw(){el.style.transform=`translate3d(${position.x.toFixed(1)}px,${position.y.toFixed(1)}px,0)`;}
  function setVisibility(next){
    enabled=next;
    toggle.setAttribute('aria-pressed',String(next));
    toggle.setAttribute('aria-label',next?'Hide pixel dog companion':'Show pixel dog companion');
    toggle.title=next?'Hide pixel dog':'Show pixel dog';
    toggleText.textContent=next?'Dog: On':'Dog: Off';
    el.hidden=!next;
    try {localStorage.setItem(DOG_KEY,String(next));} catch (e) {}
    if(next){routeDirty=true;prev=0;start();}
  }
  toggle.addEventListener('click',()=>setVisibility(!enabled));
  function start(){if(!running && enabled){running=true;requestAnimationFrame(tick)}}
  function tick(now){
    if(!enabled){running=false;return;}
    if(document.hidden){running=false;prev=0;return;}
    const dt=prev?Math.min(60,now-prev)/1000:0;prev=now;
    const d=dimensions();
    position.x=clamp(position.x,d.pad,d.w-size-d.pad);
    position.y=clamp(position.y,d.pad,d.h-height-d.pad);
    if(reduced.matches){
      // Reduced-motion preference: keep a stationary companion in the corner.
      position={x:d.w-size-d.pad,y:d.h-height-d.pad};
      dogImg.src=frames[0];el.classList.remove('pausing');draw();running=false;return;
    }
    if(routeDirty||!route.length)buildRoute();
    if(now>=pauseUntil){
      const target=route[leg]||spot(d.w-size-d.pad,d.h-height-d.pad);
      const dx=target.x-position.x,dy=target.y-position.y,dist=Math.hypot(dx,dy);
      if(dist<=3){
        position.x=target.x;position.y=target.y;
        leg=(leg+1)%route.length;
        pauseUntil=now+(target.type==='card'?1500:550);
        el.classList.add('pausing');
        dogImg.src=frames[0];
      }else{
        el.classList.remove('pausing');
        const step=Math.min(dist,speed()*dt);
        position.x+=step*dx/dist;position.y+=step*dy/dist;
        if(Math.abs(dx)>2) dogImg.classList.toggle('facing-left',dx<0);
        strideElapsed+=dt;
        if(strideElapsed>=.16){frame=(frame+1)%frames.length;dogImg.src=frames[frame];strideElapsed=0;}
      }
    }else{el.classList.add('pausing');}
    draw();requestAnimationFrame(tick);
  }
  window.addEventListener('resize',()=>{routeDirty=true;if(reduced.matches){start()}} ,{passive:true});
  window.addEventListener('scroll',()=>{routeDirty=true},{passive:true});
  reduced.addEventListener?.('change',()=>{routeDirty=true;prev=0;start()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){routeDirty=true;prev=0;start()}});
  const content=document.getElementById('content');
  if(content){new MutationObserver(()=>{routeDirty=true}).observe(content,{childList:true});}
  const init=dimensions();
  position=spot(init.w-size-init.pad,init.h-height-init.pad);
  draw();setVisibility(enabled);
})();
