import { LIFF_ID, taskCompletion } from './config.js?v=2.5.0';
import { ApiClient } from './api-client.js?v=2.5.0';
import { icon } from './icons.js?v=2.5.0';
import { $, esc, imageUrl, toast, modal, closeModal, formError, formErrorHtml, celebrate, formatTime } from './ui.js?v=2.2.0';
import { homeView, friendsView, invitationView, friendForm, friendDetail, taskProgressBar } from './views.js?v=2.5.4';
import { adminView, adminUserForm, adminCardForm, checkinList, contributionList } from './admin-ui.js?v=2.5.0';
import { invitationText, taskText, copyText, shareInvitation } from './share.js?v=2.5.5';
import { csvString } from './csv.js?v=2.2.0';
import { challengesView, challengeDetail } from './challenge-views.js?v=2.5.0';
import { mountBingoScene } from './three-scene.js?v=2.5.2';

const state = { data:null, page:'home', busy:false, syncing:false, initialized:false, admin:null, adminTab:'overview' };
state.cardAnimations = { complete: new Set() };
const api = new ApiClient(() => window.liff?.getIDToken());
let pollTimer;
let sceneGeneration=0,sceneDisposers=[];
state.entryDate=null;
state.pendingCountdown=null;

function taipeiDate(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());}

function showDailyCountdown(){
  const countdown=state.pendingCountdown;
  if(!countdown||$('#modal').open)return;
  state.pendingCountdown=null;
  const headline=countdown.phase==='before'?'距離平安抵家還有':countdown.phase==='today'?'就是今天，一起抵家':'謝謝你參與任務';
  const center=countdown.phase==='before'?`<strong class="countdown-number">${countdown.days}</strong><span>天</span>`:`<strong class="countdown-today">${countdown.phase==='today'?'今天':'平安抵家'}</strong>`;
  modal(`<div class="daily-countdown"><p class="eyebrow">每天，為朋友踏出一步</p><h2 id="modalTitle">${headline}</h2><div class="countdown-center">${center}</div><p>${esc(state.data.event.date.replaceAll('-','.'))} · ${esc(state.data.event.meetingTime)} 聚會</p><p class="hint">今天，想與哪位朋友一起抵家？</p><button class="button full" data-dismiss-countdown>開始今天的邀約</button></div>`);
}

$('#modal').addEventListener('close',showDailyCountdown);

document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
$('#closeModal').addEventListener('click', () => { if (!state.busy) closeModal(); });
$('#modal').addEventListener('cancel', e => { if (state.busy) e.preventDefault(); });
$('#modal').addEventListener('click', e => { if (e.target === $('#modal') && !state.busy) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal(); } });

function applyData(data, animate = false) {
  if (!data || (state.data && data.revision < state.data.revision)) return;
  const previous = state.data;
  state.cardAnimations = {
    complete: new Set(animate && previous ? data.challenges.filter(c => c.status === 'completed' && previous.challenges.some(p => p.challengeId === c.challengeId && p.status !== 'completed')).map(c => c.challengeId) : [])
  };
  state.data = data;
  if (data.user.role !== 'admin' && state.page === 'admin') { state.page = 'home'; state.admin = null; closeModal(); }
  $('#loginView').hidden = true; $('#appView').hidden = false;
  $('.skip-link').href = '#pageContent';
  $('#profileButton').innerHTML = imageUrl(data.user.pictureUrl) ? `<img src="${imageUrl(data.user.pictureUrl)}" alt="我的帳號" referrerpolicy="no-referrer">` : esc((data.user.name || data.user.displayName || '我').slice(0,1));
  $('#closedBanner').hidden = data.event.open;
  $('#syncLabel').textContent = '已同步 ' + new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit'}).format(new Date());
  render();
  if (animate && previous && previous.user.userId === data.user.userId) {
    const gained = (data.lines.completed||[]).some(id=>!(previous.lines.completed||[]).includes(id));
    if (data.stats.challenges === 9 && previous.stats.challenges < 9) celebrate('9項目標，全體達標！', '謝謝每一位，讓平安抵家。');
    else if ((data.groupLines||[]).some(id=>!(previous.groupLines||[]).includes(id))) celebrate('團體賓果連線了！','大家的任務進度，一起累積。');
    else if (gained) celebrate('任務連線完成！', '又完成了一條任務連線。');
    else if (data.stats.challenges > previous.stats.challenges) celebrate('一起達成一項團體目標！', '你的行動，成為全體的祝福。');
    else if (data.personalStats.agreed > previous.personalStats.agreed) celebrate('相約抵家，說好了！', '把這份期待，放在心上。', 'ticket');
    else if (data.personalStats.invited > previous.personalStats.invited) celebrate('已送出邀請！', '把邀請，化成實際的一步。', 'envelope');
  }
}

