{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hl=s=>esc(s).replace(/「(.+?)」/g,'<span class="hl">$1</span>');
const plain=s=>s.replace(/[「」]/g,'');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
const KEY='daman_v1';
let S={known:{},best:{},passed:{},wrong:{},hist:{}};
try{const t=JSON.parse(localStorage.getItem(KEY)||'null');if(t)S=Object.assign(S,t)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let voice=null,voices=[];
const rank=v=>{const n=v.name;let r=0;if(/zh[-_]TW/i.test(v.lang))r+=100;else if(/zh/i.test(v.lang))r+=10;if(/premium|enhanced|加強|優化|高品質|neural|natural/i.test(n))r+=50;if(/Google/i.test(n))r+=30;if(/Mei-?Jia|美佳/i.test(n))r+=20;if(/Siri/i.test(n))r+=40;return r};
const loadVoices=()=>{try{voices=speechSynthesis.getVoices().filter(v=>/zh|cmn/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a));let pref=null;try{pref=localStorage.getItem('daman_voice')}catch(e){}voice=voices.find(v=>v.name===pref)||voices[0]||null;drawVoice()}catch(e){}};
try{speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
const say=t=>{try{const s=speechSynthesis;s.cancel();if(!voice)loadVoices();String(t).split(/(?<=[。？！])/).filter(x=>x.trim()).forEach(x=>{const u=new SpeechSynthesisUtterance(x);u.lang=voice?voice.lang:'zh-TW';u.rate=.92;u.pitch=1.05;if(voice)u.voice=voice;s.speak(u)})}catch(e){}};
function drawVoice(){const el=document.getElementById('vsel');if(!el)return;el.innerHTML=voices.length?voices.map(v=>`<option ${v===voice?'selected':''}>${esc(v.name)}</option>`).join(''):'<option>這台裝置沒有中文語音</option>'}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};

/* ---------- 背誦卡 ---------- */
const CARDS={1:[],2:[],3:[]};const SECS={1:[],2:[],3:[]};
const addSec=(u,name,list)=>{const start=CARDS[u].length;CARDS[u].push(...list);for(let i=0;i<list.length;i+=30){const part=list.slice(i,i+30);SECS[u].push({name:list.length>30?`${name}（${i/30+1}）`:name,ids:part.map(c=>c.id)})}};
// 第1單元
{const groups={};U1_WRONG.forEach((r,i)=>{(groups[r[2]]=groups[r[2]]||[]).push({id:`1w${i}`,front:hl(r[0]),ask:'畫線的字念什麼？',ans:r[1],note:'',speak:plain(r[0])})});
 const order=Object.keys(groups);let buf=[],names=[];
 const flush=()=>{if(buf.length){addSec(1,'常誤讀字 '+names[0]+(names.length>1?'～'+names[names.length-1]:''),buf);buf=[];names=[]}};
 order.forEach(k=>{if(buf.length+groups[k].length>32)flush();buf.push(...groups[k]);names.push(k)});flush();
 const m=[];U1_MULTI.forEach((r,i)=>r[1].forEach((x,j)=>{const others=r[1].filter((y,k)=>k!==j).map(y=>`${y[0]}：${plain(y[1])}`).join('　');m.push({id:`1m${i}_${j}`,front:hl(x[1]),ask:`這裡的「${r[0]}」念什麼？`,ans:x[0],note:`同一個字的其他念法　${others}`,speak:plain(x[1])})}));
 addSec(1,'一字多音',m);}
// 第2單元
{const w=U2_WRONG.map((r,i)=>{const k=r[0].indexOf(r[1]);return{id:`2w${i}`,front:esc(r[0].slice(0,k))+'<span class="blank">（　）</span>'+esc(r[0].slice(k+1)),ask:'括號裡是哪個字？',ans:r[1],note:`${r[1]}：${r[2]}`,speak:`${r[0]}。${r[1]}，${r[2]}`}});
 addSec(2,'易誤用字',w);
 const n=[];U2_NEAR.forEach((g,gi)=>g.forEach((c,ci)=>{const ex=nearEx(c);const k=ex.indexOf(c[0]);n.push({id:`2n${gi}_${ci}`,front:k>=0?esc(ex.slice(0,k))+'<span class="blank">（　）</span>'+esc(ex.slice(k+1)):esc(ex),ask:`從「${g.map(x=>x[0]).join('、')}」裡選`,ans:c[0],note:`${c[0]}（${c[1]}）${c[2]}`,speak:`${ex}。${c[0]}，${c[2].replace(/：/g,'，')}`})}));
 addSec(2,'形近字',n);}
// 第3單元
{const m=[];U3_MULTI.forEach((r,i)=>r[1].forEach((x,j)=>m.push({id:`3m${i}_${j}`,front:hl(x[1]),ask:`這裡的「${r[0]}」是什麼意思？`,ans:x[0],note:'',speak:`${plain(x[1])}。${r[0]}，是${x[0]}的意思`,small:true})));
 addSec(3,'多義字',m);
 const t=U3_TONG.map((r,i)=>({id:`3t${i}`,front:hl(r[0]),ask:`「${r[1]}」在這裡通哪個字？`,ans:r[2],note:`${r[1]} 通 ${r[2]}：${r[3]}`,speak:`${plain(r[0])}。${r[1]}通${r[2]}，${r[3]}`}));
 addSec(3,'通同字',t);}
function nearEx(c){const seg=c[2].split('；')[0];const ex=(seg.split('：')[1]||seg).split('、');return ex.find(x=>x.includes(c[0]))||ex[0]}
const cardById={};Object.values(CARDS).flat().forEach(c=>cardById[c.id]=c);

/* ---------- 題目產生 ---------- */
let qn=0;
function genQ0(u,n){
 const out=[];const tries=n*6;
 for(let t=0;t<tries&&out.length<n;t++){let q=null;try{q=GEN[u][t%GEN[u].length]()}catch(e){}if(!q||q.a<0||q.o.length!==4||new Set(q.o).size!==4||q.o.some(x=>!x))continue;if(!out.some(x=>x.id===q.id||x.s===q.s))out.push(q)}
 return shuf(out).slice(0,n);
}
// 南山題型仿題（依南山盃學藝競賽國語示例題的題型自編）
const NS={
1:[
 {s:'下列「」中的字，哪一組讀音相同？',o:['「哄」堂大笑／連「哄」帶騙','參「與」／賜「與」','「供」奉／「供」桌','「調」查／協「調」'],a:2,e:'供奉、供桌都念 ㄍㄨㄥˋ。哄 ㄏㄨㄥ／ㄏㄨㄥˇ；與 ㄩˋ／ㄩˇ；調 ㄉㄧㄠˋ／ㄊㄧㄠˊ。'},
 {s:'下列形近字的讀音，哪一個正確？',o:['「縹」緲：ㄆㄧㄠˇ','晶瑩「剔」透：ㄊㄧˋ','「莧」菜：ㄒㄧㄢˊ','「斟」酌：ㄓㄣˇ'],a:0,e:'剔 ㄊㄧ、莧 ㄒㄧㄢˋ、斟 ㄓㄣ。'},
 {s:'「發人深『省』」的省，讀音和下列哪一個相同？',o:['節「省」','反「省」','「省」吃儉用','「省」錢'],a:1,e:'檢查自己的意思念 ㄒㄧㄥˇ：反省、發人深省。'},
 {s:'下列讀音，哪一個完全正確？',o:['烘「焙」：ㄆㄟˊ','懸「崖」：ㄧㄞˊ','「癖」好：ㄆㄧˋ','剛「愎」自用：ㄈㄨˋ'],a:1,e:'焙 ㄅㄟˋ、癖 ㄆㄧˇ、愎 ㄅㄧˋ。'},
 {s:'下列「」中的字，哪一個讀音和其他三個不同？',o:['快「樂」','安貧「樂」道','「樂」在其中','仁者「樂」山'],a:3,e:'仁者樂山的樂是喜愛，念 ㄧㄠˋ；其他念 ㄌㄜˋ。'}
],
2:[
 {s:'下列「」中的注音寫成國字後，哪一組前後相同？',o:['天賦異「ㄅㄧㄥˇ」／「ㄅㄧㄥˇ」報','「ㄌㄧˋ」精圖治／嚴「ㄌㄧˋ」','心無旁「ㄨˋ」／趨之若「ㄨˋ」','「ㄐㄧˊ」取／「ㄐㄧˊ」岌可危'],a:0,e:'都是「稟」。勵／厲、騖／鶩、汲／岌都不同。'},
 {s:'下列文句，哪一個用字完全正確？',o:['他做事一向按步就班','比賽前大家摩拳擦掌','這部電影膾灸人口','他最近心浮氣燥'],a:1,e:'按部就班、膾炙人口、心浮氣躁。'},
 {s:'「這件事導至大家措手不急，只好再接再勵。」句中有幾個錯字？',o:['1 個','2 個','3 個','4 個'],a:2,e:'導「致」、措手不「及」、再接再「厲」，共 3 個。'},
 {s:'下列成語，哪一個用字完全正確？',o:['走頭無路','一愁莫展','金榜題名','迫不急待'],a:2,e:'走投無路、一籌莫展、迫不及待。'},
 {s:'下列「」中的字，哪一個使用正確？',o:['晶「螢」剔透','「營」火蟲','結黨「營」私','「瑩」業時間'],a:2,e:'晶瑩剔透、螢火蟲、營業時間。'}
],
3:[
 {s:'「白日依山『盡』」的盡，與下列哪一個意思相同？',o:['孤帆遠影碧山「盡」','「盡」其所能','不「盡」相同','「盡」善盡美'],a:0,e:'兩個都是「隱沒、看不見」。'},
 {s:'下列「」中的字，哪一組意思相同？',o:['「白」費心血／黑「白」分明','「故」人／緣「故」','遙「望」／眺「望」','「平」定／「平」常'],a:2,e:'遙望、眺望都是向遠處看。'},
 {s:'「春往冬『反』」的反，通哪個字？',o:['返','翻','犯','范'],a:0,e:'反通返：回來。'},
 {s:'「塞翁失馬，『焉』知非福」的焉是什麼意思？',o:['怎麼','這裡','……的樣子','句尾語氣詞，沒有意思'],a:0,e:'焉知非福＝怎麼知道不是福。'},
 {s:'「人『而』無信，不知其可也」的而是什麼意思？',o:['然後','卻','如果','和'],a:2,e:'人如果不講信用，不知道他還能做什麼。'}
]};
Object.keys(NS).forEach(u=>NS[u].forEach((q,i)=>{q.id=`n${u}-${i}`;q.u=+u;q.s='【南山題型】'+q.s}));
function genQ(u,n){const base=genQ0(u,n-3);return shuf(base.concat(pick(NS[u]||[],3)))}
const L=['(A)','(B)','(C)','(D)'];
const GEN={
1:[
 ()=>{const r=pick(U1_WRONG,4);const k=Math.floor(Math.random()*4);const o=r.map((x,i)=>{if(i===k)return`${x[0]}：${x[1]}`;let alt=pick(U1_WRONG.filter(y=>y[1]!==x[1]&&y[2]===x[2]),1)[0]||pick(U1_WRONG.filter(y=>y[1]!==x[1]),1)[0];return`${x[0]}：${alt[1]}`});
  return{id:'1a'+r.map(x=>x[0]).join(),u:1,s:'下列畫線字的讀音，哪一個正確？',o,a:k,e:r.map(x=>`${x[0]} 念 ${x[1]}`).join('；')}},
 ()=>{const x=pick(U1_WRONG,1)[0];const wrong=pick([...new Set(U1_WRONG.filter(y=>y[1]!==x[1]&&y[2]===x[2]).map(y=>y[1]))],3);if(wrong.length<3)wrong.push(...pick([...new Set(U1_WRONG.map(y=>y[1]).filter(y=>y!==x[1]&&!wrong.includes(y)))],3-wrong.length));const o=shuf([x[1],...wrong]);return{id:'1b'+x[0],u:1,s:`${x[0]}　畫線的字念什麼？`,o,a:o.indexOf(x[1]),e:`${x[0]} 念 ${x[1]}`}},
 ()=>{const r=pick(U1_MULTI,1)[0];const rs=r[1];const j=Math.floor(Math.random()*rs.length);let o=[...new Set(rs.map(x=>x[0]))];if(o.length>4)o=[rs[j][0],...shuf(o.filter(x=>x!==rs[j][0])).slice(0,3)];const extra=shuf([...new Set(U1_MULTI.flatMap(y=>y[1].map(z=>z[0])))].filter(z=>!o.includes(z)));while(o.length<4)o.push(extra.pop());o=shuf(o);
  const ex=rs[j][1].split('、')[0];return{id:'1c'+ex,u:1,s:`${ex}　畫線的「${r[0]}」念什麼？`,o,a:o.indexOf(rs[j][0]),e:rs.map(x=>`${x[0]}：${x[1]}`).join('；')}},
 ()=>{// 兩兩相同
  const multi=U1_MULTI.filter(r=>r[1].length>=2);const good=pick(multi.filter(r=>r[1].some(x=>x[1].includes('、'))),1)[0];if(!good)return null;const row=good[1].find(x=>x[1].includes('、'));const pair=row[1].split('、').slice(0,2);
  const bads=pick(multi.filter(r=>r!==good),3).map(r=>{const p=pick(r[1],2);return[p[0][1].split('、')[0],p[1][1].split('、')[0],r]});
  const opts=shuf([{t:pair.join('／'),ok:1},...bads.map(b=>({t:b[0]+'／'+b[1],ok:0,r:b[2]}))]);
  return{id:'1d'+pair.join(),u:1,s:'下列各組「」中的字，哪一組讀音相同？',o:opts.map(x=>x.t),a:opts.findIndex(x=>x.ok),e:`${pair.join('、')} 的「${good[0]}」都念 ${row[0]}。其他組：`+bads.map(b=>`「${b[2][0]}」${b[2][1].map(x=>x[0]).join('、')}`).join('；')}}
],
2:[
 ()=>{const g=pick(U2_NEAR,1)[0];const c=pick(g,1)[0];const ex=nearEx(c);if(!ex.includes(c[0]))return null;const others=g.map(x=>x[0]);let o=shuf(others).slice(0,4);if(!o.includes(c[0]))o[0]=c[0];if(o.length<4)o=o.concat(pick(U2_NEAR.flat().map(x=>x[0]).filter(x=>!o.includes(x)),4-o.length));o=shuf(o);
  return{id:'2a'+ex,u:2,s:`${ex.replace(c[0],'（　）')}　括號裡填哪個字？`,o,a:o.indexOf(c[0]),e:g.map(x=>`${x[0]}：${x[2]}`).join('；')}},
 ()=>{const x=pick(U2_WRONG,1)[0];const near=U2_NEAR.find(g=>g.some(y=>y[0]===x[1]));let pool=near?near.map(y=>y[0]).filter(y=>y!==x[1]):[];pool=[...new Set(pool.concat(shuf([...new Set(U2_WRONG.map(y=>y[1]))].filter(y=>y!==x[1]&&!pool.includes(y)))))];const o=shuf([x[1],...pool.slice(0,3)]);
  return{id:'2b'+x[0],u:2,s:`${x[0].replace(x[1],'（　）')}　括號裡填哪個字？`,o,a:o.indexOf(x[1]),e:`${x[0]}：${x[1]}，${x[2]}`}},
 ()=>{// 哪一組用字完全正確
  const pool=U2_WRONG.filter(x=>U2_NEAR.some(g=>g.some(y=>y[0]===x[1])&&g.length>1));const r=pick(pool,4);if(r.length<4)return null;const k=Math.floor(Math.random()*4);
  const o=r.map((x,i)=>{if(i===k)return x[0];const g=U2_NEAR.find(g=>g.some(y=>y[0]===x[1]));const alt=pick(g.filter(y=>y[0]!==x[1]),1)[0][0];return x[0].replace(x[1],alt)});
  return{id:'2c'+r.map(x=>x[0]).join(),u:2,s:'下列語詞，哪一個用字完全正確？',o,a:k,e:r.map(x=>`正確：${x[0]}`).join('；')}}
],
3:[
 ()=>{const r=pick(U3_MULTI,1)[0];const j=Math.floor(Math.random()*r[1].length);const x=r[1][j];const ex=x[1].split('、')[0];let o=r[1].map(y=>y[0]);o=shuf([...new Set(o)].filter(y=>y!==x[0])).slice(0,3).concat([x[0]]);const ext=shuf([...new Set(U3_MULTI.flatMap(z=>z[1].map(w=>w[0])))].filter(w=>!o.includes(w)));while(o.length<4)o.push(ext.pop());o=shuf(o);
  return{id:'3a'+ex,u:3,s:`${ex}　畫線的「${r[0]}」是什麼意思？`,o,a:o.indexOf(x[0]),e:r[1].map(y=>`${y[0]}：${plain(y[1])}`).join('；')}},
 ()=>{// 兩兩相同
  const cand=U3_MULTI.filter(r=>r[1].some(x=>x[1].includes('、'))&&r[1].length>=2);const good=pick(cand,1)[0];const row=pick(good[1].filter(x=>x[1].includes('、')),1)[0];const pair=row[1].split('、').slice(0,2);
  const bads=pick(U3_MULTI.filter(r=>r!==good&&r[1].length>=2),3).map(r=>{const p=pick(r[1],2);return{t:p[0][1].split('、')[0]+'／'+p[1][1].split('、')[0],e:`「${r[0]}」前面是${p[0][0]}，後面是${p[1][0]}`}});
  const opts=shuf([{t:pair.join('／'),ok:1},...bads]);
  return{id:'3b'+pair.join(),u:3,s:'下列各組「」中的字，哪一組意思相同？',o:opts.map(x=>x.t),a:opts.findIndex(x=>x.ok),e:`${pair.join('、')} 的「${good[0]}」都是「${row[0]}」。`+bads.map(b=>b.e).join('；')}},
 ()=>{const x=pick(U3_TONG,1)[0];const o=shuf([x[2],...pick([...new Set(U3_TONG.map(y=>y[2]))].filter(y=>y!==x[2]),3)]);return{id:'3c'+x[0],u:3,s:`${x[0]}　「${x[1]}」通哪個字？`,o,a:o.indexOf(x[2]),e:`${x[1]} 通 ${x[2]}：${x[3]}`}}
]};
// 書上做錯的題（先放進錯題庫）
const SEED=[
 {id:'s1',u:2,s:'改錯字：「從這次失敗的經驗中，我領掠了一個道理。」錯字應改成？',o:['略','掠','略過','握'].slice(0,1).concat(['掠','涼','諒']),a:0,e:'領略＝體會。掠是搶奪的意思。'},
 {id:'s2',u:2,s:'改錯字：「才不會心裡恐慌，導至手忙腳亂。」錯字應改成？',o:['致','治','制','至'],a:0,e:'導致＝造成。至是到。'},
 {id:'s3',u:2,s:'改錯字：「頭髮斑白的老人雖年世已高。」錯字應改成？',o:['事','是','勢','世'],a:0,e:'年事已高：年事＝年紀。'},
 {id:'s4',u:2,s:'改錯字：「這些雖已成過眼雲煙，卻另人永遠無法忘懷。」錯字應改成？',o:['令','零','靈','另'],a:0,e:'令人＝使人、讓人。'},
 {id:'s5',u:2,s:'改錯字：「卻可以發揮永衡的價值。」錯字應改成？',o:['恆','橫','衡','亨'],a:0,e:'永恆：豎心旁，永遠不變。'},
 {id:'s6',u:2,s:'改錯字：「由其越是艱困的環境，越能鍛鍊我們。」錯字應改成？',o:['尤','由','猶','油'],a:0,e:'尤其＝特別是。'},
 {id:'s7',u:2,s:'改錯字：「越能緞鍊我們的人格。」錯字應改成？',o:['鍛','段','煅','緞'],a:0,e:'鍛鍊：金字旁，像打鐵。'},
 {id:'s8',u:2,s:'改錯字：「開創生命的奇績。」錯字應改成？',o:['蹟','跡','積','績'],a:0,e:'奇蹟：足字旁，留下的痕跡。'},
 {id:'s9',u:2,s:'「□使任務繁重，他仍然□□業業，毫不懈□。」□中依序應填？',o:['即／兢／怠','既／競／殆','即／競／急','既／兢／迨'],a:0,e:'即使；兢兢業業（小心謹慎）；懈怠（心字底）。'},
 {id:'s10',u:2,s:'下列語詞，何者用字完全正確？',o:['美輪美煥','呼風換雨','精神渙散','四肢癱換'],a:2,e:'美輪美奐、呼風喚雨、四肢癱瘓。'},
 {id:'s11',u:3,s:'「一生享用不盡」的「盡」，意思與下列何者相同？',o:['彈盡援絕','盡其所能','盡為所吞','應有盡有'],a:0,e:'享用不盡、彈盡援絕：用完。'},
 {id:'s12',u:3,s:'下列「」中的字，何者「不是」指季節？',o:['一葉知秋','多事之秋','明察秋毫','秋高氣爽'],a:1,e:'多事之秋的秋＝時候、關頭。'},
 {id:'s13',u:3,s:'哪一個「益」字與「精益求精」的「益」意思相同？',o:['延年益壽','有所助益','良師益友','老當益壯'],a:3,e:'精益求精、老當益壯：更加。延年益壽是增加。'},
 {id:'s14',u:3,s:'下列「」中的字替換後，何者意思改變？',o:['華而不實→花','一暴十寒→曝','行不踰矩→渝','貪得無厭→饜'],a:2,e:'踰＝超過，渝＝改變，意思不同。'},
 {id:'s15',u:3,s:'下列「」中的字，哪一組意思相同？',o:['聞名天下／孤陋寡聞','浪得虛名／虛懷若谷','記憶猶新／過猶不及','比肩齊步／比鄰而居'],a:3,e:'比肩、比鄰的比都是「並列、靠近」。'}
];
SEED[0].o=['略','掠','涼','諒'];
if(!S.seeded){SEED.forEach(q=>S.wrong[q.id]={q,streak:0});S.seeded=1;save()}

/* ---------- 教（簡報） ---------- */
const TEACH={
1:[
 {t:'第 1 單元 字音：考什麼？',h:'<p>兩種字最常考：</p><ul><li><b>常誤讀字</b>：字認得，但常念錯。例如烘「焙」念 ㄅㄟˋ，不是 ㄆㄟˊ。</li><li><b>一字多音</b>：同一個字，意思不同，念法就不同。例如「省」吃儉用 ㄕㄥˇ，反「省」ㄒㄧㄥˇ。</li></ul><p>常見題目：<mark>哪一個讀音正確</mark>、<mark>哪一組讀音相同</mark>。</p>',say:'第一單元字音。最常考兩種字。第一種是常誤讀字，字認得但常念錯，例如烘焙的焙，念ㄅㄟˋ。第二種是一字多音，意思不同，念法就不同，例如省吃儉用的省念ㄕㄥˇ，反省的省念ㄒㄧㄥˇ。'},
 {t:'第 1 招：小心「有邊讀邊」',h:'<p>看到不熟的字，很多人只念右邊，這就是陷阱。</p><div class="big"><div><b>焙</b><span>右邊是咅，但念 ㄅㄟˋ</span></div><div><b>愎</b><span>右邊是复，但念 ㄅㄧˋ</span></div><div><b>涎</b><span>右邊是延，但念 ㄒㄧㄢˊ</span></div><div><b>崖</b><span>懸崖的崖念 ㄧㄞˊ</span></div></div><p>這些字沒有道理可講，只能<mark>背</mark>。所以這一單元背卡最重要。</p>',say:'第一招，小心有邊讀邊。很多字不能只念右邊。烘焙的焙念ㄅㄟˋ，剛愎的愎念ㄅㄧˋ，垂涎的涎念ㄒㄧㄢˊ，懸崖的崖念ㄧㄞˊ。這些字只能背，所以這單元背卡最重要。'},
 {t:'第 2 招：一字多音看意思',h:'<p>先想這個字在詞裡是<mark>什麼意思</mark>，意思決定讀音。</p><ul><li><b>省</b>：節省（少用）ㄕㄥˇ；反省（檢查自己）ㄒㄧㄥˇ</li><li><b>強</b>：強壯 ㄑㄧㄤˊ；勉強 ㄑㄧㄤˇ；倔強 ㄐㄧㄤˋ</li><li><b>樂</b>：快樂 ㄌㄜˋ；音樂 ㄩㄝˋ；仁者樂山（喜愛）ㄧㄠˋ</li><li><b>著</b>：著急 ㄓㄠ；睡著 ㄓㄠˊ；顯著 ㄓㄨˋ；衣著 ㄓㄨㄛˊ；慢著 ˙ㄓㄜ</li></ul>',say:'第二招，一字多音看意思。省，節省念ㄕㄥˇ，反省念ㄒㄧㄥˇ。強，強壯念ㄑㄧㄤˊ，勉強念ㄑㄧㄤˇ，倔強念ㄐㄧㄤˋ。樂，快樂念ㄌㄜˋ，音樂念ㄩㄝˋ，仁者樂山是喜愛的意思，念ㄧㄠˋ。'},
 {t:'第 3 招：「兩兩相同」怎麼解',h:'<ul><li><b>第 1 步</b>：每一組都把兩個詞念出來。</li><li><b>第 2 步</b>：想兩個字的意思一不一樣。意思一樣，多半念法一樣。</li><li><b>第 3 步</b>：用<mark>刪去法</mark>，先刪掉確定不同的，剩下的再比。</li></ul><p>例：參「與」／賜「與」：參加 ㄩˋ、給 ㄩˇ，意思不同，讀音不同。</p>',say:'第三招，兩兩相同題怎麼解。第一步，每組都念出來。第二步，想兩個字的意思一不一樣，意思一樣多半念法一樣。第三步，用刪去法，先刪掉確定不同的。'}
],
2:[
 {t:'第 2 單元 字形：考什麼？',h:'<p>考<mark>易誤用字</mark>（成語、語詞常寫錯的字）和<mark>形近字</mark>（長得像的字）。</p><p>題目：哪個用字完全正確、改錯字、括號填哪個字、句子裡有幾個錯字。</p>',say:'第二單元字形。考易誤用字，就是成語和語詞常寫錯的字，還有形近字，就是長得很像的字。'},
 {t:'第 1 招：看部首猜意思',h:'<div class="big"><div><b>辯</b><span>言：用嘴說 → 辯論</span></div><div><b>辨</b><span>刀：分開 → 分辨</span></div><div><b>躁</b><span>足：坐不住 → 煩躁</span></div><div><b>燥</b><span>火：乾 → 乾燥</span></div><div><b>噪</b><span>口：吵 → 噪音</span></div><div><b>鶩</b><span>鳥：鴨子 → 趨之若鶩</span></div><div><b>騖</b><span>馬：追求 → 心無旁騖</span></div></div><p>先問：這句在講什麼事？再挑部首對的字。</p>',say:'第一招，看部首猜意思。辯是言字旁，用嘴說。辨中間是刀，分開。躁是足字旁，坐不住，煩躁。燥是火字旁，乾燥。噪是口字旁，噪音。鶩下面是鳥，鴨子，趨之若鶩。騖下面是馬，追求，心無旁騖。'},
 {t:'第 2 招：成語的字一個一個想意思',h:'<ul><li>再接再<b>厲</b>：厲是磨利、奮發，不是鼓勵的勵</li><li>迫不<b>及</b>待：來不及的及</li><li>金榜<b>題</b>名：把名字題寫在榜上</li><li>一<b>籌</b>莫展：籌是計策</li><li>走<b>投</b>無路：投是投靠</li><li>按<b>部</b>就班：部是門類、次序</li></ul><p>意思說不通的那個字，就是錯字。</p>',say:'第二招，成語的字一個一個想意思。再接再厲，厲是奮發。迫不及待，來不及的及。金榜題名，題寫名字。一籌莫展，籌是計策。走投無路，投靠的投。按部就班，部是次序。'},
 {t:'第 3 招：改錯字三步驟',h:'<ul><li><b>切開讀</b>：兩、三個字一組。</li><li><b>每組問三件事</b>：部首對嗎？組詞通嗎？是成語嗎？</li><li><b>換字再讀</b>：換掉可疑的字，通順才確定。</li></ul><p>他最常錯的是<mark>同音字</mark>：導致／導至、年事／年世、令人／另人、尤其／由其、永恆／永衡。</p>',say:'第三招，改錯字三步驟。切開讀，每組問部首對嗎、組詞通嗎、是成語嗎，最後換字再讀一次。最常錯的是同音字，導致不是導至，年事不是年世，令人不是另人，尤其不是由其，永恆不是永衡。'}
],
3:[
 {t:'第 3 單元 字義：考什麼？',h:'<p><mark>多義字</mark>：同一個字在不同詞裡意思不同。<br><mark>通同字</mark>：古文裡借用另一個字，例如「不亦說乎」的說＝悅。</p><p>題目：哪個字意思相同、哪一組兩兩相同、替換後意思會不會改變。</p>',say:'第三單元字義。多義字，同一個字在不同詞裡意思不同。通同字，古文借用別的字，例如不亦說乎的說，就是高興的悅。'},
 {t:'第 1 招：換詞代入法',h:'<p>把字換成你想的意思，放回句子讀讀看，<mark>讀得通就對</mark>。</p><ul><li>「望」子成龍 → 希望子成龍 ✓</li><li>「望」日 → 農曆十五 ✓（不是「看」日）</li><li>多事之「秋」 → 多事的時候 ✓（不是秋天）</li><li>人「而」無信 → 人如果沒有信用 ✓</li></ul>',say:'第一招，換詞代入法。把字換成意思放回去讀，讀得通就對。望子成龍，是希望。望日，是農曆十五。多事之秋，是多事的時候，不是秋天。人而無信，而是如果。'},
 {t:'第 2 招：兩兩相同題',h:'<ul><li>每組兩個詞，各自用代入法翻成白話。</li><li>翻出來的意思一樣，就是答案。</li><li>注意<mark>假朋友</mark>：同一個字常常故意配不同意思，像「白」費心血（徒然）／黑「白」分明（顏色）。</li></ul>',say:'第二招，兩兩相同題。每組兩個詞各自翻成白話，意思一樣就是答案。小心假朋友，白費心血的白是徒然，黑白分明的白是顏色。'},
 {t:'第 3 招：通同字直接背',h:'<div class="big"><div><b>說＝悅</b><span>不亦說乎</span></div><div><b>見＝現</b><span>圖窮匕見</span></div><div><b>反＝返</b><span>春往冬反</span></div><div><b>亡＝無</b><span>亡以應</span></div><div><b>弟＝悌</b><span>出則弟</span></div><div><b>當＝擋</b><span>螳臂當車</span></div></div><p>替換題：換過去意思一樣＝通同字；意思變了就是答案（例如踰→渝）。</p>',say:'第三招，通同字直接背。說通悅，見通現，反通返，亡通無，弟通悌，當通擋。替換題要注意，換過去意思變了就是答案，例如行不踰矩的踰是超過，換成渝就變成改變。'}
]};
const UNITS=[
 {u:1,t:'字音',sub:'常誤讀字、一字多音'},{u:2,t:'字形',sub:'易誤用字、形近字'},{u:3,t:'字義',sub:'多義字、通同字'},
 {u:4,t:'語詞應用（一）'},{u:5,t:'語詞應用（二）'},{u:6,t:'文化常識（一）'},{u:7,t:'主題成語'},{u:8,t:'文化常識（二）'},{u:9,t:'修辭'},{u:10,t:'工具'},{u:11,t:'詞語＋句型'},{u:12,t:'應用文（一）'},{u:13,t:'應用文（二）'},{u:14,t:'句子、段落判讀'},{u:15,t:'白話閱讀題組'},{u:16,t:'文言閱讀題組'}
];

/* ---------- 畫面 ---------- */
let V={view:'home',u:0,tab:'teach'};
const main=$('main');
const knownCount=u=>CARDS[u].filter(c=>S.known[c.id]===2).length;
const wrongList=u=>Object.values(S.wrong).filter(w=>!u||w.q.u===u);
function render(){hush();
 document.querySelectorAll('.navb').forEach(b=>b.classList.toggle('on',b.dataset.v===V.view));
 if(V.view==='home')return home();if(V.view==='unit')return unit();if(V.view==='wrong')return wrongView();if(V.view==='voice')return voiceView();
}
function home(){
 const total=Object.values(CARDS).flat().length,known=Object.keys(S.known).filter(k=>S.known[k]===2&&cardById[k]).length;
 const wl=wrongList().length;
 main.innerHTML=`<section class="wrap"><div class="stats"><div><b>${known}<small> / ${total}</small></b><span>背熟的卡</span></div><div><b>${UNITS.filter(x=>S.passed[x.u]).length}<small> / 16</small></b><span>小考 100 分的單元</span></div><div><b>${wl}</b><span>錯題庫還沒過關</span></div></div>
 <div class="bar big"><i style="width:${total?known/total*100:0}%"></i></div>
 ${wl?`<button class="btn fill wide" data-go="wrong">先做錯題庫（${wl} 題）</button>`:''}
 <h2>單元</h2><div class="units">${UNITS.map(x=>{const ready=!!CARDS[x.u];if(!ready)return`<div class="ucard off"><div class="un">${x.u}</div><div><b>${x.t}</b><span>等媽媽拍照後開放</span></div></div>`;
  const k=knownCount(x.u),n=CARDS[x.u].length,best=S.best[x.u];const tag=S.passed[x.u]?'<em class="ok">小考 100 分</em>':best!=null?`<em class="warn">小考 ${best} 分，待補考</em>`:'<em>還沒考</em>';
  return`<button class="ucard" data-unit="${x.u}"><div class="un">${x.u}</div><div><b>${x.t}</b><span>${x.sub}</span><div class="bar"><i style="width:${k/n*100}%"></i></div><span>背熟 ${k} / ${n}　${tag}</span></div></button>`}).join('')}</div>
 <p class="note">單元不用照順序，可以先讀別的單元，之後再回來補考。練習和小考裡標【南山題型】的，是照南山盃學藝競賽示例題的考法出的題。這一版的進度存在這台裝置上，換手機或平板不會跟著走；正式網站有登入後就會同步。</p></section>`;
}
function unit(){const u=V.u;const x=UNITS[u-1];
 main.innerHTML=`<section class="wrap"><button class="link" data-go="home">← 回單元列表</button><h1>第 ${u} 單元　${x.t}</h1>
 <div class="tabs">${[['teach','1. 教'],['memo','2. 背'],['prac','3. 練習'],['quiz','4. 小考'],['fix','加強']].map(t=>`<button class="tab ${V.tab===t[0]?'on':''}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div><div id="pane"></div></section>`;
 ({teach,memo,prac,quiz,fix})[V.tab]();
}
/* 教 */
let si=0;
function teach(){const T=TEACH[V.u];const s=T[si]||T[0];
 $('pane').innerHTML=`<article class="slide"><div class="no">第 ${si+1} 張／共 ${T.length} 張</div><h3>${s.t}</h3>${s.h}</article>
 <div class="ctrl"><button class="btn" id="tp" ${si?'':'disabled'}>上一張</button><button class="btn" id="ts">朗讀這張</button><button class="btn" id="tx">停止</button><button class="btn fill" id="tn">${si===T.length-1?'去背卡':'下一張'}</button></div>`;
 $('tp').onclick=()=>{si--;teach()};$('ts').onclick=()=>say(s.say);$('tx').onclick=hush;$('tn').onclick=()=>{if(si<T.length-1){si++;teach()}else{si=0;V.tab='memo';unit()}};
}
/* 背 */
let M=null;
function memo(){const secs=SECS[V.u];
 if(!M){const unsure=CARDS[V.u].filter(c=>S.known[c.id]===1).length;
  $('pane').innerHTML=`<p class="sub">每一組約 30 張，建議一天背一組。先「逐字帶讀」，再「自己背」，全部記住才算背完。</p>
  ${unsure?`<button class="btn fill wide" id="rev">複習還不熟的（${unsure} 張）</button>`:''}
  <div class="secs">${secs.map((s,i)=>{const k=s.ids.filter(id=>S.known[id]===2).length;return`<button class="sec" data-sec="${i}"><b>${s.name}</b><span>${k===s.ids.length?'已背熟':`背熟 ${k} / ${s.ids.length}`}</span><div class="bar"><i style="width:${k/s.ids.length*100}%"></i></div></button>`}).join('')}</div>`;
  const r=$('rev');if(r)r.onclick=()=>{M={ids:CARDS[V.u].filter(c=>S.known[c.id]===1).map(c=>c.id),mode:'test'};M.q=shuf(M.ids);drawM()};
  return}
 drawM();
}
function drawM(){const p=$('pane');
 if(M.mode==='lead'){const c=cardById[M.ids[M.i]];
  p.innerHTML=`<div class="mbar"><span>${M.name}・逐字帶讀 ${M.i+1} / ${M.ids.length}</span><button class="link" id="mx">結束</button></div><div class="bar"><i style="width:${(M.i+1)/M.ids.length*100}%"></i></div>
  <div class="card"><div class="front ${c.small?'sm':''}">${c.front}</div><div class="ask">${esc(c.ask)}</div><div class="back"><b>${esc(c.ans)}</b>${esc(c.note)}</div></div>
  <div class="ctrl"><button class="btn" id="lp" ${M.i?'':'disabled'}>上一個</button><button class="btn" id="ls">再念一次</button><button class="btn" id="lskip">跳過帶讀，直接自己背</button><button class="btn fill" id="ln">${M.i===M.ids.length-1?'帶讀完了，開始自己背':'下一個'}</button></div>`;
  say(c.speak);
  $('lp').onclick=()=>{M.i--;drawM()};$('ls').onclick=()=>say(c.speak);$('ln').onclick=()=>{if(M.i<M.ids.length-1){M.i++;drawM()}else startTest()};$('lskip').onclick=startTest;$('mx').onclick=()=>{M=null;memo()};return}
 if(!M.q.length){p.innerHTML=`<div class="card"><div class="front">這一組全部背熟了！</div><div class="back">可以去做練習題，或換下一組。</div></div><div class="ctrl"><button class="btn" id="mb">回背卡列表</button><button class="btn fill" id="mp">去練習</button></div>`;
  $('mb').onclick=()=>{M=null;memo()};$('mp').onclick=()=>{M=null;V.tab='prac';unit()};return}
 const c=cardById[M.q[0]];const done=M.ids.length-M.q.length;
 p.innerHTML=`<div class="mbar"><span>${M.name||'複習'}・自己背　已記住 ${done} / ${M.ids.length}</span><button class="link" id="mx">結束</button></div><div class="bar"><i style="width:${done/M.ids.length*100}%"></i></div>
 <div class="card"><div class="front ${c.small?'sm':''}">${c.front}</div><div class="ask">${esc(c.ask)}</div>${M.flip?`<div class="back"><b>${esc(c.ans)}</b>${esc(c.note)}</div>`:''}</div>
 <div class="ctrl">${M.flip?'<button class="btn" id="ms">朗讀</button><button class="btn no" id="mn">還不熟</button><button class="btn fill" id="mk">記住了</button>':'<button class="btn fill" id="mf">翻面看答案</button>'}</div>`;
 const f=$('mf');if(f)f.onclick=()=>{M.flip=true;drawM();say(c.speak)};
 const s=$('ms');if(s)s.onclick=()=>say(c.speak);
 const k=$('mk');if(k)k.onclick=()=>{S.known[c.id]=2;save();M.q.shift();M.flip=false;drawM()};
 const n=$('mn');if(n)n.onclick=()=>{S.known[c.id]=1;save();M.q.push(M.q.shift());M.flip=false;drawM()};
 $('mx').onclick=()=>{M=null;memo()};
}
function startTest(){M.mode='test';M.q=shuf(M.ids);M.flip=false;drawM()}
/* 練習 */
let P=null;
function prac(){if(!P||P.u!==V.u)P={u:V.u,qs:genQ(V.u,15),ans:{}};
 const ok=Object.entries(P.ans).filter(([i,v])=>P.qs[i].a===v).length,done=Object.keys(P.ans).length;
 $('pane').innerHTML=`<p class="sub">點一個答案，馬上看對錯和解析。錯的會自動放進錯題庫。${done?`　已做 ${done} 題，對 ${ok} 題。`:''}</p>
 ${P.qs.map((q,i)=>qHTML(q,P.ans[i],'p'+i,i+1)).join('')}<div class="ctrl"><button class="btn fill" id="pn">換一批新題目</button></div>`;
 $('pn').onclick=()=>{P=null;prac();window.scrollTo(0,0)};
 $('pane').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.k.slice(1).split('_').map(Number);if(P.ans[i]!=null)return;P.ans[i]=j;record(P.qs[i],j);prac()});
}
function qHTML(q,pick,key,num,extra=''){
 return`<div class="q"><div class="stem"><span class="n">${num}.</span>${hl(q.s).replace(/\n/g,'<br>')}${extra}</div><div class="opts">${q.o.map((o,j)=>{let c='';if(pick!=null){if(j===q.a)c='ok';else if(j===pick)c='bad'}return`<button data-k="${key}_${j}" class="${c}" ${pick!=null?'disabled':''}>${L[j]} ${hl(o)}</button>`}).join('')}</div>${pick!=null?`<div class="ex"><b class="${pick===q.a?'y':'x'}">${pick===q.a?'答對了！':'答案是 '+L[q.a]}</b>${hl(q.e)}</div>`:''}</div>`}
