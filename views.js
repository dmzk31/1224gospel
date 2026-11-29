import { STAGES, RELATIONSHIPS, ACTION_LABELS, BINGO_LINES, friendStage } from './config.js?v=2.4.0';
import { groupBoardHtml } from './challenge-views.js?v=2.4.0';
import { icon } from './icons.js?v=2.2.0';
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

export function friendsView(data) {
  const lit = new Set(Object.values(data.lines).flatMap(lines => lines.flatMap(id => BINGO_LINES[id])));
  return `<div class="page-top"><div><p class="eyebrow">一位朋友，一段同行</p><h1 class="page-title">我的任務賓果</h1><p class="intro">這一次，我想與誰一起抵家？<br>從一位朋友開始就好，不需要填滿九格。</p></div>${icon('heart')}</div><div class="friends-layout"><section><div class="board-top"><p>專屬於你的同行卡</p><span class="pill">${data.friends.length} / 9 位朋友</span></div><div class="board" aria-label="我的9格同行卡">${Array.from({length:9},(_,position) => {
    const friend = data.friends.find(f => f.position === position), stage = friend && friendStage(friend);
    return friend ? `<button class="friend-tile ${esc(stage.id)} ${lit.has(position) ? 'line-lit' : ''}" data-friend="${esc(friend.friendId)}" aria-label="${esc(friend.nickname)}，${esc(stage.label)}"><span class="position">${position+1}</span>${icon(stage.icon)}<strong>${esc(friend.nickname)}</strong><span class="tile-status">${esc(stage.label)}</span></button>` : `<button class="friend-tile empty" data-add-friend="${position}" aria-label="第${position+1}格新增朋友">${icon('people')}<strong>新增朋友</strong><span class="tile-status">尚未填入</span></button>`;
  }).join('')}</div><div class="legend">${STAGES.map(s => `<div><span class="swatch ${s.id}">${icon(s.icon)}</span><span>${s.label}</span></div>`).join('')}</div></section><aside class="friends-sidebar"><div class="personal-stats">${[['friends','福音對象'],['invited','已邀請'],['agreed','已答應']].map(([key,label]) => `<div><strong>${data.personalStats[key]}</strong><span>${label}</span></div>`).join('')}</div><div class="section-heading"><h2>同行，連成一份祝福</h2></div><div class="line-achievements">${[['invitation','邀約連線'],['company','同行連線']].map(([key,label]) => `<div class="achievement"><strong>${data.lines[key].length}<small> / 8</small></strong><span>${label}</span></div>`).join('')}</div><p class="hint" style="margin-top:15px">一條線上的三位朋友都已邀請或答應到會，就會形成對應連線。進度可以隨實際情況修正。</p><div class="card"><p class="eyebrow">你的朋友，由你記得</p><p class="hint" style="margin:0">名單只供你與有權限的管理員處理邀約、報到與資料管理；其他一般使用者看不到朋友姓名。</p></div></aside></div>`;
}

export function invitationView(data) {
  return `<div class="page-top"><div><p class="eyebrow">把平安，送到朋友手中</p><h1 class="page-title">正式邀請卡</h1><p class="intro">${esc(data.event.tagline)}</p></div>${icon('envelope')}</div><div class="invitation-layout"><div><button class="poster-button" data-zoom-poster aria-label="放大完整邀請卡"><img class="poster" src="./assets/invitation.jpg" alt="平安抵家正式邀請卡：2026年12月24日，17:30用餐、19:00聚會，高雄市前金區新盛二街60號"></button><p class="hint" style="text-align:center">點擊圖片可放大查看</p></div><div class="stack"><section class="card"><h2>${esc(data.event.title)}</h2>${eventDetails(data.event)}</section><div class="invite-actions"><button class="button" data-share>${icon('share')}用 LINE 分享邀請卡</button><a class="button secondary" href="./assets/invitation.jpg" download="平安抵家正式邀請卡.jpg">${icon('download')}下載原始邀請卡</a><button class="button outline" data-copy-info>${icon('book')}複製聚會資訊</button><a class="text-button" href="./invite.html" target="_blank" rel="noopener">查看朋友收到的聚會資訊</a></div><p class="hint">朋友不需要登入，就能查看邀請卡與聚會資訊。若裝置未直接下載，可放大圖片後長按儲存。分享後，請依實際情況確認邀請行動。</p></div></div>`;
}

