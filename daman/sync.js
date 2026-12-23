// 登入＋雲端進度（先登入，再載入課程程式）
{
const API='https://script.google.com/macros/s/AKfycbzL5oYEDrC8Y9OK6NrbMcNqeVs5_ZjrdKlWBa93n-R4cQ6YAHs70e_mj0LbaajFl5It/exec';
const SK='daman_v1',EK='daman_essay_v1',LK='daman_login',OK_='daman_owner',UK=n=>'daman_u_'+n;
const NAMES0=['陳玗樊','許博鈞','周廣','媽媽'];
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const J=s=>{try{return s?JSON.parse(s):null}catch(e){return null}};
const post=b=>fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(b)}).then(r=>r.json());
const main=$('main');
let me=null,lastSent='',state='';

/* 合併兩份進度：背過的卡、最高分、過關都取聯集；錯題庫用比較新的那份 */
function merge(a,b){
 if(!a)return b;if(!b)return a;
 const A=a.S||{},B=b.S||{},S={};const newer=(a.t||0)>=(b.t||0)?A:B;
 S.known=Object.assign({},A.known,B.known);for(const k in A.known)S.known[k]=Math.max(A.known[k]||0,(B.known||{})[k]||0);
 S.best=Object.assign({},A.best,B.best);for(const k in A.best)if(B.best&&B.best[k]!=null)S.best[k]=Math.max(A.best[k],B.best[k]);
 S.passed=Object.assign({},A.passed,B.passed);
 S.hist={};new Set([...Object.keys(A.hist||{}),...Object.keys(B.hist||{})]).forEach(k=>{const x=(A.hist||{})[k]||[],y=(B.hist||{})[k]||[];S.hist[k]=x.length>=y.length?x:y});
 S.wrong=Object.assign({},newer.wrong||{});
 S.seeded=A.seeded||B.seeded||0;
 const E={done:Object.assign({},(a.E||{}).done,(b.E||{}).done)};
 return{S:Object.assign({},A,B,S),E,t:Math.max(a.t||0,b.t||0)};
}
const readLocal=()=>({S:J(ls.get(SK))||{},E:J(ls.get(EK))||{done:{}}});
const summary=d=>({known:Object.values(d.S.known||{}).filter(v=>v===2).length,passed:Object.keys(d.S.passed||{}).filter(k=>d.S.passed[k]).length,wrong:Object.keys(d.S.wrong||{}).length,essays:Object.keys((d.E||{}).done||{}).length});

function chip(){const c=$('who');if(!c||!me)return;c.innerHTML=`${esc(me.name)}・${state}　<button class="link" id="logout" style="color:#fff;min-height:0;padding:0;text-decoration:underline">登出</button>`;}

/* 每 15 秒看一次有沒有新進度，有就存上雲端 */
async function push(force){
 if(!me)return;const d=readLocal();const s=JSON.stringify(d);
 if(!force&&s===lastSent)return;
 const cur=J(ls.get(UK(me.name)))||{};const t=s===cur.s?cur.t:Date.now();
 ls.set(UK(me.name),JSON.stringify({s,t}));
 state='同步中…';chip();
 try{const r=await post({action:'dmSave',name:me.name,pw:me.pw,data:Object.assign(d,{t}),summary:summary(d)});
  if(r.ok){lastSent=s;state='已存到雲端';}else state='沒存到：'+(r.error||'');}
 catch(e){state='離線，先存在這台';}
 chip();
}

function loadApp(){
 ['u1.js','u2.js','u3.js','app.js','essay.js'].reduce((p,f)=>p.then(()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'?v=8';s.onload=ok;s.onerror=no;document.body.appendChild(s)})),Promise.resolve())
 .then(()=>{lastSent='';setInterval(push,15000);push();});
}

async function enter(name,pw,remember){
 const msg=$('lmsg');if(msg)msg.textContent='登入中…';
 let r=null;try{r=await post({action:'dmLoad',name,pw})}catch(e){r=null}
 const saved=J(ls.get(LK));
 if(!r){ // 連不上網路：記得帳號的話先用這台的進度
  if(saved&&saved.name===name&&saved.pw===pw){r={ok:true,role:saved.role||'',data:null,off:1}}
  else{if(msg)msg.textContent='連不上網路，請稍後再試。';return}
 }
 if(!r.ok){if(saved&&saved.name===name)ls.del(LK);if(!msg)showLogin();const m2=$('lmsg');if(m2)m2.textContent=(r.error||'登入失敗')+'，請再試一次。';return}
 const parent=(r.role||'').indexOf('家長')>=0;
 // 目前在這台上的進度屬於誰：先收好，不要弄丟
 const owner=ls.get(OK_);const cur=readLocal();const hasCur=ls.get(SK)!=null;
 if(hasCur&&owner&&owner!==name){const o=J(ls.get(UK(owner)))||{};const s=JSON.stringify(cur);ls.set(UK(owner),JSON.stringify({s,t:s===o.s?o.t:Date.now()}))}
 let mine=null;const u=J(ls.get(UK(name)));if(u)mine=Object.assign(J(u.s)||{},{t:u.t||0});
 if(hasCur&&owner===name)mine=merge(mine,Object.assign(cur,{t:(u&&u.t)||0}));
 if(hasCur&&!owner&&!parent)mine=merge(mine,Object.assign(cur,{t:0})); // 還沒登入前做的進度，算給第一個登入的學生
 let all=merge(r.data,mine)||{S:{},E:{done:{}}};
 all.S=Object.assign({known:{},best:{},passed:{},wrong:{},hist:{}},all.S);
 if(name!=='陳玗樊'&&!all.S.seeded)all.S.seeded=1; // 書上的錯題只屬於玗樊
 ls.set(SK,JSON.stringify(all.S));ls.set(EK,JSON.stringify(all.E||{done:{}}));ls.set(OK_,name);
 me={name,pw,parent};state=r.off?'離線，先存在這台':'已登入';
 if(remember)ls.set(LK,JSON.stringify({name,pw,role:r.role}));
 const nav=document.querySelector('.top nav');
 if(nav&&!$('who')){if(parent)nav.insertAdjacentHTML('afterbegin','<button class="navb" data-go="kids" data-v="kids">孩子進度</button>');nav.insertAdjacentHTML('beforeend','<span id="who" style="color:#fff;font-size:14px;align-self:center;margin-left:6px"></span>')}
 chip();loadApp();
}