function render() {
  if (!state.data) return;
  const generation=++sceneGeneration;sceneDisposers.forEach(dispose=>dispose());sceneDisposers=[];
  const views = { home:homeView, friends:friendsView, challenges:challengesView, invitation:invitationView };
  $('#pageContent').innerHTML = state.page === 'admin' ? state.admin ? adminView(state.admin,state.adminTab) : `<div class="loading-state">${icon('refresh')}<p>正在讀取管理資料…</p></div>` : views[state.page](state.data,state.cardAnimations);
  const mounts=Array.from(document.querySelectorAll('.challenge-grid,.board'),mountBingoScene);
  mounts.forEach(promise=>promise.then(dispose=>{if(generation===sceneGeneration)sceneDisposers.push(dispose);else dispose();}));
  state.cardAnimations = { complete: new Set() };
  document.querySelectorAll('.bottom-nav [data-page]').forEach(button => { const active = button.dataset.page === state.page; button.classList.toggle('active',active); if (active) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current'); });
  disableWrites(state.busy);
}

function disableWrites(busy) {
  document.querySelectorAll('[data-write]').forEach(button => { button.disabled = busy; });
  $('#closeModal').disabled = busy;
  $('#modal').setAttribute('aria-busy',String(busy));
}

async function run(task) {
  if (state.busy) return;
  state.busy = true; disableWrites(true);
  try { return await task(); }
  catch (error) {
    formError(error.message || '操作暫時無法完成，請重試。');
    if (['AUTH_REQUIRED','AUTH_INVALID','REGISTRATION_REQUIRED'].includes(error.code)) toast('LINE 登入已失效，請從帳號選單重新登入。');
    if (error.code === 'CONFLICT' || error.code === 'POSITION_OCCUPIED') {
      if (state.page === 'admin') { await loadAdmin(); closeModal(); toast('管理資料已更新，請重新開啟表單後再修改。'); }
      else await sync(false,true);
    }
  } finally { state.busy = false; disableWrites(false); }
}

async function mutate(action,payload,message) {
  const result = await api.request(action,payload,true);
  applyData(result.data,true);
  if (message) toast(message);
  return result;
}

async function navigate(page) {
  if (!['home','friends','challenges','invitation','admin'].includes(page)) return;
  if (page === 'admin' && state.data?.user.role !== 'admin') return;
  state.page = page; render(); window.scrollTo({top:0,behavior:'auto'});
  $('#pageContent').focus({preventScroll:true});
  if (page === 'admin') await loadAdmin();
}

async function sync(showToast = false,force = false) {
  if (!state.data || state.syncing || (state.busy && !force) || document.hidden || !navigator.onLine) return;
  state.syncing = true;
  try { const result = await api.request('sync'); applyData(result.data,true); if (showToast) toast('已更新最新資料。'); }
  catch (error) { $('#syncLabel').textContent = '同步未完成'; if (showToast) toast(error.message); }
  finally { state.syncing = false; }
}

function scheduleSync() { clearInterval(pollTimer); if (!document.hidden && navigator.onLine && state.data) pollTimer = setInterval(() => sync(),60000); }
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){
    if(state.data&&state.entryDate!==taipeiDate())login().catch(error=>toast(error.message));
    else sync();
  }
  scheduleSync();
});
window.addEventListener('offline', () => { $('#offlineBanner').hidden = false; clearInterval(pollTimer); });
window.addEventListener('online', () => { $('#offlineBanner').hidden = true; sync(); scheduleSync(); });

