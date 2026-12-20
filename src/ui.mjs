import jsQR from 'jsqr';
import { CARD, containBox, createTagGame } from './game.mjs';
const el = id => document.getElementById(id);
const video=el('camera'),setup=el('setup'),live=el('live'),start=el('start');
const stage=el('stage'),overlay=el('overlay'),outline=el('outline'),score=el('score'),feedback=el('feedback'),notice=el('camera-error');
const scan=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const game=createTagGame();
let stream=null, generation=0, frame=0, lastScan=0, lastAction=0;

function say(text,result='') {
  if (feedback.textContent!==text) feedback.textContent=text;
  feedback.dataset.result=result;
}
function paint(now) {
  if (document.hidden || live.hidden) return;
  const target=game.current(now), w=stage.clientWidth,h=stage.clientHeight;
  const box=containBox(w,h,video.videoWidth,video.videoHeight);
  overlay.toggleAttribute('hidden',!target||!box);
  if (target&&box) {
    overlay.setAttribute('viewBox',`0 0 ${w} ${h}`);
    outline.setAttribute('points',target.polygon.map(({x,y})=>`${box.x+x*box.w},${box.y+y*box.h}`).join(' '));
    overlay.dataset.scored=String(target.scored);
  }
  if (now-lastAction>950) {
    if (!target) say('Find the printed station card.');
    else if (target.scored) say('Move the card out of view, then bring it back.');
    else say('Station 01 found. Tap the outlined card.');
  }
}
function setError(text='') {notice.textContent=text;notice.hidden=!text;}
function stopCamera(message='', shouldFocus=false) {
  generation++;cancelAnimationFrame(frame);frame=0;lastScan=0;lastAction=0;
  stream?.getTracks().forEach(t=>t.stop());stream=null;
  video.pause();video.srcObject=null;game.clearView();scan.canvas.width=0;scan.canvas.height=0;
  overlay.setAttribute('hidden','');live.hidden=true;setup.hidden=false;start.disabled=false;start.textContent='Start camera';
  setError(message);if(shouldFocus)start.focus({preventScroll:true});
}
function errorText(error) {
  if (error?.name==='NotAllowedError'||error?.name==='SecurityError') return 'Camera access was not granted. Allow it in Safari site settings or your browser settings, then try again.';
  if (error?.name==='NotFoundError'||error?.name==='OverconstrainedError') return 'No available camera was found. Connect a camera or open the game on your phone.';
  if (error?.name==='NotReadableError'||error?.name==='AbortError') return 'The camera could not start. Close other camera apps and try again.';
  return 'Could not start the camera. Check camera permission, then try again.';
}
function readFrame(now) {
  if(!stream||document.hidden)return;
  if (now-lastScan>=125&&video.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&video.videoWidth&&video.videoHeight) {
    lastScan=now;
    const ratio=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
    const w=Math.round(video.videoWidth*ratio),h=Math.round(video.videoHeight*ratio);
    if(scan.canvas.width!==w||scan.canvas.height!==h){scan.canvas.width=w;scan.canvas.height=h;}
    try {
      scan.drawImage(video,0,0,w,h);
      const code=jsQR(scan.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'});
      if (code?.data===CARD) {
        const {topLeftCorner,topRightCorner,bottomRightCorner,bottomLeftCorner}=code.location;
        game.observe(CARD,[topLeftCorner,topRightCorner,bottomRightCorner,bottomLeftCorner].map(({x,y})=>({x:x/w,y:y/h})),now);
      } else game.observe(null,null,now);
    } catch {game.observe(null,null,now);}
  }
  paint(now);frame=requestAnimationFrame(readFrame);
}
start.addEventListener('click',async()=>{
  setError();
  if (!window.isSecureContext||!navigator.mediaDevices?.getUserMedia) {setError('Camera access needs HTTPS on a phone. Open the game over a trusted HTTPS connection.');return;}
  start.disabled=true;start.textContent='Waiting for camera…';
  const attempt=++generation;
  try {
    const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
    if(attempt!==generation||document.hidden){media.getTracks().forEach(t=>t.stop());return;}
    stream=media;
    for(const track of media.getVideoTracks()) track.addEventListener('ended',()=>{if(attempt===generation)stopCamera('Camera disconnected. Check that it is available and try again.');},{once:true});
    setup.hidden=true;live.hidden=false;video.srcObject=media;await video.play();
    if(attempt!==generation||document.hidden)return;
    start.disabled=false;start.textContent='Start camera';
    say('Find the printed station card.');frame=requestAnimationFrame(readFrame);
  } catch(error) {if (attempt===generation)stopCamera(errorText(error),true);}
});
stage.addEventListener('click',e=>{
  if(!stream||document.hidden)return;
  const rect=stage.getBoundingClientRect(),box=containBox(rect.width,rect.height,video.videoWidth,video.videoHeight);
  if(!box)return;
  const now=performance.now(),x=(e.clientX-rect.left-box.x)/box.w,y=(e.clientY-rect.top-box.y)/box.h;
  const result=game.tap(x,y,now);lastAction=now;score.textContent=game.score;
  say(result==='point'?'+1 · Station 01 tagged':result==='already'?'Already tagged. Move the card out of view first.':'Tap inside the highlighted station card.',result);paint(now);
});
el('reset').addEventListener('click',()=>{game.reset();score.textContent='0';lastAction=0;say('Find the printed station card.');paint(performance.now());});
el('stop').addEventListener('click',()=>stopCamera('',true));
window.addEventListener('pagehide',()=>stopCamera());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(stream||start.disabled))stopCamera();});
