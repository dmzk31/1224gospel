import { API_URL, DEFAULT_EVENT } from './config.js';
import { eventDetails, esc } from './ui.js';
import { copyText, invitationText } from './share.js';
let event = DEFAULT_EVENT;
document.querySelector('#publicCopy').addEventListener('click',async()=>{
  try { await copyText(invitationText(event)); document.querySelector('#publicStatus').textContent='聚會資訊已複製，歡迎分享給朋友。'; }
  catch(error){document.querySelector('#publicStatus').textContent=error.message;}
});
try {
  const response=await fetch(API_URL+'?action=event',{credentials:'omit',redirect:'follow',signal:AbortSignal.timeout(10000)});
  const result=await response.json();
  if(result.success && result.event){
    event=result.event;document.querySelector('#publicEvent').innerHTML=`<h2>${esc(event.title)}</h2>${eventDetails(event)}`;
    document.querySelector('#mapLink').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(event.location);
  }
}catch{/* The original, supplied invitation remains available during outages. */}