async function initialize() {
  const button = $('#loginButton'); button.disabled = true; $('#loginStatus').textContent = '正在準備 LINE 登入…';
  try {
    if (!window.liff) await new Promise((resolve,reject) => { let count=0; const timer=setInterval(()=>{ if(window.liff){clearInterval(timer);resolve();}else if(++count>100){clearInterval(timer);reject(new Error('LINE 載入失敗，請確認網路後重試。'));}},100); });
    await window.liff.init({liffId:LIFF_ID}); state.initialized = true;
    if (window.liff.isLoggedIn()) await login();
    else { button.textContent = '使用 LINE 登入'; $('#loginStatus').textContent = '一起邀人來赴會。'; }
  } catch (error) { $('#loginStatus').textContent = error.message; button.textContent = '重新嘗試登入'; }
  finally { button.disabled = false; }
}

async function login() {
  $('#loginStatus').textContent = '正在開啟你的任務…';
  const result = await api.request('login',{},true);
  applyData(result.data,false); scheduleSync();
  state.entryDate=result.effect?.dailyCountdown?.date||taipeiDate();
  if(result.effect?.dailyCountdown?.show){state.pendingCountdown=result.effect.dailyCountdown;showDailyCountdown();}
}

$('#loginButton').addEventListener('click', async () => {
  const button = $('#loginButton'); if (button.disabled) return; button.disabled = true;
  try { if (!state.initialized) await initialize(); else if (!window.liff.isLoggedIn()) window.liff.login(); else await login(); }
  catch(error) { $('#loginStatus').textContent = error.message; button.textContent = '重新嘗試登入'; }
  finally { button.disabled = false; }
});

function showFriend(id) {
  const friend = state.data.friends.find(f=>f.friendId===id); if (!friend) return toast('朋友資料已更新，請重新選擇。');
  modal(friendDetail(friend,state.data.actions.filter(a=>a.friendId===id)));
  $('#modal').scrollTop=0;
}


function updateTaskDraft(form){
  const values=Object.fromEntries(new FormData(form));
  const progress={prayer:Number(values.prayer),care:Number(values.care),invitation:Number(values.invitation),testimony:values.testimony==='true',agreed:values.agreed==='true'};
  for(const button of form.querySelectorAll('[data-task-count],[data-task-toggle]')){
    const key=button.dataset.taskCount||button.dataset.taskToggle,done=typeof progress[key]==='number'?progress[key]>0:progress[key]===true;
    button.classList.toggle('is-done',done);button.closest('.task-row')?.classList.toggle('is-done',done);button.setAttribute('aria-pressed',String(done));
  }
  const completion=taskCompletion(progress);
  $('#modal [data-task-progress]').innerHTML=taskProgressBar(completion);
  $('#modal [data-task-caption]').textContent=completion.completed?'已完成':completion.steps+' / 3 項';
  form.querySelector('[data-task-save-status]').textContent='尚未儲存';
}
document.addEventListener('input',event=>{const form=event.target.closest('#progressForm');if(form)updateTaskDraft(form);});

function showNewFriend(position) {
  if (state.data.friends.length >= 9) return toast('九宮格已滿9位，請先整理原有朋友。');
  modal(friendForm(null,position));
}

function showChallenge(id) { const card=state.data.challenges.find(c=>c.challengeId===id); if (card) modal(challengeDetail(card)); }

function confirmation(title,copy,task,label = '確認') {
  modal(`<h2 id="modalTitle" class="modal-content-title">${esc(title)}</h2><p>${esc(copy)}</p>${formErrorHtml}<button id="confirmAction" class="button full" data-write>${esc(label)}</button>`);
  $('#confirmAction').addEventListener('click',()=>run(task),{once:false});
}

