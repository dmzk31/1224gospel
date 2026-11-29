import { RELATIONSHIPS, ACTION_LABELS, BINGO_LINES, friendProgress } from './config.js?v=2.5.0';
import { groupBoardHtml } from './challenge-views.js?v=2.5.0';
import { icon } from './icons.js?v=2.5.0';
import { esc, imageUrl, formatTime, eventDetails, formErrorHtml } from './ui.js?v=2.2.0';

export function statsHtml(stats, admin = false) {
  const metrics = [['participants','參與任務人數'],['friends','福音對象紀錄'],['invited','已邀請'],['agreed','已答應']];
  if (admin) metrics.push(['meals','確認用餐'],['challenges','目標達標']);
  return `<div class="stats-grid">${metrics.map(([key,label]) => `<div class="stat"><strong>${Number(stats[key]) || 0}</strong><span>${label}</span></div>`).join('')}</div><p class="records-note">統計為邀約紀錄；不同參與者可能邀請同一位朋友，不代表不重複的實際人數。</p>`;
}

export function homeView(data,animations) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date(data.serverTime));
  const days = Math.round((Date.parse(data.event.date) - Date.parse(today)) / 86400000);
  return `<section class="home-hero"><img class="bunting" src="./assets/pennants.svg" alt=""><div class="hero-copy"><p class="eyebrow">這一次，和你一起</p><h1>平安抵家</h1><p class="hero-sub">邀約任務</p><div class="countdown">${days > 0 ? `距離聚會還有 <strong>${days}</strong> 天` : days === 0 ? '<strong>今天</strong> 一起赴會' : '把這份平安，繼續傳遞'}</div><p class="hero-note">一起邀人來赴會，<br>從一位朋友開始。</p></div><div class="hero-art"><div class="truck-art" role="img" aria-label="綠色餐車與草地"></div></div></section>
  <div class="event-strip"><span>${icon('clock')}${esc(data.event.date.replaceAll('-','.'))} · ${esc(data.event.meetingTime)} 聚會</span><span>${icon('meal')}${esc(data.event.mealTime)} 一起用餐</span></div>
  <p class="welcome"><b>${esc(data.user.name || data.user.displayName || '親愛的你')}</b>，今天想為誰踏出一步？</p><button class="button full personal-entry" data-page="friends">${icon('people')}我的任務賓果</button>
  <section aria-labelledby="homeGroupTitle"><div class="section-heading"><h2 id="homeGroupTitle">團體任務賓果</h2><button class="text-button" data-page="challenges">查看明細</button></div>${groupBoardHtml(data,animations)}</section>
  <button class="button outline full" data-share-task>${icon('share')}分享任務圖卡</button>
`;
}

export function taskProgressBar(progress) {
  return '<span class="task-progress" role="progressbar" aria-label="任務完成進度" aria-valuemin="0" aria-valuemax="3" aria-valuenow="'+progress.steps+'">'+Array.from({length:3},(_,i)=>'<span class="'+(i<progress.steps?'filled':'')+'"></span>').join('')+'</span>';
}

export function friendsView(data) {
  const lines=data.lines.completed||[],lit=new Set(lines.flatMap(id=>BINGO_LINES[id]||[]));
  const tiles=Array.from({length:9},(_,position)=>{
    const friend=data.friends.find(f=>f.position===position);
    if(!friend)return '<button class="friend-tile empty" data-add-friend="'+position+'" aria-label="第'+(position+1)+'格新增朋友">'+icon('people')+'<strong>新增朋友</strong><span class="tile-status">尚未填入</span></button>';
    const p=friendProgress(friend);
    return '<button class="friend-tile '+(p.completed?'completed':'in-progress')+' '+(lit.has(position)?'line-lit':'')+'" data-friend="'+esc(friend.friendId)+'" aria-label="'+esc(friend.nickname)+'，'+(p.completed?'已完成':p.steps+'／3項')+'"><span class="position">'+(position+1)+'</span>'+icon(p.completed?'check':'people')+'<strong>'+esc(friend.nickname)+'</strong>'+taskProgressBar(p)+'<span class="tile-status">'+(p.completed?'已完成':p.steps+' / 3 項')+'</span></button>';
  }).join('');
  return '<div class="page-top"><div><p class="eyebrow">為朋友完成邀約任務</p><h1 class="page-title">我的任務賓果</h1><p class="intro">從一位朋友開始，不需要填滿九格。</p></div>'+icon('heart')+'</div><section class="personal-board"><div class="board-top"><p>我的朋友</p><span class="pill">'+data.friends.length+' / 9 位朋友</span></div><div class="board" aria-label="我的任務九宮格">'+tiles+'</div><div class="personal-line-total">'+icon('target')+'<span>完成連線 <strong>'+lines.length+'</strong> / 8 條</span></div></section>';
}

export function invitationView(data) {
  return `<div class="page-top"><div><p class="eyebrow">把平安，送到朋友手中</p><h1 class="page-title">正式邀請卡</h1><p class="intro">${esc(data.event.tagline)}</p></div>${icon('envelope')}</div><div class="invitation-layout"><div><button class="poster-button" data-zoom-poster aria-label="放大完整邀請卡"><img class="poster" src="./assets/invitation.jpg" alt="平安抵家正式邀請卡：2026年12月24日，17:30用餐、19:00聚會，高雄市前金區新盛二街60號"></button><p class="hint" style="text-align:center">點擊圖片可放大查看</p></div><div class="stack"><section class="card"><h2>${esc(data.event.title)}</h2>${eventDetails(data.event)}</section><div class="invite-actions"><button class="button" data-share>${icon('share')}用 LINE 分享邀請卡</button><a class="button secondary" href="./assets/invitation.jpg" download="平安抵家正式邀請卡.jpg">${icon('download')}下載原始邀請卡</a><button class="button outline" data-copy-info>${icon('book')}複製聚會資訊</button><a class="text-button" href="./invite.html" target="_blank" rel="noopener">查看朋友收到的聚會資訊</a></div><p class="hint">朋友不需要登入，就能查看邀請卡與聚會資訊。若裝置未直接下載，可放大圖片後長按儲存。分享後，請依實際情況確認邀請行動。</p></div></div>`;
}

