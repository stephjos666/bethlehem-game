const fs=require('fs'),N='../node_modules/';
const f=(fam,w,sub,rng)=>`@font-face{font-family:${fam};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`${N}@fontsource/${fam.toLowerCase()}/files/${fam.toLowerCase()}-${sub}-${w}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${rng}}`;
const T='U+0E01-0E5B,U+200C-200D,U+25CC',L='U+0000-00FF,U+2000-206F';
const fonts=['Chonburi 400','Mitr 400','Mitr 600'].flatMap(x=>{const[a,w]=x.split(' ');return[f(a,w,'thai',T),f(a,w,'latin',L)]}).join('\n');
fs.mkdirSync('../dist/bethlehem-game',{recursive:true});
for(const[a,b]of[['game.html','index.html'],['host.html','host.html']]){ if(!fs.existsSync(a))continue;
 let h=fs.readFileSync(a,'utf8');if(!process.env.DEV)h=h.replace(/^\/\*DEV\*\/.*$/m,'');h=h.replace('/*FONTS*/',()=>fonts).replace('/*ANGEL*/',()=>fs.readFileSync('angel.js','utf8')+fs.readFileSync('toon.js','utf8')).replace('/*SHARED*/',()=>fs.readFileSync('shared.js','utf8')).replace('/*QR*/',()=>fs.readFileSync(N+'qrcode-generator/dist/qrcode.js','utf8').replace(/<\/script/g,'<\\/script'));
 fs.writeFileSync('../dist/bethlehem-game/'+b,h);console.log(b,h.length)}

if(fs.existsSync('guide.html'))fs.writeFileSync('../dist/คู่มือติดตั้ง.html',fs.readFileSync('guide.html','utf8').replace('/*FONTS*/',()=>fonts).replace('/*CODE*/',()=>JSON.stringify(fs.readFileSync('Code.gs','utf8')).replace(/</g,'\\u003c')));
fs.copyFileSync('questions.js','../dist/bethlehem-game/questions.js');
