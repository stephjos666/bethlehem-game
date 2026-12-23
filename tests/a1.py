# ผู้เล่นจำลอง: วัดความยากของเกมทูตสวรรค์
import sys,statistics as st
from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.5)
JS='''([seed,react,err,qok,cap])=>{ // react = วินาทีที่ตอบสนองช้า, err = ความคลาดเคลื่อนการเล็ง
 const B=__bt; let rs=seed*9973+1; const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647}, N=()=>rnd()+rnd()+rnd()-1.5;
 localStorage.clear(); B.srv.round=null; B.begin(); const S=B.S; clearTimeout(); B.aTap(); let aim=0,lastG=-1,hist=[],cool=0,t=0;
 while(B.mode==='run'&&t<cap){ const a=S.a; 
  if(a.q){ if(a.q.lock<=0&&!a.q.picked){a.q.picked=1;const o=a.q.o;const right=o.opt[0]===o.asked.a?0:1;o.pick=rnd()<qok?right:1-right;B.aTap()} B.tick(1/60);t+=1/60;continue}
  const nx=a.gates.find(o=>o.x+o.w-S.d>-18); 
  if(nx&&nx.i!==lastG){lastG=nx.i;aim=N()*err}
  let c=390; if(nx){ c=nx.q?(nx.pick===undefined?398:(B.A_OPEN[nx.pick][0]+B.A_OPEN[nx.pick][1])/2):B.aC(nx); }
  hist.push([a.y,a.vy]); const d=Math.max(0,Math.round(react*60)); const h=hist[Math.max(0,hist.length-1-d)]; if(hist.length>200)hist.shift();
  cool-=1/60; const py=a.y*0+h[0]+h[1]*react; if(cool<=0&&py+ (h[1]>0?h[1]*.05:0)>c+34+aim){B.aTap();cool=.13+rnd()*.05*(1+react*4)}
  B.tick(1/60);t+=1/60 }
 return [S.a.n,Math.round(t),S.bonus,S.log.filter(l=>l.ok).length,S.log.length] }'''
try:
 with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8123/?s=x');g.wait_for_timeout(500)
  g.evaluate("window.requestAnimationFrame=()=>0")
  for nm,r,e,q in [('perfect',0,0,1),('good',.05,38,.85),('mid',.09,62,.7),('novice',.13,90,.55)]:
    R=[g.evaluate(JS,[i,r,e,q,400]) for i in range(1,61)]
    n=sorted(x[0] for x in R);print(nm,'gates med',st.median(n),'p25',n[15],'p75',n[45],'max',n[-1],'| sec med',st.median([x[1] for x in R]),'| score med',st.median([x[2] for x in R]),'| reach30',sum(x>=30 for x in n))
finally:srv.kill()
