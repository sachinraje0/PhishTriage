"use strict";
const $ = id => document.getElementById(id);
const fields = ["display","address","trusted","known","actual","message","shown"];
const samples = {
 invoice:["Northstar Supply","billing@northstar-supp1y.example","northstar-supply.example","4012","8076","Invoice NS-1048  •  ₹48,500\n\nPlease settle this invoice today using our updated bank details. Please send a receipt after payment."],
 email:["support@acme.example","alert@acme-check.example","acme.example","","","Urgent! Verify your account immediately at http://acme-check.example/login"],
 url:["","","","","","http://192.0.2.10/login"],
 routine:["Northstar Supply","billing@northstar-supply.example","northstar-supply.example","","","Attached is the agenda for Friday’s supplier meeting. See you at 10 am."]
};
let type, current;
function clearResult(){
 current=null;
 $("report").disabled=true;
 $("demo").hidden=true;
 $("result").style.removeProperty("--tone");
 $("verdict").textContent="Waiting";
 $("score").textContent="—";
 $("arc").style.display="none";
 $("summary").textContent="Enter content and select Analyze risk.";
 $("signals").replaceChildren();
 $("advice").textContent="Use only the last four digits for account comparisons. Leave out passwords and confidential details.";
 $("save").disabled=true;
 $("save").textContent="＋   Add to review queue";
}
function selectType(next){
 type=next;
 fields.forEach(id=>$(id).value="");
 document.querySelectorAll("[data-type]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.type===type));
 $("shownRow").hidden=type!=="url";
 $("sender").hidden=type==="url";
 $("bank").hidden=type!=="invoice";
 $("prompt").textContent={url:"One URL or domain",invoice:"Invoice text",email:"Email body"}[type];
 $("sample").value="";
 clearResult();
}
document.querySelectorAll("[data-type]").forEach(b=>b.onclick=()=>{
 if(type!==b.dataset.type) selectType(b.dataset.type);
});
$("scan").onreset=e=>{e.preventDefault();selectType(type);$("message").focus()};
$("scan").oninput=()=>{$("sample").value="";clearResult()};

// Each URL is evaluated by the shared analyzer. Count only the highest scoring link.
function referenceDomain(value){
 const domain=value.toLowerCase().replace(/^www\./,"").replace(/\.$/,"");
 if(value && (!domain.includes(".") || domain.split(".").some(label=>!/^([a-z0-9]|[a-z0-9][a-z0-9-]{0,61}[a-z0-9])$/.test(label))))
  throw Error("Enter a domain only, such as supplier.example, with no spaces or slashes.");
 return domain;
}
function analyze(data){
 const hits=[];
 const add=(title,points,detail)=>hits.push({title,points,detail});
 const {message,known,actual}=data;
 if(type==="invoice" && known && actual && known!==actual)
  add("Account digits differ",35,"On file •••• "+known+"   →   Invoice •••• "+actual);
 if(typeof analyzeUrl!=="function")throw Error("URL analyzer unavailable. Keep urlAnalyzer.js beside index.html and reload.");
 if(type==="invoice" && (known||actual) && (!known||!actual))throw Error("Supply both sets of four digits or leave both blank.");
 const trusted=referenceDomain(data.trusted);
 const claimed=referenceDomain(data.shown);
 const from=data.address.toLowerCase().split("@").pop();
 const shown=data.display.toLowerCase().match(/[\w.+-]+@[\w.-]+/);
 if(shown && data.address && shown[0]!==data.address.toLowerCase())
  add("Displayed address differs",25,"The address in the display name differs from the sender address.");
 const links=type==="url"?[message]:message.match(/https?:\/\/[^\s<>"']+/gi)||[];
 let highest=null;
 const unexpected=host=>trusted && host && !isSame(host,trusted);
 const otherSender=unexpected(from)?from:"";
 for(const [i,link] of links.entries()){
  const host=getHost(link);
  if(type==="url" && (!host || /\s|\\/.test(link) || (!host.includes(".") && !host.startsWith("[")) ||
      /^(?!https?:\/\/)[a-z][\w+.-]*:(?!\d)/i.test(link)))
   throw Error("Enter a single HTTP or HTTPS address, or a domain such as shop.example.");
  const analysis=analyzeUrl(link,claimed);
  // Avoid a second mismatch penalty when the reference is also the displayed domain.
  const mismatch=!otherSender && unexpected(host) && !(claimed && !isSame(host,claimed));
  const rank=analysis.score+(mismatch?30:0);
  if(!highest || rank>highest.rank)highest={analysis,rank,mismatch,host,index:i+1};
 }
 const other=otherSender || (highest?.mismatch?highest.host:"");
 if(other){
  const fold=s=>s.replace(/1/g,"l").replace(/0/g,"o").replace(/[-.]/g,"");
  add(fold(other)===fold(trusted)?"Lookalike domain":"Unexpected domain",30,other+" differs from "+trusted);
 }
 if(highest?.analysis.score){
  const prefix=links.length>1?"Highest scoring link (#"+highest.index+" of "+links.length+"). ":"";
  add("URL indicators",highest.analysis.score,prefix+highest.analysis.reasons.join(" · "));
 }
 if(type!=="url"){
  if(/\b(urgent|immediately|today|within an hour|final warning)\b/i.test(message))
   add("Time pressure",10,"The sender asks you to act quickly.");
  if(/(updated|new|changed|change of)\s+(bank|payment|account)|bank details (have )?changed/i.test(message))
   add("Payment details changed",20,"The message mentions new payment instructions.");
  if(/\b(otp|password|verify your account|login credentials)\b/i.test(message))
   add("Account access language",25,"The message mentions credentials or account verification.");
 }

 // Additional phishing keyword detection
 if(type !== "url") {

   const suspiciousWords = [
     "free reward",
     "claim your prize",
     "you are a winner",
     "account suspended",
     "account blocked",
     "confidential information",
     "immediate payment",
     "send your otp"
   ];

   const foundWords = suspiciousWords.filter(word =>
     message.toLowerCase().includes(word)
   );

   if(foundWords.length > 0) {
     add(
       "Suspicious keywords detected",
       Math.min(foundWords.length * 5, 20),
       "Found: " + foundWords.join(", ")
     );
   }
 }

 return hits;
}
function node(tag,value,cls=""){
 const el=document.createElement(tag);
 el.textContent=value; el.className=cls; return el;
}
function run(manual=false){
 const demo=$("sample").value;
 clearResult();
 $("demo").hidden=!demo;
 const data=Object.fromEntries(fields.map(id=>[id,$(id).value.trim()]));
 if(!data.message){$("summary").textContent="Enter some text first.";return}
 let hits;
 try{hits=analyze(data)}catch(error){$("summary").textContent=error.message;return}
 const score=Math.min(100,hits.reduce((s,h)=>s+h.points,0));
 const level=score>=60?2:score>=30?1:0;
 const verdict=["Low risk*","Needs review","High risk"][level];
 $("result").style.setProperty("--tone",["#69eed1","#ffcb73","#ff896f"][level]);
 $("verdict").textContent=verdict;
 $("score").textContent=score;
 $("arc").style.display=score?"block":"none";
 $("arc").style.strokeDasharray=score+" 100";
 $("summary").textContent=hits.length+(hits.length===1?" signal":" signals")+" · Rule score capped at 100, not a probability";
 hits.forEach(h=>{
  const line=node("div","","signal"), title=node("div","","row");
  title.append(node("strong",h.title),node("b","+"+h.points));
  line.append(title,explain(h,data));
  $("signals").append(line);
 });
 $("advice").textContent=level===0?"*Few or no rules matched. Safety is unverified. Confirm sensitive requests independently.":type==="invoice"?"Pause payment. Call the supplier using a number already in your records to verify the account.":"Leave links unopened. Check the request through a familiar app or a trusted contact.";
 current={type,score,verdict,rules:hits.map(h=>h.title)};
 $("report").disabled=false;
 if(manual) record(current);
 if(score && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  $("arc").animate([{strokeDasharray:"0 100"},{strokeDasharray:score+" 100"}],{duration:550,easing:"ease-out"});
 $("save").disabled=!level;
}
$("scan").onsubmit=e=>{e.preventDefault();run(true)};
function loadSample(key){
 if(!key){selectType(type);return}
 selectType(key==="routine"?"email":key);
 $("sample").value=key;
 fields.forEach((id,i)=>$(id).value=samples[key][i]||"");
 run();
}
$("sample").onchange=e=>loadSample(e.target.value);

// Only fixed rule names and triage metadata enter storage.
const key="cybershadows.queue.v2";
let queue=[], local=true;
try{
 const rows=JSON.parse(localStorage.getItem(key)||"[]");
 if(!Array.isArray(rows)||!rows.every(r=>r&&Array.isArray(r.rules)))throw Error();
 queue=rows;
}catch{local=false}
function renderQueue(){
 $("storage").textContent=local?"THIS BROWSER":"SESSION ONLY";
 $("count").textContent=queue.length;
 $("items").textContent=queue.length?"":"No cases saved.";
 queue.forEach((row,i)=>{
  const entry=node("div","","entry row");
  const text=node("div",row.type+" · "+row.verdict+" · "+row.score+"/100 · "+row.time);
  text.append(node("p",row.rules.join(" • ")));
  const remove=node("button","Delete");
  remove.onclick=()=>{queue.splice(i,1);persist()};
  entry.append(text,remove);$("items").append(entry);
 });
}
function persist(){
 if(local)try{localStorage.setItem(key,JSON.stringify(queue))}catch{local=false;alert("Storage unavailable. Changes apply only to this session. Previous local records may remain.")}
 renderQueue();
}
$("save").onclick=()=>{
 if(!current||current.score<30)return;
 queue.unshift({...current,time:new Date().toLocaleString()});
 persist();$("save").disabled=true;$("save").textContent="Saved to review queue";
};
renderQueue();

// Highlight only the rule evidence on screen. No entered text in exports.
function explain(hit,data){
 const p=node("div","","evidence");
 if(hit.title==="Lookalike domain"){
  const [observed,expected]=hit.detail.split(" differs from ");
  for(const [label,word,other] of [["Received",observed,expected],["Trusted",expected,observed]]){
   const row=node("div",label+"  ","compare");
   let a=0,b=0;
   while(a<word.length && word[a]===other[a])a++;
   while(b<Math.min(word.length,other.length)-a && word.at(-1-b)===other.at(-1-b))b++;
   row.append(word.slice(0,a),node("mark",word.slice(a,word.length-b)||"∅"),word.slice(word.length-b));
   p.append(row);
  }
  return p;
 }
 p.textContent=hit.detail;
 const patterns={
  "Time pressure":/\b(urgent|immediately|today|within an hour|final warning)\b/i,
  "Payment details changed":/(updated|new|changed|change of)\s+(bank|payment|account)|bank details (have )?changed/i,
  "Account access language":/\b(otp|password|verify your account|login credentials)\b/i
 };
 const pattern=patterns[hit.title];
 if(pattern){
  const matched=data.message.match(pattern);
  if(matched)p.append(" ",node("mark",matched[0]));
 }
 return p;
}
function network(){
 $("net").textContent=navigator.onLine?"Network available":"Offline";
}
window.addEventListener("online",network);
window.addEventListener("offline",network);
network();
let total=0,flagged=0,high=0;
function record(item){
 if(item){
  total++;
  if(item.score>=30)flagged++;
  if(item.score>=60)high++;
  $("recent").prepend(node("p",[new Date().toLocaleTimeString(),item.type,item.score+"/100",item.verdict].join(" · ")));
  if($("recent").childElementCount>10)$("recent").lastElementChild.remove();
 }
 $("stats").textContent=total+" manual scans   ·   "+flagged+" flagged   ·   "+high+" high risk   ·   Resets on reload";
}
$("resetHistory").onclick=()=>{
 total=flagged=high=0;
 $("recent").replaceChildren();
 record();
};
record();
function reportText(item){
 return ["PhishTriage | CyberShadows", "Exported "+new Date().toLocaleString(),
 "Category: "+item.type,"Rule score: "+item.score+"/100","Verdict: "+item.verdict,
 "", "Signals",...item.rules.map(x=>"- "+x),item.rules.length?"":"No rules matched.",
 $("advice").textContent,"","Rule-based triage only. Scores are not probabilities. Safety is not guaranteed.",
 "Original text, addresses and account digits omitted."].join("\r\n");
}
$("report").onclick=()=>{
 if(!current)return;
 const a=node("a","");
 a.download="PhishTriage-"+Date.now()+".txt";
 a.href=URL.createObjectURL(new Blob([reportText(current)],{type:"text/plain;charset=utf-8"}));
 document.body.append(a);
 a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),1500);
};
loadSample("invoice");
