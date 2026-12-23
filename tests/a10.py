from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for start in [0,13,14]:
    g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/')
    g.evaluate(f"localStorage.bt_me=JSON.stringify({{name:'มิน',team:'red',hero:0,game:'angel'}});localStorage.bt_story='{start}'");g.reload();g.wait_for_timeout(900);g.click('#play');g.wait_for_timeout(300)
    # บอทบินเองตามเวลาจริง ไม่แตะคะแนน
    g.evaluate("""()=>{window.__log=[];const B=__bt;let last='';setInterval(()=>{const S=B.S,a=S&&S.a;const m=B.mode;if(m!==last){__log.push([m,document.getElementById('score')?document.getElementById('score').textContent:'',document.querySelector('#story header').innerText]);last=m}
      if(m==='story'){const s=document.getElementById('sgo');if(!s.disabled)s.click();return} if(m!=='run'||!a)return; if(!a.on){B.aTap();return}
      a.inv=1;S.dead=false; if(a.q){if(a.q.lock<=0){a.q.o.ans=1;B.aTap()}return} const o=a.gates.find(o=>o.x+90>S.d+100&&!o.done);let y=380;if(o)y=o.q?(o.opt?(o.opt[0]===o.asked.a?203:593):380):(o.y||o.c||380); if(a.y>y+12&&a.vy>-50)B.aTap()},16)}""")
    g.wait_for_timeout(45000);print(start,g.evaluate("[__bt.mode,__bt.S.a.n,localStorage.bt_story,JSON.stringify(__log)]"));g.context.close()
finally:srv.kill()
