import {icon} from './icons.js?v=2.2.0';
import {esc} from './ui.js?v=2.2.0';
import {BINGO_LINES} from './config.js?v=2.3.0';

const LINE_NAMES=['第一橫排','第二橫排','第三橫排','左直排','中直排','右直排','左上到右下斜線','右上到左下斜線'];

export function groupBoardHtml(data,animations={complete:new Set()}){
  const lines=data.groupLines||[],lit=new Set(lines.flatMap(id=>BINGO_LINES[id]||[]));
  const cards=data.challenges.map((c,position)=>`<button class="challenge-tile ${c.status} ${lit.has(position)?'group-line-lit':''} ${animations.complete.has(c.challengeId)?'new-completion':''}" data-challenge="${esc(c.challengeId)}" aria-label="${esc(c.title)}，${c.status==='completed'?'已達標':'已累積'+c.progress+(c.unit||'人次')+'，目標'+c.target+(c.unit||'人次')}"><span class="goal-icon ${c.status==='completed'?'completed-stamp':''}">${icon(c.status==='completed'?'check':c.icon||'leaf')}</span><strong>${esc(c.title)}</strong><span class="goal-purpose">${esc(c.summary)}</span><span class="card-progress"><b>${c.progress}</b> / ${c.target} ${esc(c.unit||'人次')}</span><span class="goal-meter" aria-hidden="true"><span style="width:${Math.min(100,Math.max(0,c.progress/c.target*100))}%"></span></span>${c.status==='completed'?'<span class="card-label">全體達標</span>':''}</button>`).join('');
  const overlay=lines.map(id=>{const path=BINGO_LINES[id];if(!path)return '';const first=path[0],last=path[2];return `<line x1="${first%3*100+50}" y1="${Math.floor(first/3)*100+50}" x2="${last%3*100+50}" y2="${Math.floor(last/3)*100+50}"/>`;}).join('');
  return `<div class="challenge-summary"><span>${icon('people')} 參與任務人數</span><span><strong>${Number(data.stats.participants)||0}</strong> 人</span></div><div class="group-board-wrap"><div class="challenge-grid" aria-label="團體任務九宮格">${cards}</div><svg class="group-line-overlay" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${overlay}</svg></div><p class="group-line-description">${lines.length?`已連線 ${lines.length} / 8 條：${lines.map(id=>LINE_NAMES[id]).join('、')}`:'已連線 0 / 8 條'}</p>`;
}

export function challengesView(data,animations={complete:new Set()}){
  return `<div class="page-top"><div><p class="eyebrow">每個人的一步，連成我們的同行</p><h1 class="page-title">團體任務賓果</h1></div>${icon('people')}</div>${groupBoardHtml(data,animations)}<button class="button full" data-page="friends">${icon('people')}我的任務賓果</button><button class="text-button" data-refresh>更新團體進度</button>`;
}

export function challengeDetail(card){
  return `<h2 id="modalTitle" class="modal-content-title">${esc(card.title)}</h2><p>${esc(card.description)}</p><div class="challenge-summary"><span>全體累積 <strong>${Number(card.progress)||0}</strong> / ${Number(card.target)||0} ${esc(card.unit||'人次')}</span><span>${card.status==='completed'?'已達標':'進行中'}</span></div><p class="hint">我的進度：${Number(card.myProgress)||0} ${esc(card.unit||'人次')}</p><button class="button full" data-open-personal>${icon('people')}我的任務賓果</button>`;
}
