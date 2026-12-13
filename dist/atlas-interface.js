/* Map and controls chrome. No render loop, input polling or scene state.
   All underlying actions go through the original controls. */
(()=>{
 'use strict';
 if(typeof document==='undefined'||typeof document.querySelector!=='function'||typeof MutationObserver!=='function')return;
 const get=id=>document.getElementById(id);
 const go=get('begin'),ride=get('ride'),drive=get('drive'),hero=get('hero');
 const journey=get('journey'),modeMenu=get('modeMenu'),world=get('world');
 const sheets=[
  [get('drawer'),get('showSpots')],
  [get('mapBox'),get('showMap')],
  [get('preferences'),get('moreBtn')],
  [get('vehicleSheet'),get('vehicleTools')]
 ];
 if(!go||!hero||sheets.some(([p,b])=>!b||!p)||!get('streetBack'))return;
 const details=get('nearDetails'),overview=get('overlook');
 const visible=()=>sheets.find(([panel])=>!panel.hidden);
 const focus=b=>b?.focus?.({preventScroll:true});
 const closeMode=(returnFocus=false)=>{
  if(modeMenu.getAttribute('aria-expanded')!=='true')return;
  modeMenu.setAttribute('aria-expanded','false');journey.hidden=hero.hidden;
  if(returnFocus)focus(modeMenu);
 };
 const active=b=>b?.getAttribute('aria-pressed')==='true';
 function syncSheets(){
  for(const [panel,button] of sheets)button.setAttribute('aria-expanded',String(!panel.hidden));
 }
 function close(returnFocus=false){
  const current=visible();
  for(const [panel] of sheets)panel.hidden=true;
  if(!get('scorePanel').hidden)get('scoreOptions').click();
  syncSheets();
  if(returnFocus&&current)focus(current[0]===get('drawer')?get('showMap'):current[1]);
 }
 function open(idx,keyboard=false){
  const [panel]=sheets[idx];
  closeMode();close();details.open=false;
  panel.hidden=false;panel.scrollTop=0;
  syncSheets();
  if(keyboard)focus(panel.querySelector(idx===0?'#spotList button':'button'));
 }
 function toggle(idx,e){
  if(sheets[idx][0].hidden)open(idx,e?.detail===0||e?.type==='keydown');
  else close(true);
 }
 sheets.forEach(([panel,button],i)=>{
  // The scene engine may show the list itself (click on unmarked land),
  // or hide it while changing campus. Mirror either action in the toolbar.
  button.onclick=e=>toggle(i,e);
  panel.querySelector('.sheetHead button').onclick=()=>close(true);
  new MutationObserver(()=>{syncSheets()}).observe(panel,{attributes:true,attributeFilter:['hidden']});
  panel.addEventListener('keydown',e=>{
   if(e.key==='Tab'&&!e.shiftKey){
    const tabbable=Array.from(panel.querySelectorAll('button,a[href],input,summary')).filter(x=>!x.disabled&&x.getClientRects().length);
    if(e.target===tabbable.at(-1)){e.preventDefault();close(true)}
   }else if(e.key==='Tab'&&e.shiftKey&&e.target===Array.from(panel.querySelectorAll('button,a[href],input,summary')).find(x=>!x.disabled&&x.getClientRects().length)){
    e.preventDefault();close(true);
   }
  });
 });
 const back=get('streetBack');
 const syncStreet=()=>{
  const aerial=overview.classList.contains('selected');
  back.hidden=!aerial;
  overview.setAttribute('aria-pressed',String(aerial));
 };
 new MutationObserver(syncStreet).observe(overview,{attributes:true,attributeFilter:['class']});
 function syncMode(){
  const travelling=hero.hidden;
  const bicycle=active(ride),vehicle=active(drive);
  go.setAttribute('aria-pressed',String(travelling&&!bicycle&&!vehicle));
  // Keep the three icons in place during C, riding, and forced dismounts.
  // Their accessible labels still describe the action of the next click.
  for(const [btn,name,on] of [[ride,'骑行',bicycle],[drive,'开车',vehicle]]){
   if(btn.textContent!==name)btn.textContent=name;
   btn.setAttribute('aria-label',on?name+'中，点击下车':name);
  }
  const state=bicycle?'ride':vehicle?'drive':travelling?'walk':'ready';
  document.body.dataset.travelMode=state;
  get('modeLabel').textContent=bicycle?'骑行':vehicle?'开车':'步行';
  modeMenu.hidden=!travelling;
  journey.hidden=travelling&&modeMenu.getAttribute('aria-expanded')!=='true';
  if(!travelling)details.open=false;
  if(!bicycle&&!vehicle&&!get('vehicleSheet').hidden)close();
 }
 const note=get('driveNote');
 if(note){
  // Leave the instrument quiet on ordinary roads; keep surface and hazard notices.
  const quiet=()=>note.hidden=/^(校园道路|校园骑行|滑行)$/.test(note.textContent);
  new MutationObserver(quiet).observe(note,{childList:true,characterData:true,subtree:true});
  quiet();
 }
 const modeObserver=new MutationObserver(syncMode);
 for(const b of [ride,drive])modeObserver.observe(b,{attributes:true,attributeFilter:['aria-pressed']});
 modeObserver.observe(hero,{attributes:true,attributeFilter:['hidden']});
 go.addEventListener('click',()=>{
  if(active(ride))ride.click();
  else if(active(drive))drive.click();
 });
 get('map').addEventListener('click',()=>{
  const showList=!get('drawer').hidden;
  close();
  if(showList)open(0);else focus(get('world'));
 });
 modeMenu.onclick=e=>{
  if(modeMenu.getAttribute('aria-expanded')==='true'){closeMode(true);return}
  close();details.open=false;
  modeMenu.setAttribute('aria-expanded','true');journey.hidden=false;
  if(e.detail===0)focus(journey.querySelector('[aria-pressed="true"]')||go);
 };
 journey.addEventListener('keydown',e=>{
  if(modeMenu.hidden||e.key!=='Tab')return;
  if((e.shiftKey&&e.target===go)||(!e.shiftKey&&e.target===drive)){
   e.preventDefault();closeMode(true)
  }
 });
 const updateCampus=()=>{
  const selected=document.querySelector('[data-campus][aria-pressed="true"]');
  if(selected)get('campusBadge').textContent=selected.textContent;
 };
 for(const button of document.querySelectorAll('[data-campus]'))
  new MutationObserver(updateCampus).observe(button,{attributes:true,attributeFilter:['aria-pressed']});
 get('openFlipPark').onclick=()=>get('bikeJump').click();
 get('vehicleSheet').addEventListener('click',e=>{
  if(e.target.closest('#driveCamera,#driveRoad,#openFlipPark')){close();focus(world)}
 });
 for(const b of [go,ride,drive,get('reset'),overview,...document.querySelectorAll('[data-campus]')]){
  b.addEventListener('click',()=>{
   closeMode();close();details.open=false;
   if(b===overview)syncStreet();
   if(b===overview||b===get('reset')||b.dataset.campus||[go,ride,drive].includes(b))focus(world);
  });
 }
 back.onclick=()=>overview.click();
 get('spotList').addEventListener('click',e=>{
  if(e.target.closest('button')){close();details.open=false;focus(get('world'))}
 });
 for(const id of ['sources','photoDeck','structureDeck','auditDeck']){
  const d=get(id);
  d?.addEventListener('close',()=>{close();focus(get('moreBtn'))});
 }
 // The riding camera owns V. In its cinematic pass a moving mouse can
 // briefly call back the controls; no polling in either animation loop.
 let controlsTimeout;
 function clearCameraTools(){
  clearTimeout(controlsTimeout);
  document.body.classList.remove('cameraTools');
 }
 new MutationObserver(clearCameraTools).observe(document.body,{attributes:true,attributeFilter:['data-bike-camera']});
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||document.body.dataset.bikeCamera!=='cinema')return;
  if(!document.body.classList.contains('cameraTools'))document.body.classList.add('cameraTools');
  clearTimeout(controlsTimeout);controlsTimeout=setTimeout(clearCameraTools,2200);
 },{passive:true});
 const leave=get('leaveFilm');
 function cinema(on){
  closeMode();close();details.open=false;
  document.body.classList.toggle('cinematic',on);
  leave.hidden=!on;
  focus(get('world'));
 }
 get('enterFilm').onclick=()=>cinema(true);
 leave.onclick=()=>cinema(false);
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('dialog'))return;
  const current=visible();
  if(current&&!current[0].contains(e.target)&&!current[1].contains(e.target))close();
  if(!journey.contains(e.target)&&!modeMenu.contains(e.target))closeMode();
  if(!details.contains(e.target))details.open=false;
 },true);
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.key==='Escape'){
   // The volume control has its own Escape handling.
   if(!get('scorePanel').hidden)return;
   if(!leave.hidden)cinema(false);
   else if(visible())close(true);
   else if(modeMenu.getAttribute('aria-expanded')==='true')closeMode(true);
   else if(details.open){details.open=false;focus(details.querySelector('summary'))}
   else if(!back.hidden)back.click();else return;
   e.preventDefault();e.stopPropagation();return;
  }
  if(e.target.matches('input,select,textarea,[contenteditable=true]'))return;
  const key=e.key.toLowerCase();
  if(key==='h'||(key==='v'&&!active(ride)&&!active(drive))){
   if(!e.repeat)cinema(leave.hidden);
   e.preventDefault();e.stopPropagation();return;
  }
  if(key==='m'||key==='l'){
   if(!leave.hidden)cinema(false);
   if(!e.repeat)toggle(key==='l'?0:1,e);
   e.preventDefault();e.stopPropagation();
  }else if((/^(arrowup|arrowdown|arrowleft|arrowright|w|s|a|d|c)$/.test(key)||
    (active(ride)&&/^(shift|g|f|t|k)$/.test(key)))&&(visible()||modeMenu.getAttribute('aria-expanded')==='true')){
   closeMode();close();focus(world);
  }
 },true);
 if(window.BuptSeasons?.set)get('seasonControl').hidden=false;
 syncMode();syncSheets();syncStreet();updateCampus();
})();