async function share(friendId,kind = 'invitation') {
  if (state.busy) return;
  await run(async()=>{
    let result;
    try { result = await shareInvitation(state.data.event,kind); }
    catch { return modal(kind==='task'?`<h2 id="modalTitle" class="modal-content-title">暫時無法分享圖卡</h2><p>請從 LINE 開啟邀約任務後再試一次，或先複製任務連結分享。</p><button class="button full" data-copy-task>複製任務連結</button>`:`<h2 id="modalTitle" class="modal-content-title">選擇其他分享方式</h2><p>這個環境暫時無法開啟 LINE 分享。你可以下載原圖，或複製聚會資訊後傳給朋友。</p><div class="stack"><a class="button" href="./assets/invitation.jpg" download="平安抵家正式邀請卡.jpg">下載邀請卡</a><button class="button secondary" data-copy-info>複製聚會資訊</button>${friendId?`<button class="text-button" data-confirm-share="${esc(friendId)}">我已使用其他方式實際送出</button>`:''}</div>`); }
    if (kind==='task') return toast(result==='cancelled'?'已取消分享。':result==='sent'?'分享已完成。':'任務連結已複製，可貼到 LINE 分享。');
    if (result==='cancelled') return toast('已取消分享，沒有記錄邀請行動。');
    if (friendId && result==='sent') {
      confirmation('記錄這次邀約？','確認已向這位朋友發出邀請，且這次尚未記錄。',async()=>{await mutate('friend.action',{friendId,type:'invitation'},'已記錄邀請行動。');closeModal();},'已送出，記錄邀請');
    } else if (friendId) {
      modal(`<h2 id="modalTitle" class="modal-content-title">聚會資訊已複製</h2><p>請貼到 LINE 對話，並下載邀請卡傳給朋友。複製本身不會更新邀約進度。</p><div class="stack"><a class="button secondary" href="./assets/invitation.jpg" download="平安抵家正式邀請卡.jpg">下載邀請卡</a><button class="button" data-confirm-share="${esc(friendId)}">我已實際送出邀請卡</button></div>`);
    } else toast(result==='sent'?'分享已完成。':'聚會資訊已複製，可貼到 LINE 傳給朋友。');
  });
}

$('#profileButton').addEventListener('click',()=>{
  if (!state.data || state.busy) return;
  const user=state.data.user;
  modal(`<h2 id="modalTitle" class="modal-content-title">${esc(user.displayName||'我的帳號')}</h2><p class="hint">你的任務賓果會跟著你的 LINE 帳號保留。</p><form id="profileForm" class="form"><label>希望怎麼稱呼你？<input name="name" maxlength="30" value="${esc(user.name)}" placeholder="選填"></label>${formErrorHtml}<button class="button" data-write>儲存稱呼</button></form><div class="divider"></div>${user.role==='admin'?'<button class="button secondary full" data-open-admin>進入管理後台</button>':''}<div class="legal-links" style="margin-top:20px"><a href="./privacy.html" target="_blank" rel="noopener">隱私權政策</a><a href="./terms.html" target="_blank" rel="noopener">使用條款</a></div><button class="text-button" data-privacy-request>申請刪除個人資料</button><br><button class="text-button" data-logout>重新登入／切換帳號</button>`);
});

