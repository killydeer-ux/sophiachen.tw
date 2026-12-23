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
 ['起：第 1 段　點題（約 40 字）','開門見山，直接回答題目。可以用一個畫面開頭。例：「我最難忘的一場比賽，是六年級的冠軍賽。」'],
 ['承：第 2 段　接著寫事情（約 50 字）','把事情寫清楚：什麼時候、在哪裡、發生什麼。加一個看到或聽到的細節（摹寫）。'],
 ['轉：第 3 段　寫轉折和感受（約 50 字）','最重要的一段。事情有了變化，或你的想法改變了。常用句子：「可是……」「沒想到……」「後來我才發現……」「從那次以後……」'],
 ['合：第 4 段　收尾（約 40 字）','回到題目，寫出你學到什麼或以後怎麼做。最後一句呼應第一段。']
];
const EX=[
 ['我最難忘的一場比賽（寫事）',['起：六年級冠軍賽，最後十秒我們落後一分。','承：球傳到我手上，我心跳得好快，觀眾一直大喊。我跳起來投籃。','轉：球彈出籃框，我以為輸了。沒想到隊友搶到籃板補進，我們贏了。我才發現，籃球不是一個人的比賽。','合：那場比賽讓我學會相信隊友，以後我也要當隊友最可靠的那個人。']],
 ['我的好朋友（寫人）',['起：我的好朋友是博鈞，他總是笑咪咪的。','承：有一次我忘了帶便當，他二話不說把飯分一半給我。','轉：本來我以為他只是愛開玩笑，那天才發現他其實很細心，會注意別人需要什麼。','合：有這樣的朋友真幸運，我也想像他一樣，做一個會照顧別人的人。']],
 ['一次失敗的經驗（寫事）',['起：五年級的國語考試，是我考過最低分的一次。','承：考卷發下來，滿滿的紅字，我把考卷藏在書包最底層。','轉：媽媽沒有罵我，陪我一題一題訂正。我才發現，錯的題目其實都是粗心。','合：失敗不可怕，可怕的是不知道錯在哪裡。從那次以後，我寫完一定再檢查一次。']]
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
const KINDS=[
 ['寫人','我的好朋友、我心目中的英雄',['他是誰，給你的第一個印象','一件小事，表現他的個性','你從他身上感受到或學到什麼','他對你的意義，回扣題目']],
 ['寫事','最難忘的比賽、一次失敗的經驗、想改變的一件事',['點出是什麼事、當時的心情','經過：起因、最關鍵的那一刻','你的感受，學到什麼','收尾：以後會怎麼做']],
 ['寫物','我的寶貝、一樣東西',['它是什麼、怎麼來的','它的樣子（看到、摸到、聽到）','它背後的故事','它對你的意義']],
 ['寫地方','我的小天地、一個地方',['在哪裡','它的樣子、你在那裡做什麼','你在那裡的感受（用一個譬喻）','它對你的意義']]
];
const OPEN=[['畫面開頭','先寫一個看得到的畫面：「書桌右邊那盞黃色檯燈下……」'],['問句開頭','先問一個問題：「什麼東西陪我最久？」'],['一句話點題','第一句就回答題目：「我最難忘的一場比賽，是六年級的冠軍賽。」']];
const CLOSE=[['首尾呼應','最後一句回到開頭的畫面或那句話。'],['展望未來','寫以後會怎麼做、希望怎樣。'],['點出道理','用一句話寫出學到的事。']];
const MODEL={t:'我的寶貝',p:[
 ['我的寶貝不是手機，也不是玩具，而是一顆磨得發亮的舊籃球。','起：一句話點題，直接說寶貝是什麼。'],
 ['它是我加入校隊那天，爸爸送給我的。球皮上的紋路已經快磨平了，拍起來「咚咚」作響，上面還有隊友們的簽名。','承：怎麼來的＋樣子。「磨平了」是看到，「咚咚」是聽到（摹寫）。'],
 ['剛進校隊時，我投籃常常失手，好幾次都想放棄。可是每次抱著它到球場練習，它就像一位不說話的教練，陪我流汗，也看著我一次比一次進步。','轉：從想放棄到一次比一次進步，這就是轉折。「像一位不說話的教練」是譬喻。'],
 ['這顆舊籃球雖然不再漂亮，卻記錄了我所有的努力。升上國中以後，我會帶著它，繼續朝更高的籃框前進。','合：回到題目說它的意義（首尾呼應），再加一句展望未來。']
]};
const MUST=[
 ['摹寫','1 次以上','放在「承」。寫看到、聽到、聞到、摸到的。','球拍起來「咚咚」作響。／汗水從額頭滴到地板上。'],
 ['譬喻','1 次','放在「轉」或「合」。用「像……一樣」。','它像一位不說話的教練。／我的心跳得像打鼓一樣。'],
 ['成語','1～2 個','用自己確定會寫的，寫錯字反而扣分。','全力以赴、恍然大悟、迫不及待'],
 ['轉折句','1 次','放在「轉」。','可是……／沒想到……／後來我才發現……'],
 ['首尾呼應','1 次','最後一句回到第一段的畫面或那句話。','開頭寫「舊籃球」，結尾也寫「這顆舊籃球」。'],
 ['排比','有就加分','三句開頭一樣。很花字數，寫得順再用，不用硬塞。','它陪我練球，陪我流汗，陪我長大。']
];
const IDIOMS=[['開心','得意洋洋、興高采烈、心花怒放'],['難過','垂頭喪氣、熱淚盈眶、心灰意冷'],['緊張','手忙腳亂、心驚膽跳、提心吊膽'],['努力','全力以赴、一鼓作氣、堅持到底'],['明白了','恍然大悟、豁然開朗'],['很想要','迫不及待、念念不忘']];
const PLAN=[
 [0,3,'審題、列大綱','圈出題目關鍵字，在草稿紙寫四段各一個關鍵詞，不要寫整篇草稿。'],
 [3,8,'起：寫第 1 段','用一個畫面或一句話直接點題，3～4 行就好，不要寫太長。'],
 [8,13,'承：寫第 2 段','寫一件具體的事，加一個看到或聽到的細節。'],
 [13,18,'轉：寫第 3 段','寫轉折和感受，放一個譬喻或成語。'],
 [18,21,'合：寫第 4 段','回到題目收尾，最後一句呼應開頭。一定要寫完。'],
 [21,25,'檢查','錯字、標點、分四段，再看「每篇都要放進去的東西」有沒有漏。']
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
 <h2>四段怎麼寫：起承轉合</h2><p class="sub">一篇作文分四段，就是「起、承、轉、合」。轉這一段寫得好，文章就不會像流水帳。</p><div class="q">${FOUR.map(f=>`<p style="margin:0 0 10px"><b>${f[0]}</b><br>${f[1]}</p>`).join('')}<div class="ctrl"><button class="btn" id="sayfour">朗讀</button></div></div>
 <h2>起承轉合舉例</h2><p class="sub">寫之前先在草稿紙列出這四行，再照著寫成四段。</p>
 <div class="units">${EX.map((x,i)=>`<div class="q"><b style="font-size:19px">${x[0]}</b><ul style="margin:6px 0 0;padding-left:1.2em;list-style:none">${x[1].map(y=>`<li style="margin:4px 0"><b style="color:var(--blue)">${y[0]}</b>${y.slice(1)}</li>`).join('')}</ul><div class="ctrl"><button class="btn" data-sayex="${i}">朗讀</button></div></div>`).join('')}</div>
 <h2>每篇都要放進去的東西</h2><p class="sub">180 字的短文，不用每種修辭都塞，照這個數量就夠。寫完自己打勾檢查，Claude 批改時也會照這張表看。</p>
 <div class="q" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:16px"><thead><tr style="text-align:left;border-bottom:1.5px solid var(--line)"><th style="padding:6px">項目</th><th style="padding:6px">幾次</th><th style="padding:6px">怎麼用</th><th style="padding:6px">例子</th></tr></thead><tbody>${MUST.map(m=>`<tr style="border-bottom:1px solid var(--line);vertical-align:top"><td style="padding:6px;font-weight:700;white-space:nowrap">${m[0]}</td><td style="padding:6px;color:var(--blue);font-weight:700;white-space:nowrap">${m[1]}</td><td style="padding:6px">${m[2]}</td><td style="padding:6px;color:var(--mute)">${m[3]}</td></tr>`).join('')}</tbody></table>
 <p style="margin:14px 0 6px"><b>寫完打勾</b></p><div style="display:flex;flex-wrap:wrap;gap:8px 16px">${MUST.map((m,i)=>`<label style="display:flex;gap:6px;align-items:center;min-height:36px"><input type="checkbox" class="chk" style="width:20px;height:20px">${m[0]}</label>`).join('')}<label style="display:flex;gap:6px;align-items:center;min-height:36px"><input type="checkbox" class="chk" style="width:20px;height:20px">分四段、每段空兩格</label><label style="display:flex;gap:6px;align-items:center;min-height:36px"><input type="checkbox" class="chk" style="width:20px;height:20px">檢查過錯字和標點</label></div></div>
 <h2>成語備用庫</h2><p class="sub">先背熟這幾組，寫的時候依心情挑一個用。</p>
 <div class="units">${IDIOMS.map(x=>`<div class="q"><b>${x[0]}</b><div>${x[1]}</div></div>`).join('')}</div>
 <h2>整篇架構：先看是哪一種題目</h2><p class="sub">拿到題目先判斷是寫人、寫事、寫物還是寫地方，四段照下面的順序寫。</p>
 <div class="units">${KINDS.map(k=>`<div class="q"><b style="font-size:19px">${k[0]}</b><div style="color:var(--mute);font-size:15px">例：${k[1]}</div><ol style="margin:8px 0 0;padding-left:1.4em">${k[2].map(x=>`<li>${x}</li>`).join('')}</ol></div>`).join('')}</div>
 <div class="units"><div class="q"><b style="font-size:19px">開頭三招</b><ul style="margin:6px 0 0;padding-left:1.2em">${OPEN.map(x=>`<li><b>${x[0]}</b>：${x[1]}</li>`).join('')}</ul></div><div class="q"><b style="font-size:19px">結尾三招</b><ul style="margin:6px 0 0;padding-left:1.2em">${CLOSE.map(x=>`<li><b>${x[0]}</b>：${x[1]}</li>`).join('')}</ul></div></div>
 <h2>範文：${MODEL.t}</h2><p class="sub">寫物的題目。黑字是文章，藍字說明每一段在做什麼。</p>
 <div class="q">${MODEL.p.map(x=>`<p style="margin:0 0 4px;text-indent:2em">${x[0]}</p><p style="margin:0 0 12px;color:var(--blue);font-size:15px">${x[1]}</p>`).join('')}<div class="ctrl"><button class="btn" id="saymodel">朗讀範文</button></div></div>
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
 const sx=e.target.closest('[data-sayex]');if(sx){const x=EX[+sx.dataset.sayex];say(x[0].replace(/（.+）/,'')+'。'+x[1].join(''));return}
 if(e.target.id==='saymodel'){say(MODEL.t+'。'+MODEL.p.map(x=>x[0]).join(''));return}
 if(e.target.id==='sayplan'){say('二十五分鐘怎麼寫完。'+PLAN.map(p=>`${p[0]}到${p[1]}分鐘，${p[2]}，${p[3]}`).join('。'));return}
 if(e.target.id==='sayfour'){say('四段怎麼寫，起承轉合。'+FOUR.map(f=>f[0].replace(/（.+）/,'')+'，'+f[1]).join('。'));return}
 const d=e.target.closest('[data-done]');if(d){const t=new Date();E.done[d.dataset.done]=`${t.getMonth()+1}/${t.getDate()}`;saveE();view();return}
 const u=e.target.closest('[data-undo]');if(u){delete E.done[u.dataset.undo];saveE();view()}
});
}