export function friendForm(friend, position) {
  return `<h2 id="modalTitle" class="modal-content-title">${friend ? '修改朋友資料' : '新增一位朋友'}</h2><p class="hint">可以使用暱稱或代稱，記得是誰就好。</p><form id="friendForm" class="form" data-position="${position}" ${friend ? `data-id="${esc(friend.friendId)}" data-updated="${esc(friend.updatedAt)}"` : ''}><label>姓名或暱稱<input name="nickname" maxlength="30" required autocomplete="off" value="${esc(friend?.nickname || '')}" placeholder="例如：陳同事"></label><label>我們的關係 <small>選填</small><select name="relationship"><option value="">暫不填寫</option>${RELATIONSHIPS.map(r => `<option ${friend?.relationship === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label><label>想記住的事 <small>選填</small><textarea name="note" maxlength="300" placeholder="關心近況、邀約時的小提醒…">${esc(friend?.note || '')}</textarea></label>${formErrorHtml}<button class="button full" type="submit" data-write>${friend ? '儲存修改' : '加入我的任務賓果'}</button></form>`;
}

export function friendDetail(friend, actions) {
  const p=friendProgress(friend);
  const countAction=(key,glyph,label)=>'<div class="task-count-control"><button type="button" class="task-action '+(p[key]>0?'is-done':'')+'" data-task-count="'+key+'" aria-pressed="'+(p[key]>0)+'" data-write>'+icon(glyph)+'<span>'+label+'</span><span class="task-check" aria-hidden="true">'+icon('check')+'</span></button><label class="task-count-label">次數<input name="'+key+'" type="number" inputmode="numeric" min="0" max="100000" step="1" value="'+p[key]+'" required data-write aria-label="'+label+'次數"></label></div>';
  const toggleAction=(key,glyph,label,wide=false)=>'<button type="button" class="task-action '+(wide?'task-action-wide ':'')+(p[key]?'is-done':'')+'" data-task-toggle="'+key+'" aria-pressed="'+!!p[key]+'" data-write>'+icon(glyph)+'<span>'+label+'</span><span class="task-check" aria-hidden="true">'+icon('check')+'</span></button><input type="hidden" name="'+key+'" value="'+!!p[key]+'">';
  return '<div class="friend-modal-header"><span class="large-icon">'+icon(p.completed?'check':'people')+'</span><div class="friend-heading"><div class="friend-name-row"><h2 id="modalTitle">'+esc(friend.nickname)+'</h2><button type="button" class="icon-button edit-friend" data-edit-friend="'+esc(friend.friendId)+'" aria-label="修改'+esc(friend.nickname)+'的資料">'+icon('edit')+'</button></div><p>'+esc(friend.relationship||'朋友')+'</p><div data-task-progress>'+taskProgressBar(p)+'</div><span class="task-progress-caption" data-task-caption>'+(p.completed?'已完成':p.steps+' / 3 項')+'</span></div></div><form id="progressForm" class="form task-form" data-id="'+esc(friend.friendId)+'" data-updated="'+esc(friend.updatedAt)+'"><div class="task-actions">'+countAction('prayer','heart','為他禱告')+countAction('care','phone','聯絡關心')+toggleAction('testimony','book','分享見證')+'<div class="task-invitation-control"><button type="button" class="task-action '+(p.invitation>0?'is-done':'')+'" data-task-count="invitation" aria-pressed="'+(p.invitation>0)+'" data-write>'+icon('envelope')+'<span>送出邀請</span><span class="task-check" aria-hidden="true">'+icon('check')+'</span></button><label class="task-invitation-count">次數<input name="invitation" type="number" inputmode="numeric" min="0" max="100000" step="1" value="'+p.invitation+'" required data-write aria-label="送出邀請次數"></label></div>'+toggleAction('agreed','ticket','答應前來',true)+'</div><p class="task-save-status" data-task-save-status aria-live="polite">已儲存</p>'+formErrorHtml+'<button class="button full" type="submit" data-write>儲存任務進度</button></form><div class="section-heading"><h3>任務紀錄</h3><span class="hint">最近紀錄</span></div>'+(actions.length?'<ul class="history">'+actions.slice(0,30).map(a=>'<li>'+esc(a.actionType==='task.progress'?'儲存任務進度':['invitation','phone','joint','share','dinner'].includes(a.actionType)?'送出邀請':a.actionType==='care'?'聯絡關心':ACTION_LABELS[a.actionType]||'任務紀錄')+(Number(a.count)>1?' × '+Number(a.count)+'次':'')+'<small>'+esc(formatTime(a.createdAt))+'</small></li>').join('')+'</ul>':'<p class="hint">還沒有任務紀錄。</p>')+'<button class="text-button danger-text" data-remove-friend="'+esc(friend.friendId)+'">移除這位朋友</button>';
}
