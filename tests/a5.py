from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
def fill(t,team,base):
  for i,n in enumerate(['มิน','โบ๊ท','เซซีเลีย','อันนา']):post(dict(a='score',name=n,team=team or ['red','yellow','green','blue'][i],hero=int('1'+''.join(str((i*3+j)%5) for j in range(10))),score=base-i*base//6,dist=9,dev='d%d'%i,run=t+str(i),sinceStart=100,sinceEnd=50,ans='101,-102'))
try:
 with sync_playwright() as p:
  b=p.chromium.launch();h=b.new_page(viewport={'width':1536,'height':735});h.on('pageerror',lambda e:print('HERR',e));w=h.wait_for_timeout
  ti=lambda t:print(t,'|',h.evaluate('document.body.dataset.v'),h.inner_text('#app>header').replace('\n',' '),'| rows',h.locator('#board li').count(),h.inner_text('#board').replace('\n',' ')[:70],'| btn',[x for x in h.locator('footer button:visible').all_inner_texts()])
  h.goto('http://localhost:8123/host.html');w(300);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');w(700)
  h.click('[data-g=camel]');w(500);h.click('[data-m=solo]');w(500);h.click('#start');w(5800);fill('c','solo',6000);w(4500);ti('camel live')
  h.click('#stop');h.click('#stop');w(900);ti('camel end');h.click('#hm');w(400);ti('home');w(3500);ti('home stays');h.screenshot(path='/tmp/a5a.png')
  h.click('[data-g=angel]');w(500);h.click('[data-m=team]');w(500);h.click('#start');w(5800);fill('a','',900);w(4500);ti('angel live');h.screenshot(path='/tmp/a5b.png')
  h.click('#tabs button:has-text("อูฐ")');w(900);ti('peek camel');w(3500);h.screenshot(path='/tmp/a5c.png');ti('peek stays')
  g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1300)
  g.click('#rankb');g.wait_for_timeout(1200);print('phone',g.inner_text('#rank').replace('\n',' ')[:120]);g.screenshot(path='/tmp/a5d.png');g.click('#rg [data-g=camel]');g.wait_for_timeout(1200);print('phone',g.inner_text('#rank').replace('\n',' ')[:120]);g.screenshot(path='/tmp/a5e.png');g.wait_for_timeout(8500);print('phone stays',g.inner_text('#rank header'),g.locator('#rl li').count());print('rule after',g.evaluate('[RULE.game,RULE.mode]'))
  h.locator('#tabs button').nth(0).click();w(900);h.click('#stop');h.click('#stop');w(900);h.click('#tabs button:has-text("อูฐ")');w(900);ti('camel after angel ended');h.click('#champ');w(6500);h.screenshot(path='/tmp/a5f.png');h.click('#wx')
  h.reload();w(1500);ti('reload');h.click('#tabs button:has-text("อูฐ")');w(900);h.locator('#board li').nth(0).hover();h.locator('#board .x').nth(0).click();h.locator('#board .x').nth(0).click();w(1000);ti('hide camel')
  h.click('#start');w(1200);ti('next camel round');w(5000);h.click('#stop');h.click('#stop');w(900);h.click('#bk');h.click('#bk');w(1000);ti('clear camel');h.click('[data-see=angel]');w(900);ti('angel kept')
  k=b.new_context().new_page();k.on('pageerror',lambda e:print('KERR',e));k.goto('http://localhost:8123/host.html');k.fill('#u2','');k.click('#save');k.wait_for_timeout(300);k.click('#start');k.wait_for_timeout(5500);k.click('#stop');k.click('#stop');k.wait_for_timeout(300);k.click('#hm');k.wait_for_timeout(300);print('offline',k.evaluate('document.body.dataset.v'));k.click('#start');k.wait_for_timeout(300);print(k.inner_text('#rd'))
finally:srv.kill()
from PIL import Image
o=Image.new('RGB',(1560,1200),'white')
for i,n in enumerate('abcf'):o.paste(Image.open(f'/tmp/a5{n}.png').convert('RGB').resize((770,368)),(i%2*780,i//2*375))
for i,n in enumerate('de'):o.paste(Image.open(f'/tmp/a5{n}.png').convert('RGB').resize((225,438)),(i*235,756))
o.save('/tmp/z.png')
