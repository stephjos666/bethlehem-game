from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
data=lambda:{k:[(x[1],x[2],x[4]) for x in v[1:]] for k,v in json.loads(U.urlopen('http://localhost:8123/data?all').read()).items()}
try:
 with sync_playwright() as p:
  b=p.chromium.launch();h=b.new_page(viewport={'width':1536,'height':735});h.on('pageerror',lambda e:print('HERR',e));w=h.wait_for_timeout
  ti=lambda t:print(t,'|',h.evaluate('document.body.dataset.v'),h.inner_text('#app>header').replace('\n',' '),'| rows',h.locator('#board li').count(),h.inner_text('#board').replace('\n',' ')[:60],'|',h.locator('footer button:visible').all_inner_texts(),h.inner_text('#msg'))
  h.goto('http://localhost:8123/host.html');w(300);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');w(700);h.click('[data-m=solo]');w(700);print('start btn',h.inner_text('#start'));h.screenshot(path='/tmp/a6a.png')
  def phone(vw=390,vh=760):
    g=b.new_context(viewport={'width':vw,'height':vh},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1300);return g
  st=lambda g,t:print(t,'|',g.inner_text('#gsel').replace('\n',' '),'|',g.inner_text('#home .st'),'|',g.evaluate('RULE.game'))
  g=phone();st(g,'phone closed');g.screenshot(path='/tmp/a6b.png')
  # เล่นตอนปิดรับ
  g.click('#play');g.fill('#who','มิน');g.click('#go');g.wait_for_timeout(500);print('hud',g.inner_text('#time'));g.evaluate("__bt.S.bonus=500;__bt.finish('hit')");g.wait_for_timeout(1500);print(g.inner_text('#send'));g.click('#back')
  h.click('#start');w(1200);ti('opened both');h.screenshot(path='/tmp/a6c.png');h.click('#hm');w(400);ti('home while live');h.click('[data-see=angel]');w(700)
  g.reload();g.wait_for_timeout(1500);st(g,'phone open');g.screenshot(path='/tmp/a6d.png')
  for q,s in [('angel',800),('camel',1700)]:
    g.click(f'#gsel [data-g={q}]');g.wait_for_timeout(300);g.click('#play');g.wait_for_timeout(700);print(q,'hud',g.inner_text('#time'),g.evaluate('!!__bt.S.a'));g.screenshot(path=f'/tmp/a6{q}.png');g.evaluate(f"__bt.S.bonus={s};__bt.finish('hit')");g.wait_for_timeout(2000);print(g.inner_text('#send'));g.click('#back');g.wait_for_timeout(300)
  w(4500);ti('angel');h.click('#tabs button >> nth=1');w(900);ti('camel');print(data())
  # ปิดเกมอูฐขณะกำลังวิ่ง
  g.click('#play');g.wait_for_timeout(500);g.evaluate("__bt.S.bonus=2600");h.click('#stop');h.click('#stop');w(900);ti('camel closed');h.screenshot(path='/tmp/a6e.png')
  g.evaluate("__bt.S.inv=1e9");g.evaluate("document.dispatchEvent(new Event('visibilitychange'))");g.wait_for_timeout(1500);print('mid-run',g.evaluate('__bt.mode'),g.inner_text('#ban'),g.inner_text('#time'));g.screenshot(path='/tmp/a6f.png');g.wait_for_timeout(8500);g.evaluate("__bt.S.bonus=9999;__bt.finish('hit')");g.wait_for_timeout(1500);print(g.inner_text('#send'));print(data());g.click('#back');g.wait_for_timeout(900);st(g,'phone camel closed');g.screenshot(path='/tmp/a6g.png')
  g.click('#play');g.wait_for_timeout(400);g.evaluate("__bt.S.bonus=8888;__bt.finish('hit')");g.wait_for_timeout(1500);print('closed play:',g.inner_text('#send'));g.click('#back')
  h.click('#res');w(900);ti('resumed');g.wait_for_timeout(300);g.reload();g.wait_for_timeout(1500);st(g,'after resume');g.click('#play');g.wait_for_timeout(400);g.evaluate("__bt.S.bonus=5000;__bt.finish('hit')");g.wait_for_timeout(1800);print(g.inner_text('#send'),data())
  h.click('#stopall');h.click('#stopall');w(900);ti('all closed');h.click('#hm');w(300);ti('home');h.click('#start');w(1000);ti('new rounds')
  for i,(a,c) in enumerate([(360,600),(780,360),(820,1100)]):
    x=phone(a,c);x.evaluate("localStorage.bt_me=JSON.stringify({...JSON.parse(localStorage.bt_me||'{}'),name:'มิน',team:'red',hero:0})");x.reload();x.wait_for_timeout(1500);x.screenshot(path=f'/tmp/a6s{i}.png')
finally:srv.kill()
from PIL import Image
o=Image.new('RGB',(1960,1560),'white')
for i,n in enumerate('ace'):o.paste(Image.open(f'/tmp/a6{n}.png').convert('RGB').resize((640,306)),(i*650,0))
x=0
for n in ['b','d','angel','camel','f','g']:o.paste(Image.open(f'/tmp/a6{n}.png').convert('RGB').resize((315,614)),(x,315));x+=325
x=0
for n in range(3):
  m=Image.open(f'/tmp/a6s{n}.png').convert('RGB');k=600/m.height if n!=1 else .6;m=m.resize((int(m.width*k),int(m.height*k)));o.paste(m,(x,945));x+=m.width+10
o.save('/tmp/z.png')
