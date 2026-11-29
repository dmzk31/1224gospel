import { API_URL } from './config.js?v=2.5.0';
try {
  const response=await fetch(API_URL+'?action=event',{credentials:'omit',redirect:'follow',signal:AbortSignal.timeout(10000)});
  const result=await response.json();
  if(result.success&&typeof result.event?.location==='string')document.querySelector('#mapLink').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(result.event.location);
}catch{/* The original invitation and its map link remain available during outages. */}