document.addEventListener('click',async event=>{
  const button=event.target.closest('button,a'); if (!button || button.disabled || !state.data) return;
  const d=button.dataset;
  if('dismissCountdown' in d)return closeModal();
  if('openPersonal' in d){closeModal();return navigate('friends');}
  if (d.page) return navigate(d.page);
  if ('refresh' in d) return sync(true);
  if (d.friend) return showFriend(d.friend);
  if ('addFriend' in d) return showNewFriend(Number(d.addFriend));
  if (d.editFriend) { const f=state.data.friends.find(f=>f.friendId===d.editFriend); if(f) modal(friendForm(f,f.position)); return; }
  if (d.removeFriend) {
    const f=state.data.friends.find(f=>f.friendId===d.removeFriend);
    return confirmation('移除這位朋友？','移除「'+f.nickname+'」後，這一格會空出，統計與當前連線會重新計算。歷史行動紀錄會保留。',async()=>{await mutate('friend.remove',{friendId:f.friendId,confirm:true,expectedUpdatedAt:f.updatedAt},'已移除朋友，任務賓果已更新。');closeModal();},'確認移除');
  }
  if(d.taskCount||d.taskToggle){
    const form=button.closest('#progressForm');if(!form||state.busy)return;
    const key=d.taskCount||d.taskToggle,input=form.elements.namedItem(key);
    if(d.taskCount){
      const count=Number(input.value)||0;
      if(count>0){input.dataset.previousCount=String(count);input.value='0';}
      else input.value=String(Math.max(1,Number(input.dataset.previousCount)||0));
    }
    else if(key==='invitation')input.value=String(Number(input.value)>0?0:Math.max(1,Number(input.dataset.originalCount)||0));
    else input.value=String(input.value!=='true');
    updateTaskDraft(form);return;
  }
  if (d.shareFriend) return share(d.shareFriend);
  if ('shareTask' in d) return share(null,'task');
  if ('share' in d) return share();
  if (d.confirmShare) return confirmation('記錄這次邀約？','確認已向這位朋友發出邀請，且這次尚未記錄。',async()=>{await mutate('friend.action',{friendId:d.confirmShare,type:'invitation'},'已記錄邀請行動。');closeModal();},'確認已送出');
  if ('copyInfo' in d) { try { await copyText(invitationText(state.data.event)); toast('聚會資訊已複製。'); } catch(error){toast(error.message);} return; }
  if ('copyTask' in d) { try { await copyText(taskText(state.data.event)); toast('任務連結已複製。'); } catch(error){toast(error.message);} return; }
  if ('zoomPoster' in d) return modal('<h2 id="modalTitle" class="hint">平安抵家正式邀請卡</h2><img class="dialog-poster" src="./assets/invitation.jpg" alt="完整正式邀請卡">',true);
  if (d.challenge) {
    const card=state.data.challenges.find(c=>c.challengeId===d.challenge);
    return showChallenge(card.challengeId);
  }
  if ('privacyRequest' in d) return confirmation('申請刪除個人資料','管理員會收到申請並核對處理。處理後會清除姓名、頭像、朋友暱稱及備註，保留匿名的行動與管理紀錄。',async()=>{await mutate('privacy.request',{confirm:true},'已送出資料刪除申請。');closeModal();},'確認申請');
  if ('logout' in d) { window.liff.logout(); location.reload(); return; }
  if ('openAdmin' in d) { closeModal(); return navigate('admin'); }
  if (d.adminTab) { state.adminTab=d.adminTab; render(); return; }
  if (d.adminUser) return modal(adminUserForm(state.admin.users.find(u=>u.userId===d.adminUser),state.admin.revision));
  if (d.adminCard) return modal(adminCardForm(state.admin.challenges.find(c=>c.challengeId===d.adminCard),state.admin.revision));
  if ('adminExport' in d) return exportStats();
  if (d.viewContributions) return loadContributionPage(d.viewContributions,Number(d.offset||0));
  if (d.purgeTest || d.deleteUser) {
    const target=d.purgeTest||d.deleteUser, action=d.purgeTest?'admin.purgeTestUser':'admin.deleteUserData';
    return modal(`<h2 id="modalTitle" class="modal-content-title">確認清理指定帳號資料</h2><p>這會匿名化指定帳號及其朋友的個人資料，保留匿名紀錄。此操作無法由介面復原。</p><p class="hint">請輸入完整使用者識別碼確認：<br><code>${esc(target)}</code></p><form id="purgeForm" class="form" data-revision="${state.admin.revision}" data-id="${esc(target)}" data-action="${action}"><label>確認識別碼<input name="confirmation" required autocomplete="off"></label>${formErrorHtml}<button class="button danger" type="submit" data-write>確認清理這個帳號</button></form>`);
  }
});

