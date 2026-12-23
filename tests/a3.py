# ระบบจริงกับเกมทูตสวรรค์: นับคะแนน ส่งเฉพาะที่ดีขึ้น สลับเกม พัก หมดเวลา
import subprocess,time,json,urllib.request as U
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
rows=lambda:len(json.loads(U.urlopen('http://localhost:8123/api?a=board').read())['entries'])
try:
 with sync_playwright() as p:
  b=p.chromium.launch();h=b.new_page(viewport={'width':1366,'height':768});h.on('pageerror',lambda e:print('HERR',e));h.goto('http://localhost:8123/host.html');h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(700)
  g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page();sent=[];g.on('pageerror',lambda e:print('GERR',e));g.on('request',lambda r:sent.append(r.post_data) if r.method=='POST' else None);g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1000)
  h.click('[data-g=camel]');h.wait_for_timeout(600);print('host title',h.inner_text('#home h2').replace('\n',''));g.reload();g.wait_for_timeout(1300);print('phone camel:',g.inner_text('#menu h1').replace('\n',''),'|',g.locator('#hl li').count())
  h.click('[data-g=angel]');h.wait_for_timeout(600);g.reload();g.wait_for_timeout(1300);print('phone angel:',g.inner_text('#menu h1').replace('\n',''))
  h.click('#start');h.wait_for_timeout(5600);g.reload();g.wait_for_timeout(1300);g.click('#play');g.fill('#who','นีโน่');g.click('#go');g.wait_for_timeout(300)
  def die(n,ans=''):
    g.evaluate("([n])=>{const B=__bt;B.aTap();B.S.bonus=n;B.S.a.n=n/100;B.finish('hit')}",[n]);g.wait_for_timeout(1500);print(n,'->',g.inner_text('#send'),'posts',len(sent))
  die(700);g.click('#again');die(300);g.click('#again');die(1500);g.click('#rank2');g.wait_for_timeout(700);print('rank',g.inner_text('#rl').replace('\n',' ')[:90]);g.click('#rx')
  # พักแล้วกลับมาต้องลอยรอ ไม่ตายทันที
  g.click('#again');g.wait_for_timeout(200);g.mouse.click(200,400);g.click('#pz');g.wait_for_timeout(300);g.click('#res');g.wait_for_timeout(1500);print('after pause',g.evaluate('[__bt.mode,__bt.S.a.on]'))
  # คำถามค้างบนจอแล้วหมดเวลา บินต่อเอง
  g.evaluate("()=>{const B=__bt,S=B.S;S.a.gates.forEach(o=>o.q&&(o.x=S.d+400));B.aTap();S.a.inv=99}");g.wait_for_timeout(3500);print(g.evaluate("JSON.stringify([__bt.mode,__bt.S.d,__bt.S.a.y,__bt.S.a.on,__bt.S.a.inv,!!__bt.S.a.q,__bt.S.a.gates.map(o=>[o.i,o.x,!!o.q,!!o.asked])])"));g.evaluate("__bt.S.a.q&&(__bt.S.a.q.t=.2)");g.wait_for_timeout(500);print('gq hidden',g.is_hidden('#gq'))
  # กดค้างไว้กลางอากาศแล้วรอบหมดเวลา
  g.evaluate("()=>{const B=__bt;B.S.a.on=false;B.S.a.inv=99;B.S.bonus=2222;B.srv.round.end=Date.now()+B.srv.off+400}");g.wait_for_timeout(1800);print('time up',g.inner_text('#why'),'posts',len(sent))
  g.wait_for_timeout(9000);h.wait_for_timeout(500);h.mouse.move(5,5);h.screenshot(path='/tmp/a3h.png');print(h.inner_text('#board').replace('\n',' ')[:80]);h.click('#stop');h.click('#stop');h.wait_for_timeout(800);h.click('#rev');print('quiz review ok',h.is_visible('#key'))
finally:srv.kill()
