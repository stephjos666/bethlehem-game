from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
try:
 with sync_playwright() as p:
  post(dict(a='start',pin='2512',game='camel',mode='solo',names=['a','b','c','d'],mins=0))
  def add(a,b):
    for i in range(a,b):post(dict(a='score',game='camel',name='น้อง%d'%(i+1),team='solo',hero=11015210001,score=9000-i*50,dist=9,dev='d%d'%i,run='r%d'%i,sinceStart=0.5,sinceEnd=0.1))
  time.sleep(1);add(0,10)
  b=p.chromium.launch();h=b.new_page(viewport={'width':1536,'height':735});h.on('pageerror',lambda e:print('HERR',e));h.goto('http://localhost:8123/host.html');h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(1500)
  q=lambda t:print(t,h.inner_text('#app>header h1'),h.locator('#board li').count(),h.evaluate('board.scrollHeight>board.clientHeight+3'))
  q('10 people');add(10,45);h.wait_for_timeout(5000);q('45 people');h.mouse.move(500,400);h.mouse.wheel(0,9999);h.wait_for_timeout(900);print('scrolled',h.evaluate('board.scrollTop')>100)
  g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1200);g.click('#rankb');g.wait_for_timeout(1500);print('phone rows',g.locator('#rl li').count(),g.locator('#rl li').last.inner_text().replace('\n',' '))
finally:srv.kill()