export function friendForm(friend, position) {
  return `<h2 id="modalTitle" class="modal-content-title">${friend ? '修改朋友資料' : '邀一位朋友同行'}</h2><p class="hint">可以使用暱稱或代稱，記得是誰就好。</p><form id="friendForm" class="form" data-position="${position}" ${friend ? `data-id="${esc(friend.friendId)}" data-updated="${esc(friend.updatedAt)}"` : ''}><label>姓名或暱稱<input name="nickname" maxlength="30" required autocomplete="off" value="${esc(friend?.nickname || '')}" placeholder="例如：陳同事"></label><label>我們的關係 <small>選填</small><select name="relationship"><option value="">暫不填寫</option>${RELATIONSHIPS.map(r => `<option ${friend?.relationship === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label><label>想記住的事 <small>選填</small><textarea name="note" maxlength="300" placeholder="關心近況、邀約時的小提醒…">${esc(friend?.note || '')}</textarea></label>${formErrorHtml}<button class="button full" type="submit" data-write>${friend ? '儲存修改' : '加入我的同行卡'}</button></form>`;
}

export function friendDetail(friend, actions) {
  const stage = friendStage(friend);
  return `<div class="friend-modal-header"><span class="large-icon">${icon(stage.icon)}</span><div><h2 id="modalTitle">${esc(friend.nickname)}</h2><p>${esc(friend.relationship || '一位心中的朋友')} · ${stage.label}</p></div></div><form id="progressForm" class="form" data-id="${esc(friend.friendId)}" data-updated="${esc(friend.updatedAt)}" data-meal="${esc(friend.meal||'unknown')}"><label>邀約進度<select name="status">${STAGES.map(s => `<option value="${s.id==='agreed'&&friend.status==='arrived'?'arrived':s.id}" ${s.id === stage.id ? 'selected' : ''}>${s.id==='remembered'?'尚未邀約':s.id==='invited'?'已發出邀約':'答應到會（含當天用餐）'}</option>`).join('')}</select></label>${formErrorHtml}<button class="button full" type="submit" data-write>儲存邀約進度</button></form><div class="action-grid">${[['prayer','heart','為他禱告'],['invitation','envelope','記錄邀約'],['care','leaf','見面關心'],['testimony','book','分享見證']].map(([type,glyph,label])=>`<button data-person-action="${type}" data-id="${esc(friend.friendId)}" data-write>${icon(glyph)}${label}</button>`).join('')}<button data-share-friend="${esc(friend.friendId)}">${icon('envelope')}分享邀請卡</button><button data-edit-friend="${esc(friend.friendId)}">${icon('book')}修改資料</button></div><div class="section-heading"><h3>同行的足跡</h3><span class="hint">最近紀錄</span></div>${actions.length ? `<ul class="history">${actions.slice(0,30).map(a => `<li>${esc(['invitation','phone','joint','share','dinner'].includes(a.actionType)?'邀約':ACTION_LABELS[a.actionType] || '邀約行動')}${Number(a.count)>1?' × '+Number(a.count)+'次':''}<small>${esc(formatTime(a.createdAt))}</small></li>`).join('')}</ul>` : '<p class="hint">還沒有行動紀錄。</p>'}<button class="text-button danger-text" data-remove-friend="${esc(friend.friendId)}">移除這位朋友</button>`;
}

export function personActionForm(friend,type){
  const label=type==='prayer'?'代禱':'邀約';
  return `<h2 id="modalTitle">記錄${label}</h2><p>${esc(friend.nickname)}</p><form id="personActionForm" class="form" data-id="${esc(friend.friendId)}" data-type="${type}"><label>${label}次數<input type="number" name="count" min="1" max="100" step="1" inputmode="numeric" value="1" required></label>${formErrorHtml}<button class="button full" type="submit" data-write>儲存${label}次數</button></form>`;
}