function record(q,j){if(j!==q.a){S.wrong[q.id]={q,streak:0}}save()}
/* 小考：考到 100 */
let Q=null;
function quiz(){const u=V.u;
 if(!Q||Q.u!==u){Q={u,all:genQ(u,20),items:null,ans:[],i:0,fixed:0,hist:[]};Q.items=Q.all.map((x,i)=>i)}
 const p=$('pane');
 if(Q.i>=Q.items.length){const wrong=Q.items.filter((qi,k)=>Q.ans[k]!==Q.all[qi].a);
  if(!Q.scored){Q.fixed+=Q.items.length-wrong.length;const sc=Math.round(Q.fixed/Q.all.length*100);Q.hist.push(sc);Q.scored=1;
   if(Q.hist.length===1){S.hist[u]=(S.hist[u]||[]).concat([sc]);}
   S.best[u]=Math.max(S.best[u]||0,Q.hist[0]);if(sc===100)S.passed[u]=1;save()}
  const sc=Q.hist[Q.hist.length-1];
  p.innerHTML=`<div class="result"><b>${sc} 分</b>${sc===100?'滿分過關！':`還有 ${wrong.length} 題沒對。先看解析，再把錯的重考，考到 100 分才算過關。`}<div class="sub">${Q.hist.length>1?'這次的紀錄：'+Q.hist.map(x=>x+' 分').join(' → '):''}</div></div>
  ${wrong.map(i=>`<div class="ex"><b>${hl(Q.all[i].s).replace(/\n/g,'<br>')}</b><br>答案 ${L[Q.all[i].a]} ${hl(Q.all[i].o[Q.all[i].a])}。${hl(Q.all[i].e)}</div>`).join('')}
  <div class="ctrl">${sc===100?'<button class="btn fill" id="qa">再考一份新的</button>':'<button class="btn fill" id="qr">錯的再考一次</button>'}</div>`;
  const r=$('qr');if(r)r.onclick=()=>{Q.items=wrong;Q.ans=[];Q.i=0;Q.scored=0;quiz()};
  const a=$('qa');if(a)a.onclick=()=>{Q=null;quiz()};return}
 const q=Q.all[Q.items[Q.i]],pk=Q.ans[Q.i];
 p.innerHTML=`<p class="sub">${Q.hist.length?`重考第 ${Q.hist.length} 次，只考上次錯的。`:'共 20 題，一題一題做，最後算分數。考到 100 分才算過關。'}</p><div class="bar"><i style="width:${Q.i/Q.items.length*100}%"></i></div>
 ${qHTML(q,pk,'q',`第 ${Q.i+1} / ${Q.items.length} 題`)}${pk!=null?`<div class="ctrl"><button class="btn fill" id="qn">${Q.i===Q.items.length-1?'看分數':'下一題'}</button></div>`:''}`;
 p.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(Q.ans[Q.i]!=null)return;const j=+b.dataset.k.split('_')[1];Q.ans[Q.i]=j;record(q,j);quiz()});
 const n=$('qn');if(n)n.onclick=()=>{Q.i++;quiz()};
}
/* 加強／錯題庫 */
let F=null;
function fixRun(list,pane,back){
 if(!F){F={list:shuf(list.map(w=>w.q.id)),i:0,pick:null}}
 if(F.i>=F.list.length){const left=list.filter(w=>S.wrong[w.q.id]).length;pane.innerHTML=`<div class="result"><b>${left?'還有 '+left+' 題':'全部過關！'}</b>${left?'同一題要連續答對 2 次才會從錯題庫拿掉。':'錯題庫清空了。'}</div><div class="ctrl"><button class="btn fill" id="fa">${left?'再練一輪':'回去'}</button></div>`;$('fa').onclick=()=>{F=null;back()};return}
 const id=F.list[F.i];const w=S.wrong[id];if(!w){F.i++;return fixRun(list,pane,back)}
 pane.innerHTML=`<p class="sub">第 ${F.i+1} / ${F.list.length} 題　這題已連續答對 ${w.streak} 次（要 2 次才過關）</p>${qHTML(w.q,F.pick,'f',F.i+1)}${F.pick!=null?'<div class="ctrl"><button class="btn fill" id="fn">下一題</button></div>':''}`;
 pane.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(F.pick!=null)return;F.pick=+b.dataset.k.split('_')[1];if(F.pick===w.q.a){w.streak++;if(w.streak>=2)delete S.wrong[id]}else w.streak=0;save();fixRun(list,pane,back)});
 const n=$('fn');if(n)n.onclick=()=>{F.i++;F.pick=null;fixRun(list,pane,back)};
}
function fix(){const list=wrongList(V.u);const unsure=CARDS[V.u].filter(c=>S.known[c.id]===1).length;
 if(!list.length){$('pane').innerHTML=`<div class="result"><b>這個單元沒有錯題</b>${unsure?`還有 ${unsure} 張卡還不熟，可以去「背」複習。`:'做練習或小考錯的題目，會自動出現在這裡。'}</div>`;return}
 F=null;fixRun(list,$('pane'),fix)}
