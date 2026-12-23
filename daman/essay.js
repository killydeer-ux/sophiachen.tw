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
 ['12/26（六）','我的小天地','南山示例題。寫你最常待的一個角落：書桌、房間、籃球場邊都可以。'],
 ['1/2（六）','一場難忘的比賽','寫籃球校隊的一場比賽，重點放在某一個關鍵時刻和你的心情變化。'],
 ['1/9（六）','我最感謝的人','選一個人、一件他為你做的事，不要把所有優點全部列出來。'],
 ['1/16（六）','一次失敗的經驗','失敗不可怕，重點是第 3 段：你從中學到什麼。'],
 ['1/23（六）','寒假裡的一件事','寒假開始。只寫一件事，寫細一點。'],
 ['1/30（六）','我的寶貝','一樣東西（或柴犬），寫它的樣子和它背後的故事。'],
 ['2/13（六）','旅行中的發現','過年出國回來寫：一個在旅途中看到、讓你想了很久的畫面。'],
 ['2/20（六）','讓我改變的一句話','誰說的、在什麼情況下說的、你怎麼改變。'],
 ['2/27（六）','我的好朋友','用一兩件小事表現他的個性，不要只寫「他很善良」。'],
 ['3/6（六）','我想進入的國中','考前最後一篇。寫你想在國中做的事和你的準備。']
];
function view(){
 const m=$('main');document.querySelectorAll('.navb').forEach(b=>b.classList.toggle('on',b.dataset.go==='essay'));
 m.innerHTML=`<section class="wrap"><button class="link" data-go="home">← 回單元列表</button><h1>作文</h1>
 <p class="sub">南山國語卷最後有一篇作文：約 180 字、四段、直式書寫，占 10 分。每週六寫一篇，限時 25 分鐘，寫在直式稿紙上，拍照給媽媽傳給 Claude 評分。</p>
 <h2>怎麼評分</h2><p class="sub">照國中會考作文的四個標準來看。南山沒有公布怎麼分配 10 分，下面是我們練習用的分法。</p>
 <div class="units">${RUBRIC.map((r,i)=>`<div class="q"><b style="font-size:19px">${r.k}　<span style="color:var(--blue)">${r.p} 分</span></b><p style="margin:6px 0 4px"><span style="color:var(--ok);font-weight:700">拿分：</span>${r.good}</p><p style="margin:0"><span style="color:var(--bad);font-weight:700">扣分：</span>${r.bad}</p><div class="ctrl"><button class="btn" data-say="${i}">朗讀</button></div></div>`).join('')}</div>
 <h2>四段怎麼寫</h2><div class="q">${FOUR.map(f=>`<p style="margin:0 0 10px"><b>${f[0]}</b><br>${f[1]}</p>`).join('')}<div class="ctrl"><button class="btn" id="sayfour">朗讀</button></div></div>
 <h2>直式稿紙格式</h2><div class="q"><ul style="margin:0;padding-left:1.2em">${FORMAT.map(x=>`<li>${x}</li>`).join('')}</ul></div>
 <h2>每週題目</h2><p class="sub">寒假的日期等數學家教的時間排好後會再調整。寫完按「寫完了」做紀錄。</p>
 <div class="secs">${TOPICS.map((t,i)=>`<div class="sec"><span>${t[0]}</span><b style="font-size:19px">${t[1]}</b><span>${t[2]}</span><div class="ctrl" style="margin-top:8px">${E.done[i]?`<button class="btn" data-undo="${i}">已寫完 ${E.done[i]}</button>`:`<button class="btn fill" data-done="${i}">寫完了</button>`}</div></div>`).join('')}</div></section>`;
 window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g&&g.dataset.go==='essay'){view();return}
 const s=e.target.closest('[data-say]');if(s){say(RUBRIC[+s.dataset.say].say);return}
 if(e.target.id==='sayfour'){say('四段怎麼寫。'+FOUR.map(f=>f[0].replace(/（.+）/,'')+'，'+f[1]).join('。'));return}
 const d=e.target.closest('[data-done]');if(d){const t=new Date();E.done[d.dataset.done]=`${t.getMonth()+1}/${t.getDate()}`;saveE();view();return}
 const u=e.target.closest('[data-undo]');if(u){delete E.done[u.dataset.undo];saveE();view()}
});
}
