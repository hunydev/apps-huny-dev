'use strict';
const wall=document.querySelector('#wall');
const motion=document.querySelector('#motion');
const dialog=document.querySelector('#details');
const detailView={
  title:dialog.querySelector('#detail-title'),
  category:dialog.querySelector('#detail-category'),
  domain:dialog.querySelector('.sheet-domain'),
  description:dialog.querySelector('#detail-text'),
  image:dialog.querySelector('.shot'),
  number:dialog.querySelector('#detail-number'),
  visit:dialog.querySelector('.visit')
};
const frameTemplate=document.querySelector('#frame-template');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const wrap=(value,size)=>((value%size)+size)%size;
let lanes=[],paused=reduceMotion.matches,keyFocus=null,gesture=null,lastDrag=-Infinity;
let priorFocus=null,priorWork=null,geometry='',ignoreOpeningClick=false;
let activeWork=0,backdropPress=false;
let pitch=1,wallHeight=0,origin=.04,speed=22;
let raf=0,previousTime=null,flow=1,wheelRemaining=0;
if(location.protocol==='file:') document.querySelector('.language').href=copy.fileSwitch;
document.querySelector('#total').textContent=works.length;
dialog.querySelector('#detail-total').textContent=String(works.length).padStart(2,'0');
let results=null;
const finder=AppSearch.mount(works,{
  before:document.querySelector('.language'),
  onChange(){wheelRemaining=0;gesture=null;clearKeyFocus();refreshPlayback();},
  select(ids,position){
    results=ids;
    priorFocus=null;priorWork=null;backdropPress=false;ignoreOpeningClick=false;
    showWork(ids[position]);
    dialog.showModal();dialog.scrollTop=0;
  }
});