function showLogin(){
 main.innerHTML=`<section class="wrap" style="max-width:520px"><h1>登入</h1><p class="sub">先選名字，再輸入密碼（媽媽直接點名字就好）。登入後，換手機或平板進度也會跟著走。</p>
 <div id="names" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px"></div>
 <input id="pw" type="password" inputmode="numeric" autocomplete="current-password" placeholder="密碼" style="font:inherit;width:100%;min-height:48px;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)">
 <label style="display:flex;gap:8px;align-items:center;margin:12px 0;color:var(--mute)"><input type="checkbox" id="rem" checked>這台記住我，下次不用再輸入</label>
 <button class="btn fill wide" id="go" disabled>登入</button><p id="lmsg" class="sub" style="margin-top:10px"></p></section>`;
 let pick=null;const draw=ns=>{$('names').innerHTML=ns.map(n=>`<button class="tab${n===pick?' on':''}" data-n="${esc(n)}">${esc(n)}</button>`).join('');$('names').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{pick=b.dataset.n;if(pick==='媽媽'){enter('媽媽','',$('rem').checked);return}draw(ns);$('go').disabled=false;$('pw').focus()})};
 draw(NAMES0);post({action:'dmNames'}).then(r=>{if(r.ok)draw(r.names)}).catch(()=>{});
 const go=()=>{if(pick&&$('pw').value)enter(pick,$('pw').value,$('rem').checked)};
 $('go').onclick=go;$('pw').onkeydown=e=>{if(e.key==='Enter')go()};
}

/* 媽媽看的：每個孩子的進度和錯題 */
async function kids(){
 main.innerHTML='<section class="wrap"><h1>孩子進度</h1><p class="sub">讀取中…</p></section>';
 let r;try{r=await post({action:'dmAll',name:me.name,pw:me.pw})}catch(e){r={ok:false,error:'連不上網路'}}
 if(!r.ok){main.innerHTML=`<section class="wrap"><h1>孩子進度</h1><p class="sub">${esc(r.error||'')}</p></section>`;return}
 const C=window.DAMAN_CARDS||{};const total=Object.values(C).flat().length||740;
 const kidsList=r.users.filter(u=>u.role.indexOf('家長')<0);
 main.innerHTML=`<section class="wrap"><h1>孩子進度</h1><p class="sub">每個孩子練到哪裡、哪些題目還在錯題庫。</p>${kidsList.map(u=>{
  const p=r.players.find(x=>x.name===u.name);const d=(p&&p.data)||{};const S=d.S||{};
  const known=Object.values(S.known||{}).filter(v=>v===2).length;const passed=Object.keys(S.passed||{}).filter(k=>S.passed[k]);
  const best=S.best||{};const wr=Object.values(S.wrong||{});const es=Object.keys((d.E||{}).done||{}).length;
  const when=p&&p.updated?new Date(p.updated).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'還沒開始';
  return`<h2>${esc(u.name)}</h2><p class="sub">最後練習：${esc(when)}</p>
  <div class="stats"><div><b>${known}<small> / ${total}</small></b><span>背熟的卡</span></div><div><b>${passed.length}<small> / 16</small></b><span>小考 100 分</span></div><div><b>${wr.length}</b><span>錯題庫還沒過關</span></div></div>
  <div class="bar big"><i style="width:${known/total*100}%"></i></div>
  <p>小考：${Object.keys(best).length?Object.keys(best).sort((a,b)=>a-b).map(k=>`第${k}單元 ${best[k]} 分${S.passed&&S.passed[k]?'（過關）':''}`).join('、'):'還沒考'}　作文：寫了 ${es} 篇</p>
  ${wr.length?`<details><summary style="cursor:pointer;color:var(--blue)">看錯題（${wr.length} 題）</summary><ol>${wr.map(w=>`<li>${esc(w.q.s)}<br><small style="color:var(--mute)">答案：${esc((w.q.o||[])[w.q.a])}　已連對 ${w.streak} 次</small></li>`).join('')}</ol></details>`:''}`}).join('')}</section>`;
}

document.addEventListener('click',e=>{
 if(e.target.id==='logout'){push(true).finally(()=>{ls.del(LK);location.reload()});return}
 const g=e.target.closest('[data-go]');if(g&&g.dataset.go==='kids'&&me&&me.parent){setTimeout(()=>{document.querySelectorAll('.navb').forEach(b=>b.classList.toggle('on',b.dataset.v==='kids'));kids()},0)}
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push()});

const saved=J(ls.get(LK));
if(saved&&saved.name&&(saved.pw||saved.name==='媽媽'))enter(saved.name,saved.pw,true);else showLogin();
}
