// จำลอง Google Apps Script แล้วรัน Code.gs ตัวจริง
const vm=require('vm'),fs=require('fs'),http=require('http');
const ROOT=fs.existsSync(__dirname+'/src')?__dirname:__dirname+'/..'; // วางไว้ที่ราก repo หรือใน tests/ ก็ได้
let tabs={},props=process.env.GAME?{conf:JSON.stringify({mode:'team',names:['ทีมแดง','ทีมเหลือง','ทีมเขียว','ทีมน้ำเงิน'],game:process.env.GAME})}:{},cache={};
const mk=data=>({getLastRow:()=>data.length,appendRow:r=>data.push(r),setFrozenRows(){},getMaxRows:()=>1000,getRange:(r,c,n=1,m=1)=>({getValues:()=>data.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m)),setValues(v){v.forEach((q,i)=>{data[r-1+i]=data[r-1+i]||[];q.forEach((z,j)=>data[r-1+i][c-1+j]=z)})},setValue(v){data[r-1][c-1]=v},setNumberFormat(){return this}})});
const ctx={console,JSON,Date,Math,Number,String,Object,Infinity,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>props[k]=v,getProperties:()=>({...props}),deleteProperty:k=>delete props[k]})},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,getAll:ks=>Object.fromEntries(ks.filter(k=>cache[k]).map(k=>[k,cache[k]])),put:(k,v)=>cache[k]=v,remove:k=>delete cache[k]})},
 LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
 SpreadsheetApp:{flush(){},getActiveSpreadsheet:()=>({getSheetByName:n=>tabs[n]?mk(tabs[n]):null,insertSheet:n=>{tabs[n]=[];return mk(tabs[n])}})},
 ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(ROOT+'/src/Code.gs','utf8'),ctx);
let down=false;
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname=='/down'){down=true;return r.end('1')} if(u.pathname=='/up'){down=false;return r.end('1')} if(u.pathname=='/data')return r.end(JSON.stringify(u.search=='?all'?tabs:Object.values(tabs).flat()));
 if(u.pathname.startsWith('/api')){ if(down)return q.socket.destroy(); let b='';q.on('data',d=>b+=d).on('end',()=>{r.setHeader('Access-Control-Allow-Origin','*');const o=q.method=='POST'?ctx.doPost({postData:{contents:b}}):ctx.doGet({parameter:Object.fromEntries(u.searchParams)});setTimeout(()=>r.end(o.t),200)});return}
 const f=ROOT+'/dist/bethlehem-game/'+(u.pathname=='/'?'index.html':u.pathname.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('Content-Type','text/html');r.end(process.env.NOSTORY&&u.pathname=='/'?String(fs.readFileSync(f)).replace('<script src="questions.js">','<script src="questions.js"></script><script>STORIES.length=0</script><script src="x.js">'):fs.readFileSync(f))}).listen(process.env.PORT||8123,function(){if(process.send)process.send(this.address().port)});
