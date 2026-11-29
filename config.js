export const APP_VERSION = '2.5.0';
export const BINGO_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const LIFF_ID = '2012848185-W3rVtWAv';
export const API_URL = 'https://script.google.com/macros/s/AKfycbzmkYVRBepPB_aojvY-XkBb7sWeE4ESKAwH3waJfMoR4lyZRSQ4c1aZtLfMhtMMzmmuLg/exec';
export const PUBLIC_ROOT = 'https://dmzk31.github.io/1224gospel/';
export const STAGES = [
  { id: 'remembered', label: '心中有你', icon: 'heart', detail: '已放在心上的具體朋友' },
  { id: 'invited', label: '已送出邀請', icon: 'envelope', detail: '已實際發出聚會邀請' },
  { id: 'agreed', label: '答應到會', icon: 'ticket', detail: '朋友已答應當天來聚會或用餐' }
];
export function friendStage(friend) {
  return STAGES.find(s=>s.id===(friend.status==='arrived'||friend.meal==='yes'?'agreed':friend.status))||STAGES[0];
}
export function taskCompletion(progress) {
  const kinds=[progress.prayer>0,progress.care>0,!!progress.testimony,progress.invitation>0,!!progress.agreed].filter(Boolean).length;
  const steps=progress.agreed?3:Math.min(3,kinds);
  return {steps,completed:steps===3};
}
export function friendProgress(friend) {
  const agreed=friend.status==='agreed'||friend.status==='arrived'||friend.meal==='yes';
  const progress={prayer:0,care:0,invitation:friend.status==='invited'||agreed?1:0,testimony:false,...friend.taskProgress,agreed};
  return {...progress,...taskCompletion(progress)};
}
export const RELATIONSHIPS = ['家人','同事','同學','朋友','鄰居','其他'];
export const ACTION_LABELS = { 'friend.create': '新增朋友', 'friend.edit': '修改朋友資料', 'friend.remove': '移除朋友', prayer: '為他禱告', care: '關心朋友', invitation: '發出邀請', phone: '電話邀請', joint: '共同邀請', share: '傳送邀請卡', testimony: '分享得救經歷', dinner: '邀請用餐', agree: '答應赴會', arrive: '實際赴會', status: '修正邀約階段', meal: '更新用餐意願' };
export const DEFAULT_EVENT = { title: '高雄市召會青職福音聚會', theme: '平安抵家', date: '2026-12-24', mealTime: '17:30', meetingTime: '19:00', location: '高雄市前金區新盛二街60號', tagline: '今晚！我想來點平安', open: true, retentionUntil: '2026-12-25' };
