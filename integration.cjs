// Node-only UI controller checks with a simulated DOM.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const dom={};
function elem(){return {children:[],append(...a){this.children.push(...a)},prepend(...a){this.children.unshift(...a)},replaceChildren(){this.children=[]},style:{setProperty(){},removeProperty(){}},animate(){},focus(){}}}
const document={createElement:elem,getElementById(id){return dom[id]??=elem()},querySelectorAll(){return []}};
const localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}};
const context=vm.createContext({assert,URL,document,localStorage,navigator:{onLine:false},window:{matchMedia:()=>({matches:false}),addEventListener(){}}});
for(const file of ["urlAnalyzer.js","app.js"])vm.runInContext(fs.readFileSync(file,"utf8"),context);
vm.runInContext(`
for(const [s,n] of Object.entries({invoice:95,email:100,routine:0,url:65})){loadSample(s);assert.equal(current.score,n)}
loadSample("invoice");assert(!/northstar|4012|8076/i.test(reportText(current)));assert.equal(total,0);
$("actual").value="4012";run(true);assert.equal(current.score,60);assert.equal(total,1);
$("save").onclick();assert.equal(queue.length,1);assert(!localStorage[key].includes("northstar"));
$("items").children.at(-1).children[1].onclick();assert.equal(queue.length,0);
selectType("email");assert.equal(current,null);
function scanText(category,text,values={}){
 selectType(category);
 $("message").value=text;
 for(const [key,value] of Object.entries(values))$(key).value=value;
 run(true);
 return current?.score;
}
assert.equal(scanText("url","https://evil.example",{shown:"www.paytm.com",trusted:"paytm.com"}),40);
assert.equal(scanText("email","http://192.0.2.10/login http://192.0.2.10/login"),65);
assert.equal(scanText("email","https://normal.example https://bit.ly/test"),30);
assert.equal(scanText("invoice","Urgent! Our bank details changed."),30);
assert.equal(scanText("email","claim your prize"),5);
assert.equal(scanText("url","not a link"),undefined);
assert.equal(scanText("url","javascript:alert(1)"),undefined);
assert.equal(scanText("invoice","Invoice",{actual:"1234"}),undefined);
assert.equal(scanText("url","https://bit.ly/test"),30);
assert(!reportText(current).includes("bit.ly"));
assert.equal(scanText("url","https://quiet-site.example"),0);
`,context);
const html=fs.readFileSync("index.html","utf8");
assert.deepEqual([...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),["urlAnalyzer.js","app.js"]);
for(const id of Object.keys(dom))assert(html.includes('id="'+id+'"'),id);
console.log("Dashboard integration checks passed");