document.addEventListener('submit',event=>{
  const form=event.target; if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const fields=Object.fromEntries(new FormData(form));
  run(async()=>{
    if (form.id==='friendForm') {
      const updating=!!form.dataset.id;
      const payload=updating?{friendId:form.dataset.id,expectedUpdatedAt:form.dataset.updated,...fields}:{position:Number(form.dataset.position),...fields};
      const result=await mutate(updating?'friend.update':'friend.create',payload,updating?'已儲存朋友資料。':'朋友已加入任務賓果。');
      showFriend(result.effect.friendId);
    } else if (form.id==='progressForm') {
      const payload={friendId:form.dataset.id,expectedUpdatedAt:form.dataset.updated};
      for(const key of ['prayer','care','invitation']){
        payload[key]=Number(fields[key]);
        if(!Number.isInteger(payload[key])||payload[key]<0||payload[key]>100000)throw new Error('次數請填入0至100000的整數。');
      }
      payload.testimony=fields.testimony==='true';payload.agreed=fields.agreed==='true';
      await mutate('friend.progress',payload,'任務進度已儲存。');showFriend(form.dataset.id);
    } else if (form.id==='profileForm') { await mutate('profile.update',fields,'稱呼已儲存。');closeModal(); }
    else if (form.id==='adminEventForm') {
      const settings={...fields,open:fields.open==='true'};
      await adminSave('admin.event',{event:settings,confirm:true},Number(form.dataset.revision));
    } else if (form.id==='adminUserForm') {
      await adminSave('admin.user',{targetUserId:form.dataset.id,...fields,isTest:fields.isTest==='true',confirm:true},Number(form.dataset.revision));closeModal();
    } else if (form.id==='adminCardForm') {
      await adminSave('admin.challenge',{challengeId:form.dataset.id,...fields,target:Number(fields.target),confirm:true},Number(form.dataset.revision));closeModal();
    } else if (form.id==='purgeForm') {
      await adminSave(form.dataset.action,{targetUserId:form.dataset.id,confirmation:fields.confirmation},Number(form.dataset.revision));closeModal();
    } else if (form.classList.contains('checkin-form')) {
      await adminSave('admin.checkin',{targetUserId:form.dataset.user,friendId:form.dataset.id,...fields,confirm:true},Number(form.dataset.revision));
    }
  });
});

async function loadAdmin() {
  try { const result=await api.request('admin.get');state.admin=result.admin;if(state.page==='admin')render(); }
  catch(error){toast(error.message);}
}

async function adminSave(action,payload,expectedRevision) {
  const checkinUser = $('#checkinUser')?.value;
  await mutate(action,{...payload,expectedRevision},'管理設定已儲存。');
  await loadAdmin();
  if (checkinUser && $('#checkinUser')) {
    $('#checkinUser').value = checkinUser;
    const result = await api.request('admin.friends',{targetUserId:checkinUser});
    $('#checkinContent').innerHTML = checkinList(result.friends,checkinUser,state.admin.revision);
  }
}

document.addEventListener('change',async event=>{
  if (event.target.id!=='checkinUser' || !event.target.value) return;
  const id=event.target.value;
  $('#checkinContent').innerHTML='<p class="hint">正在讀取名單…</p>';
  try {const result=await api.request('admin.friends',{targetUserId:id});if($('#checkinUser')?.value===id)$('#checkinContent').innerHTML=checkinList(result.friends,id,state.admin.revision);}
  catch(error){toast(error.message);}
});

async function exportStats() {
  await run(async()=>{
    const result=await api.request('admin.export');
    const lines=[['參與者','福音對象紀錄','已邀請','答應到會','用餐','測試帳號'],...result.export.map(u=>[u.name,u.friends,u.invited,u.agreed,u.meals,u.isTest?'是':'否'])];
    const url=URL.createObjectURL(new Blob([csvString(lines)],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='平安抵家邀約統計.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('統計資料已匯出。');
  });
}

initialize();

async function loadContributionPage(challengeId,offset=0) {
  await run(async()=>{ const result=await api.request('admin.contributions',{challengeId,offset});modal(contributionList(challengeId,result.contributions)); });
}
