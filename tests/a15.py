from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
try:
 with sync_playwright() as p:
  post(dict(a='start',pin='2512',game='both',mode='solo',names=['a','b','c','d'],mins=0))
  for i in range(14):post(dict(a='live',dev='d%d'%i,name='น้อง%d'%i,game='camel' if i%2 else 'angel',run=i<9))
  b=p.chromium.launch()
  g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page();g.on('pageerror',lambda e:print('GERR',e))
  g.goto('http://localhost:8123/?s='+A);g.evaluate("localStorage.bt_me=JSON.stringify({name:'มือถือจริง',team:'red',hero:0,game:'camel'})");g.reload();g.wait_for_timeout(1500)
  h=b.new_page(viewport={'width':1536,'height':735});h.on('pageerror',lambda e:print('HERR',e));h.goto('http://localhost:8123/host.html');h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(4500)
  h.screenshot(path='w1.png')
  h.click('#who');h.wait_for_timeout(400);print(h.inner_text('#wl').replace('\n',' '))
  R=lambda t:print(t,h.inner_text('#wl li:first-child'),[x for x in json.loads(U.urlopen(A+'?a=board&who=1').read())['who'] if 'มือถือ' in x['name']])
  R('before');g.click('#play');h.wait_for_timeout(5000);R('playing');h.screenshot(path='w2.png')
  print('board without who:', 'who' in json.loads(U.urlopen(A+'?a=board').read()))
finally:srv.kill()
