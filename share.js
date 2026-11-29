import { PUBLIC_ROOT, LIFF_ID } from './config.js?v=2.2.0';

const TASK_URL = 'https://liff.line.me/' + LIFF_ID;

export function taskText(event) {
  return `平安抵家｜邀約任務\n一起邀人來赴會，從一位朋友開始。\n${event.date.replaceAll('-','/')}\n\n開始邀約任務\n${TASK_URL}`;
}

export function shareCard(event, kind = 'invitation') {
  const task = kind === 'task';
  const detailsUrl = PUBLIC_ROOT + 'invite.html';
  const uriButton = (label, uri, style) => ({ type:'button', style, height:'md', ...(style==='primary'?{color:'#426b53'}:{}), action:{type:'uri',label,uri} });
  return {
    type:'flex',
    altText:task ? '平安抵家邀約任務｜一起邀人來赴會' : `${event.theme}｜${event.date.replaceAll('-','/')} 聚會邀請`,
    contents:{
      type:'bubble',
      size:'giga',
      hero:{type:'image',url:PUBLIC_ROOT+'assets/share-square-v1.png',size:'full',aspectRatio:'1:1',aspectMode:'fit',action:{type:'uri',label:task?'開始邀約任務':'查看聚會資訊',uri:task?TASK_URL:detailsUrl}},
      body:{type:'box',layout:'vertical',paddingAll:'16px',paddingBottom:'0px',backgroundColor:'#FAF4E6',contents:[
        {type:'text',text:task?'平安抵家｜邀約任務':event.theme+'｜聚會邀請',weight:'bold',size:'xl',color:'#314C40',wrap:true}
      ]},
      footer:{type:'box',layout:'vertical',paddingAll:'16px',backgroundColor:'#FAF4E6',spacing:'sm',contents:task?[
        uriButton('開始邀約任務',TASK_URL,'primary'),
        uriButton('查看聚會資訊',detailsUrl,'link')
      ]:[
        uriButton('聚會資訊',detailsUrl,'primary'),
        uriButton('查看地點','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(event.location),'secondary')
      ]}
    }
  };
}

export function invitationText(event) {
  return `${event.title}\n${event.theme}\n\n${event.date.replaceAll('-','/')}\n${event.mealTime} 用餐｜${event.meetingTime} 開始聚會\n${event.location}\n\n${event.tagline}\n${PUBLIC_ROOT}invite.html`;
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) { try { await navigator.clipboard.writeText(text); return; } catch { /* old embedded browsers */ } }
  const area = document.createElement('textarea'); area.value = text; area.readOnly = true;
  Object.assign(area.style, { position:'fixed',left:'-9999px',top:'0' }); document.body.append(area); area.select();
  const copied = document.execCommand('copy'); area.remove();
  if (!copied) throw new Error('無法自動複製，請長按聚會資訊複製。');
}

export async function shareInvitation(event, kind = 'invitation') {
  const text = kind === 'task' ? taskText(event) : invitationText(event);
  if (window.liff?.isLoggedIn() && window.liff.isApiAvailable('shareTargetPicker')) {
    const result = await window.liff.shareTargetPicker([shareCard(event,kind)], { isMultiple:true });
    return result ? 'sent' : 'cancelled';
  }
  if (navigator.share) {
    try { await navigator.share({ title:event.theme, text }); return 'sent'; }
    catch (error) { if (error.name === 'AbortError') return 'cancelled'; }
  }
  await copyText(text);
  return 'copied';
}