function voiceView(){main.innerHTML=`<section class="wrap"><button class="link" data-go="home">← 回單元列表</button><h1>朗讀聲音</h1>
<p class="sub">聲音是用這台手機或電腦內建的語音，選單會把最好聽的排在最上面。名字有「加強版」「優化版」「Premium」「Enhanced」或 Google 的，通常比較自然。</p>
<div class="q"><label for="vsel"><b>選擇聲音</b></label><select id="vsel" style="width:100%;font:inherit;min-height:44px;margin:8px 0;padding:6px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink)"></select>
<div class="ctrl"><button class="btn fill" id="vt">試聽</button></div></div>
<h2>讓聲音更好聽：下載加強版語音（免費）</h2>
<div class="q"><b>iPhone／iPad</b><ol><li>打開「設定」→「輔助使用」→「朗讀內容」→「聲音」。</li><li>點「中文（台灣）」，選「美佳」，下載「加強版」或「優化版」（約 100 多 MB，建議連 Wi‑Fi）。</li><li>下載完回到這頁重新整理，在上面選單選它。</li></ol></div>
<div class="q"><b>Mac</b><ol><li>「系統設定」→「輔助使用」→「朗讀內容」→「系統聲音」旁的「i」→「管理聲音」。</li><li>在「中文（台灣）」勾選「美佳（加強版）」下載。</li><li>重新整理這頁再選。</li></ol></div>
<div class="q"><b>電腦用 Chrome</b><p style="margin:6px 0 0">選單裡如果有「Google 國語（臺灣）」，直接選它，通常最自然。</p></div></section>`;
 loadVoices();drawVoice();$('vsel').onchange=e=>{voice=voices.find(v=>v.name===e.target.value)||voice;try{localStorage.setItem('daman_voice',voice.name)}catch(x){}};$('vt').onclick=()=>say('再接再厲，厲是奮發的意思。不亦說乎的說，通快樂的悅。');}
function wrongView(){const list=wrongList();
 main.innerHTML=`<section class="wrap"><button class="link" data-go="home">← 回單元列表</button><h1>錯題庫</h1><p class="sub">所有單元做錯的題目都在這裡，包括書上已經寫錯的題。同一題連續答對 2 次才過關。</p><div id="pane"></div></section>`;
 if(!list.length){$('pane').innerHTML='<div class="result"><b>錯題庫是空的</b>太好了！</div>';return}
 F=null;fixRun(list,$('pane'),()=>{V.view='home';render()});
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){V.view=g.dataset.go;F=null;render();window.scrollTo(0,0);return}
 const u=e.target.closest('[data-unit]');if(u){V={view:'unit',u:+u.dataset.unit,tab:'teach'};si=0;M=null;P=null;Q=null;F=null;render();window.scrollTo(0,0);return}
 const t=e.target.closest('[data-tab]');if(t){V.tab=t.dataset.tab;M=null;F=null;unit();return}
 const s=e.target.closest('[data-sec]');if(s){const sec=SECS[V.u][+s.dataset.sec];M={ids:sec.ids,name:sec.name,mode:'lead',i:0};drawM();window.scrollTo(0,0)}
});
loadVoices();render();
}