function setCapture(img,work) {
  // Pages keeps its local copy as a fallback to the scheduled catalog captures.
  if(location.hostname==='hunydev.github.io'){
    img.onerror=()=>{img.onerror=null;img.src=work.image;};
    img.src='https://apps.huny.dev/assets/projects/'+work.host+'.webp';
  }else img.src=work.image;
}
function newFrame(id) {
  const work=works[id],frame=frameTemplate.content.firstElementChild.cloneNode(true);
  const plate=frame.querySelector('.plate');
  plate.dataset.work=id;
  plate.setAttribute('aria-label',work.title+' · '+work.category+' · '+copy.details);
  plate.style.setProperty('--tint',work.tint);
  plate.style.setProperty('--zoom',work.zoom);
  plate.style.setProperty('--origin',work.origin);
  plate.classList.toggle('long-title',work.title.length>15);
  frame.querySelector('.title').textContent=work.title;
  frame.querySelector('.category').textContent=work.category;
  setCapture(frame.querySelector('img'),work);
  frame.querySelector('.print span').textContent=work.host;
  return frame;
}
function laneOf(plate){return lanes[Number(plate.closest('.lane').dataset.lane)];}
// Each turn uses one frame pitch offscreen. A trailing edge clears its lane
// before the leading edge of that same frame enters the neighboring lane.
function paint(){
  const span=wallHeight/pitch;
  for(const lane of lanes){
    const start=origin+lane.index*(span+1)+(lane.down?0:span);
    const offset=wrap(lane.down?start:-start,works.length)*pitch;
    lane.roll.style.transform='translate3d(0,'+(-offset)+'px,0)';
  }
}
function advance(pixels){
  origin=wrap(origin+pixels/pitch,works.length);
  paint();
}
function tick(time){
  const dt=previousTime===null?0:Math.min(60,time-previousTime)/1000;
  previousTime=time;
  const magnitude=Math.min(Math.abs(wheelRemaining)*(1-Math.exp(-dt/.145)),90*dt);
  const step=Math.sign(wheelRemaining)*magnitude;
  wheelRemaining-=step;
  if(Math.abs(wheelRemaining)<.08)wheelRemaining=0;
  advance(-step-(paused?0:flow*speed*dt));
  raf=0;playState();
}
function playState(){
  if((paused&&!wheelRemaining)||document.hidden||dialog.open||finder.panel.open||keyFocus||gesture){
    cancelAnimationFrame(raf);raf=0;previousTime=null;
  }else if(!raf && lanes.length){
    raf=requestAnimationFrame(tick);
  }
}
function refreshPlayback(){
  motion.dataset.paused=String(paused);
  motion.setAttribute('aria-pressed',String(!paused));
  motion.querySelector('span').textContent=paused?copy.play:copy.pause;
  playState();
}
function clearKeyFocus(){
  keyFocus?.classList.remove('key-focus');keyFocus=null;
}
function setFlow(direction){
  flow=direction;
  for(const lane of lanes) lane.element.dataset.flow=(lane.down?flow:-flow)>0?'↓':'↑';
}
function makeLane(index,count) {
  const element=document.createElement('section'),roll=document.createElement('div'),run=document.createElement('div');
  element.className='lane';element.dataset.lane=index;
  element.setAttribute('data-nosnippet','');
  element.setAttribute('aria-label',copy.strip+' '+(index+1));
  roll.className='roll';run.className='run';
  const down=index%2===0;
  for(let slot=0;slot<works.length;slot++){
    const id=down?slot:works.length-1-slot;
    const frame=newFrame(id);
    if(id%count!==index){
      frame.setAttribute('aria-hidden','true');
      frame.querySelector('button').tabIndex=-1;
    }
    run.append(frame);
  }
  roll.append(run);element.append(roll);wall.append(element);
  return {index,element,roll,run,down};
}
function layout(){
  const {width,height}=wall.getBoundingClientRect();
  if(!width||!height)return;
  const phoneLandscape=matchMedia('(pointer:coarse)').matches && width<960 && height<480;
  const count=width<720||phoneLandscape?2:Math.max(4,Math.round(width/235));
  const key=[width,height,count].join('/');
  if(key===geometry)return;geometry=key;
  const focused=document.activeElement?.closest('.plate');
  const focusId=focused?.dataset.work;
  clearKeyFocus();gesture=null;
  wallHeight=height;speed=count===2?14:22;
  wall.style.removeProperty('--pitch');
  wall.replaceChildren();lanes=[];wall.style.gridTemplateColumns='repeat('+count+',minmax(0,1fr))';
  for(let index=0;index<count;index++)lanes.push(makeLane(index,count));
  pitch=Math.ceil(lanes[0].run.firstElementChild.getBoundingClientRect().height);
  wall.style.setProperty('--pitch',pitch+'px');
  const tailCount=Math.ceil(height/pitch)+1;
  for(const lane of lanes){
    for(let n=0;n<tailCount;n++){
      const copy=lane.run.children[n%works.length].cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.querySelector('button').tabIndex=-1;
      lane.roll.append(copy);
    }
    if(lane.index<count-1){
      const turn=document.createElement('i');
      turn.className='turn'+(lane.down?'':' at-top');
      turn.setAttribute('aria-hidden','true');turn.style.left=(100*(lane.index+1)/count)+'%';
      wall.append(turn);
    }
  }
  setFlow(flow);paint();
  refreshPlayback();
  if(focusId!=null && !dialog.open)wall.querySelector('[data-work="'+focusId+'"]:not([tabindex="-1"])').focus({preventScroll:true});
}
function visiblePlate(plate){
  const lane=laneOf(plate),r=lane.element.getBoundingClientRect(),mid=r.top+r.height/2;
  const matches=[...lane.element.querySelectorAll('[data-work="'+plate.dataset.work+'"]')];
  const centerOf=el=>{const b=el.getBoundingClientRect();return b.top+b.height/2;};
  const nearest=matches.sort((a,b)=>Math.abs(centerOf(a)-mid)-Math.abs(centerOf(b)-mid))[0];
  const b=nearest.getBoundingClientRect();
  if(b.top>=r.top+2 && b.bottom<=r.bottom-2)return nearest;
  advance((centerOf(nearest)-mid)*(lane.down?1:-1));
  return matches.sort((a,b)=>Math.abs(centerOf(a)-mid)-Math.abs(centerOf(b)-mid))[0];
}
function showWork(index){
  const work=works[index];
  activeWork=index;
  dialog.style.setProperty('--tint',work.tint);
  detailView.title.textContent=work.title;
  detailView.category.textContent=work.category;
  detailView.domain.textContent=work.host;
  detailView.description.textContent=work.description;
  detailView.image.alt=work.title+' '+copy.screenshot;
  setCapture(detailView.image,work);
  const count=results?results.length:works.length;
  const position=results?results.indexOf(index):index;
  detailView.number.textContent=String(position+1).padStart(2,'0');
  dialog.querySelector('#detail-total').textContent=String(count).padStart(2,'0');
  for(const button of dialog.querySelectorAll('.sheet-nav button'))button.disabled=count<2;
  detailView.visit.href=work.url;
}
function stepWork(direction){
  if(results)showWork(results[wrap(results.indexOf(activeWork)+direction,results.length)]);
  else showWork(wrap(activeWork+direction,works.length));
}
function details(plate,fromTouch=false) {
  results=null;
  const index=Number(plate.dataset.work);
  ignoreOpeningClick=fromTouch;
  priorFocus=plate;priorWork=index;wheelRemaining=0;clearKeyFocus();
  backdropPress=false;
  showWork(index);
  dialog.showModal();dialog.scrollTop=0;refreshPlayback();
}
motion.addEventListener('click',()=>{wheelRemaining=0;paused=!paused;refreshPlayback();});
reduceMotion.addEventListener('change',()=>{wheelRemaining=0;paused=reduceMotion.matches;refreshPlayback();});
document.addEventListener('visibilitychange',refreshPlayback);
wall.addEventListener('pointermove',event=>{
  if(gesture && gesture.id===event.pointerId){
    const delta=gesture.y-event.clientY;
    if(!gesture.dragged && Math.abs(delta)>7 && Math.abs(delta)>Math.abs(gesture.x-event.clientX)){
      gesture.dragged=true;gesture.lane.element.setPointerCapture(event.pointerId);
    }
    if(gesture.dragged){
      const sign=gesture.lane.down?1:-1;
      if(event.clientY!==gesture.lastY)setFlow(Math.sign((event.clientY-gesture.lastY)*sign));
      gesture.lastY=event.clientY;
      origin=wrap(gesture.start+delta*sign/pitch,works.length);
      paint();
    }
    return;
  }
});
wall.addEventListener('focusin',event=>{
  const plate=event.target.closest('.plate');
  if(!plate||!plate.matches(':focus-visible')||dialog.open)return;
  wheelRemaining=0;clearKeyFocus();keyFocus=visiblePlate(plate);
  keyFocus.classList.add('key-focus');playState();
});
wall.addEventListener('focusout',()=>{clearKeyFocus();playState();});
wall.addEventListener('click',event=>{
  const plate=event.target.closest('.plate');
  if(!dialog.open && plate && (event.detail===0 || performance.now()-lastDrag>380))details(plate);
});
wall.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||dialog.open)return;
  const element=event.target.closest('.lane');if(!element)return;
  lastDrag=-Infinity;
  const lane=lanes[Number(element.dataset.lane)];
  wheelRemaining=0;clearKeyFocus();
  gesture={lane,plate:event.target.closest('.plate'),id:event.pointerId,x:event.clientX,y:event.clientY,lastY:event.clientY,start:origin,dragged:false};
  playState();
});
function finishGesture(event){
  if(!gesture||gesture.id!==event.pointerId)return;
  const {plate,dragged,x,y}=gesture;gesture=null;
  if(dragged)lastDrag=performance.now();
  if(!dragged && plate && event.type==='pointerup' && event.pointerType!=='mouse' && Math.hypot(event.clientX-x,event.clientY-y)<8){
    event.preventDefault();lastDrag=performance.now();details(plate,true);
  }
  playState();
}
window.addEventListener('pointerup',finishGesture);
window.addEventListener('pointercancel',finishGesture);
wall.addEventListener('touchmove',event=>{
  if(gesture?.dragged && event.touches.length===1 && event.cancelable)event.preventDefault();
},{passive:false});
window.addEventListener('wheel',event=>{
  if(dialog.open||finder.panel.open||event.ctrlKey||event.metaKey||gesture)return;
  const delta=event.deltaY||event.deltaX;
  if(!delta)return;
  event.preventDefault();
  clearKeyFocus();
  const direction=Math.sign(delta);
  if(direction!==flow){wheelRemaining=0;setFlow(direction);}
  const pixels=Math.abs(delta)*(event.deltaMode===1?16:event.deltaMode===2?wallHeight:1);
  const distance=Math.min(pixels*.20,pitch*.13);
  if(reduceMotion.matches){advance(-direction*distance);return;}
  wheelRemaining=direction*Math.min(Math.abs(wheelRemaining)+distance,pitch*.35);
  playState();
},{passive:false});
// A tap may produce a compatibility click after the new sheet covers the film.
function onBackdrop(event){
  if(event.target!==dialog)return false;
  const r=dialog.getBoundingClientRect();
  return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;
}
dialog.addEventListener('pointerdown',event=>{
  ignoreOpeningClick=false;
  backdropPress=event.isPrimary && event.button===0 && onBackdrop(event);
});
dialog.addEventListener('pointercancel',()=>{backdropPress=false;});
dialog.addEventListener('click',event=>{
  if(ignoreOpeningClick && event.detail>0){event.preventDefault();event.stopImmediatePropagation();ignoreOpeningClick=false;}
},true);
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.querySelector('.previous').addEventListener('click',()=>stepWork(-1));
dialog.querySelector('.next').addEventListener('click',()=>stepWork(1));
dialog.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();stepWork(event.key==='ArrowLeft'?-1:1);
  }
});
dialog.addEventListener('click',event=>{
  if(backdropPress && onBackdrop(event))dialog.close();
  backdropPress=false;
});
dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  if(results){
    results=null;
    if(finder.panel.open)finder.restore();
    refreshPlayback();return;
  }
  const target=priorFocus?.isConnected?priorFocus:wall.querySelector('[data-work="'+priorWork+'"]:not([tabindex="-1"])');
  if(target && (document.activeElement===document.body || dialog.contains(document.activeElement)))target.focus({preventScroll:true});
  refreshPlayback();
});
new ResizeObserver(layout).observe(wall);
layout();
