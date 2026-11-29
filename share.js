import { PUBLIC_ROOT } from './config.js?v=2.2.0';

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

export async function shareInvitation(event) {
  const text = invitationText(event);
  if (window.liff?.isLoggedIn() && window.liff.isApiAvailable('shareTargetPicker')) {
    const result = await window.liff.shareTargetPicker([
      { type:'image', originalContentUrl: PUBLIC_ROOT + 'assets/invitation.jpg', previewImageUrl: PUBLIC_ROOT + 'assets/invitation.jpg' },
      { type:'text', text }
    ], { isMultiple:true });
    return result ? 'sent' : 'cancelled';
  }
  if (navigator.share) {
    try { await navigator.share({ title:event.theme, text }); return 'sent'; }
    catch (error) { if (error.name === 'AbortError') return 'cancelled'; }
  }
  await copyText(text);
  return 'copied';
}
