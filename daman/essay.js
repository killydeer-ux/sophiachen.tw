// 作文：評分方式、四段寫法、每週題目（掛在 app.js 之後載入）
{
const $=i=>document.getElementById(i);
const say=t=>{try{const s=speechSynthesis;s.cancel();const v=s.getVoices().filter(v=>/zh/i.test(v.lang));let pref=null;try{pref=localStorage.getItem('daman_voice')}catch(e){}const vo=v.find(x=>x.name===pref)||v.find(x=>/zh[-_]TW/i.test(x.lang));String(t).split(/(?<=[。？！])/).filter(x=>x.trim()).forEach(x=>{const u=new SpeechSynthesisUtterance(x);u.lang='zh-TW';u.rate=.92;if(vo)u.voice=vo;s.speak(u)})}catch(e){}};
const EKEY='daman_essay_v1';
let E={done:{}};try{const t=JSON.parse(localStorage.getItem(EKEY)||'null');if(t)E=t}catch(e){}
const saveE=()=>{try{localStorage.setItem(EKEY,JSON.stringify(E))}catch(e){}};

const RUBRIC=[
 {k:'立意取材',p:3,good:'緊扣題目，選自己真正經歷過的事，有一兩個特別的細節（看到、聽到、想到什麼）。',bad:'離題、空泛（只寫「很好玩、很開心」），或寫成流水帳。',say:'第一項，立意取材，三分。要緊扣題目，寫自己真正經歷過的事，加一兩個特別的細節。最怕離題和流水帳。'},
 {k:'結構組織',p:3,good:'四段分明：開頭點題、中間兩段寫事情和感受、最後一段收尾回扣題目，段和段之間有連接詞。',bad:'不分段、段落長短差很多、結尾突然停掉。',say:'第二項，結構組織，三分。四段分明，開頭點題，中間兩段寫事情和感受，最後收尾回扣題目。最怕不分段、結尾突然停掉。'},
 {k:'遣詞造句',p:2,good:'用對詞語，句子通順，至少用一個修辭（譬喻、摹寫、排比）或一句成語。',bad:'口語太多（「然後、然後」「超級」），句子太長讀不順。',say:'第三項，遣詞造句，兩分。用詞正確、句子通順，至少用一個修辭或一句成語。最怕一直然後然後。'},
 {k:'錯別字、格式、標點',p:2,good:'幾乎沒有錯字，標點正確，直式格式對。',bad:'錯字多、整段只用逗號、標點放在一行的第一格。',say:'第四項，錯別字、格式、標點，兩分。幾乎沒有錯字，標點正確，格式對。最怕整段只用逗號。'}
];
const FOUR=[
 ['第 1 段　點題（約 40 字）','直接回答題目，最好用一個畫面開頭。例：「書桌右邊那盞黃色檯燈下，就是我的小天地。」'],
 ['第 2 段　寫事情（約 50 字）','具體寫一件事：什麼時候、在哪裡、做了什麼。用眼睛、耳朵、鼻子寫細節（摹寫）。'],
 ['第 3 段　寫感受（約 50 字）','這件事讓你有什麼感覺、想到什麼。可以用一個譬喻：「它像一個充電站……」'],
 ['第 4 段　收尾（約 40 字）','回到題目，寫出你學到什麼或以後的期望。最後一句呼應第一段。']
];
const FORMAT=['題目寫在第一行，上面空四格。','每一段開頭空兩格。','標點符號自己占一格，不可以寫在一行的第一格；遇到時擠在上一行最後一格旁邊。','引號在直式要寫成「﹁ ﹂」的直式樣子。','字數約 180 字就好，寫太多來不及檢查。','寫完留 3 分鐘：檢查錯字、標點、有沒有分四段。'];
const TOPICS=[
 ['1/22（五）','我最難忘的一場比賽','寫籃球校隊的一場比賽，重點放在某一個關鍵時刻和你的心情變化。'],
 ['1/29（五）','我的好朋友','用一兩件小事表現他的個性，不要只寫「他很善良」。'],
 ['2/12（五）','一次失敗的經驗','失敗不可怕，重點是第 3 段：你從中學到什麼。'],
 ['2/19（五）','我心目中的英雄','不一定是名人。寫他做過的一件事，和這件事為什麼讓你佩服。'],
 ['2/26（五）','我想改變的一件事','可以是自己的習慣，也可以是身邊的事。寫為什麼想改、打算怎麼做。'],
 ['3/5（五）','我的小天地（限時模擬）','南山示例題原題。照考試計時 25 分鐘，寫完當作考前模擬。']
];
const PLAN=[
 [0,3,'審題、列大綱','圈出題目關鍵字，在草稿紙寫四段各一個關鍵詞，不要寫整篇草稿。'],
 [3,8,'寫第 1 段','用一個畫面或一句話直接點題，3～4 行就好，不要寫太長。'],
 [8,13,'寫第 2 段','寫一件具體的事，加一個看到或聽到的細節。'],
 [13,18,'寫第 3 段','寫感受和想到什麼，放一個譬喻或成語。'],
 [18,21,'寫第 4 段','回到題目收尾，最後一句呼應開頭。一定要寫完。'],
 [21,25,'檢查','錯字、標點、有沒有分四段、每段開頭空兩格。']
];
const TIPS=['先選最熟的事寫，不要想最特別的。','不確定的字就換一個會寫的詞，不要停下來想。','時間不夠時，第 3 段寫短一點，也要先把第 4 段寫完；沒有結尾，結構分會被扣很多。','平常先準備 3 件事當「素材庫」：籃球比賽、柴犬、一次失敗。很多題目都能套用。','考試時拿到考卷先看作文題目，在草稿紙寫下想到的事，再去做選擇題，最後留 25 分鐘寫作文。'];
let TM=null;
const tick=()=>{if(!TM)return;const sec=Math.max(0,TM.end-Date.now())/1000|0;const used=25*60-sec;const ph=PLAN.findIndex(p=>used<p[1]*60);const k=ph<0?PLAN.length-1:ph;
 if(k!==TM.k){TM.k=k;say(sec?'現在：'+PLAN[k][2]+'。':'時間到。')}
 const el=$('tmr');if(el)el.innerHTML=sec?`<b style="font-size:46px;color:var(--blue);display:block;line-height:1.1">${String(sec/60|0).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}</b>現在：<b>${PLAN[k][2]}</b>　${PLAN[k][3]}`:'<b style="font-size:46px;color:var(--bad);display:block">時間到</b>停筆，拍照傳給媽媽。';
 if(!sec){clearInterval(TM.iv);TM.done=1}};
function view(){
 const m=$('main');document.querySelectorAll('.navb').forEach(b=>b.classList.toggle('on',b.dataset.go==='essay'));
 m.innerHTML=`<section class="wrap"><button class="link" data-go="home">← 回單元列表</button><h1>作文</h1>
 <p class="sub">南山國語卷最後有一篇作文：約 180 字、四段、直式書寫，占 10 分。寒假開始，每週五寫一篇，限時 25 分鐘，寫在直式稿紙上，拍照給媽媽傳給 Claude 評分。</p>
 <h2>怎麼評分</h2><p class="sub">照國中會考作文的四個標準來看。南山沒有公布怎麼分配 10 分，下面是我們練習用的分法。</p>
 <div class="units">${RUBRIC.map((r,i)=>`<div class="q"><b style="font-size:19px">${r.k}　<span style="color:var(--blue)">${r.p} 分</span></b><p style="margin:6px 0 4px"><span style="color:var(--ok);font-weight:700">拿分：</span>${r.good}</p><p style="margin:0"><span style="color:var(--bad);font-weight:700">扣分：</span>${r.bad}</p><div class="ctrl"><button class="btn" data-say="${i}">朗讀</button></div></div>`).join('')}</div>
 <h2>四段怎麼寫</h2><div class="q">${FOUR.map(f=>`<p style="margin:0 0 10px"><b>${f[0]}</b><br>${f[1]}</p>`).join('')}<div class="ctrl"><button class="btn" id="sayfour">朗讀</button></div></div>
 <h2>25 分鐘怎麼寫完</h2><p class="sub">照這張時間表寫，按「開始計時」會倒數，每到下一步會念出來提醒。</p>
 <div class="q"><ol style="margin:0;padding-left:1.4em">${PLAN.map(p=>`<li style="margin:4px 0"><b>${p[0]}～${p[1]} 分　${p[2]}</b>：${p[3]}</li>`).join('')}</ol>
 <p style="margin:12px 0 4px"><b>寫不完怎麼辦</b></p><ul style="margin:0;padding-left:1.2em">${TIPS.map(t=>`<li>${t}</li>`).join('')}</ul>
 <div class="result" id="tmr" style="margin-top:14px">${TM&&!TM.done?'':'按下面的按鈕開始計時 25 分鐘'}</div>
 <div class="ctrl"><button class="btn fill" id="tstart">${TM&&!TM.done?'重新計時':'開始計時 25 分鐘'}</button><button class="btn" id="tstop">停止</button><button class="btn" id="sayplan">朗讀時間表</button></div></div>
 <h2>直式稿紙格式</h2><div class="q"><ul style="margin:0;padding-left:1.2em">${FORMAT.map(x=>`<li>${x}</li>`).join('')}</ul></div>
 <h2>每週題目</h2><p class="sub">日期和寒假行事曆一樣。寫完按「寫完了」做紀錄。</p>
 <div class="secs">${TOPICS.map((t,i)=>`<div class="sec"><span>${t[0]}</span><b style="font-size:19px">${t[1]}</b><span>${t[2]}</span><div class="ctrl" style="margin-top:8px">${E.done[i]?`<button class="btn" data-undo="${i}">已寫完 ${E.done[i]}</button>`:`<button class="btn fill" data-done="${i}">寫完了</button>`}</div></div>`).join('')}</div></section>`;
 window.scrollTo(0,0);tick();
}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g&&g.dataset.go==='essay'){view();return}
 const s=e.target.closest('[data-say]');if(s){say(RUBRIC[+s.dataset.say].say);return}
 if(e.target.id==='tstart'){if(TM)clearInterval(TM.iv);TM={end:Date.now()+25*60*1000,k:-1};TM.iv=setInterval(tick,1000);tick();return}
 if(e.target.id==='tstop'){if(TM){clearInterval(TM.iv);TM=null}const el=$('tmr');if(el)el.textContent='已停止';return}
 if(e.target.id==='sayplan'){say('二十五分鐘怎麼寫完。'+PLAN.map(p=>`${p[0]}到${p[1]}分鐘，${p[2]}，${p[3]}`).join('。'));return}
 if(e.target.id==='sayfour'){say('四段怎麼寫。'+FOUR.map(f=>f[0].replace(/（.+）/,'')+'，'+f[1]).join('。'));return}
 const d=e.target.closest('[data-done]');if(d){const t=new Date();E.done[d.dataset.done]=`${t.getMonth()+1}/${t.getDate()}`;saveE();view();return}
 const u=e.target.closest('[data-undo]');if(u){delete E.done[u.dataset.undo];saveE();view()}
});
}
