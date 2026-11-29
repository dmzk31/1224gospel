import {icon} from './icons.js?v=2.2.0';
import {esc} from './ui.js?v=2.2.0';
import {BINGO_LINES} from './config.js?v=2.2.0';

const LINE_NAMES=['第一橫排','第二橫排','第三橫排','左直排','中直排','右直排','左上到右下斜線','右上到左下斜線'];

export function groupBoardHtml(data,animations={complete:new Set()}){
  const lines=data.groupLines||[],lit=new Set(lines.flatMap(id=>BINGO_LINES[id]||[]));
  const cards=data.challenges.map((c,position)=>`<button class="challenge-tile ${c.status} ${lit.has(position)?'group-line-lit':''} ${animations.complete.has(c.challengeId)?'new-completion':''}" data-challenge="${esc(c.challengeId)}" aria-label="${esc(c.title)}，${c.status==='completed'?'已達標':'已累積'+c.progress+'筆，目標'+c.target+'筆'}"><span class="goal-icon ${c.status==='completed'?'completed-stamp':''}">${icon(c.status==='completed'?'check':c.icon||'leaf')}</span><strong>${esc(c.title)}</strong><span class="goal-purpose">${esc(c.summary)}</span><span class="card-progress"><b>${c.progress}</b> / ${c.target} 筆</span><span class="goal-meter" aria-hidden="true"><span style="width:${Math.min(100,Math.max(0,c.progress/c.target*100))}%"></span></span><span class="card-label">${c.status==='completed'?'全體達標':'個人賓果自動加總'}</span></button>`).join('');
  const overlay=lines.map(id=>{const path=BINGO_LINES[id];if(!path)return '';const first=path[0],last=path[2];return `<line x1="${first%3*100+50}" y1="${Math.floor(first/3)*100+50}" x2="${last%3*100+50}" y2="${Math.floor(last/3)*100+50}"/>`;}).join('');
  return `<div class="challenge-summary"><span>全體達標 <strong>${data.stats.challenges}</strong> / 9 項</span><span class="group-line-count">${icon('target')}連成 <b>${lines.length}</b> / 8 條線</span></div><div class="group-board-wrap"><div class="challenge-grid" aria-label="9項自動加總團體任務九宮格">${cards}</div><svg class="group-line-overlay" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${overlay}</svg></div><p class="group-line-description">${lines.length?`已連線：${lines.map(id=>LINE_NAMES[id]).join('、')}`:'橫排、直排或斜線上的3項目標都達標，就會自動連線。'}</p>`;
}

export function challengesView(data,animations={complete:new Set()}){
  return `<div class="page-top"><div><p class="eyebrow">每個人的一步，連成我們的同行</p><h1 class="page-title">團體任務賓果</h1><p class="intro">所有人的個人賓果，自動加總在這裡。<br>在「我的任務賓果」更新進度，就會一起點亮團體目標。</p></div>${icon('people')}</div>${groupBoardHtml(data,animations)}<p class="hint">每項任務中，同一帳號的同一位朋友只計一次。不同帳號可能記錄同一位朋友，筆數不代表不重複實際人數；移除朋友或修正邀約階段後，成果會跟著重算。</p><button class="button full" data-page="friends">${icon('people')}我的任務賓果</button><button class="text-button" data-refresh>更新團體進度</button>`;
}

export function challengeDetail(card){
  const source={C01:'個人卡中已記錄「為他禱告」的朋友',C02:'個人卡中目前已邀請、答應或赴會的朋友',C06:'個人卡中已記錄「見面關心」的朋友',C07:'個人卡中已實際送出邀請卡的朋友',C08:'個人卡中已記錄「電話邀請」的朋友',C13:'個人卡中已記錄「分享見證」的朋友',C14:'個人卡中已邀請用餐或確認用餐的朋友',C15:'個人卡中目前已答應或赴會的朋友',C16:'個人卡中目前已實際赴會的朋友'}[card.challengeId]||'個人任務賓果的進度';
  return `<p class="eyebrow">從每個人的個人賓果，自動加總</p><h2 id="modalTitle" class="modal-content-title">${esc(card.title)}</h2><p>${esc(card.description)}</p><div class="challenge-summary"><span>全體累積 <strong>${Number(card.progress)||0}</strong> / ${Number(card.target)||0} 筆</span><span>${card.status==='completed'?'已達標':'進行中'}</span></div><p>計算來源：${source}。</p><p class="hint">你的個人賓果目前貢獻 ${Number(card.myProgress)||0} 筆。每位朋友在這項任務只計一次，進度會隨個人賓果自動更新。</p><button class="button full" data-open-personal>${icon('people')}我的任務賓果</button>`;
}
