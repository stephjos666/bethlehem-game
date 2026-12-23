from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
try:
 with sync_playwright() as p:
  b=p.chromium.launch();h=b.new_page(viewport={'width':1366,'height':768});h.on('pageerror',lambda e:print('HERR',e))
  h.goto('http://localhost:8123/host.html');h.wait_for_timeout(400);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(700)
  g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e))
  # ชื่อทีม 2 ทีม
  h.click('#tn');h.select_option('#tc','2');f=h.locator('#tl input');f.nth(0).fill('นักบุญเปาโล');f.nth(1).fill('นักบุญเปาโล');h.click('#tsave');h.wait_for_timeout(200);print('dup:',h.inner_text('#te'))
  f.nth(1).fill('แม่พระฟาติมา');h.screenshot(path='/tmp/t6a.png');h.click('#tsave');h.wait_for_timeout(700);print('open?',h.evaluate('dteam.open'))
  g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1500);g.click('#play');g.wait_for_timeout(500);print('teams:',g.locator('#teams button').all_inner_texts());g.screenshot(path='/tmp/t6b.png')
  g.fill('#who','นีโน่');g.click('#cancel');g.click('#dressb');[g.click('#rand') for _ in range(40)];g.click('#dok')
  # เดี่ยว
  h.click('[data-m=solo]');h.wait_for_timeout(700);g.reload();g.wait_for_timeout(1500);print('card:',g.inner_text('#card'));g.click('#dressb');g.click('#tabs button:nth-child(4)');g.evaluate('opts.scrollTop=999');g.wait_for_timeout(800);g.screenshot(path='/tmp/t6c.png');g.click('#dok');g.click('#edit');print('team row hidden',g.is_hidden('#teams'));g.click('#cancel')
  h.click('#start');h.wait_for_timeout(6000);g.reload();g.wait_for_timeout(1500);g.click('#play');g.wait_for_timeout(500);g.evaluate("__bt.S.bonus=2500;__bt.finish('hit')");g.wait_for_timeout(2500);print(g.inner_text('#ohead'),g.inner_text('#send'));g.screenshot(path='/tmp/t6d.png')
  for i,n in enumerate(['มิน','โบ๊ท','เซซีเลีย']):post(dict(a='score',name=n,team='solo',hero=int('1'+''.join(str((i*3+j)%5) for j in range(10))),score=2000-i*300,dist=9,dev='z%d'%i,run='z%d'%i,sinceStart=900,sinceEnd=50))
  h.wait_for_timeout(5000);h.screenshot(path='/tmp/t6e.png');h.click('#stop');h.click('#stop');h.wait_for_timeout(1200);h.click('#champ');h.wait_for_timeout(8000);h.screenshot(path='/tmp/t6f.png');h.click('#wx')
  h.click('#bk');h.click('#bk');h.wait_for_timeout(1500);print('view',h.evaluate('document.body.dataset.v'))
  # คะแนนที่ส่งช้าหลังล้างกระดานต้องไม่โผล่
  post(dict(a='score',name='ช้า',team='solo',hero=0,score=9999,dist=9,dev='q',run='q',sinceStart=9000,sinceEnd=8000));h.wait_for_timeout(5000);print('view',h.evaluate('document.body.dataset.v'))
  h.click('[data-m=team]');h.wait_for_timeout(600);h.click('#start');h.wait_for_timeout(6500);print(h.inner_text('#rd'),h.locator('#board li').count(),h.inner_text('#board').replace('\n',' '));print('rows kept',len(json.loads(U.urlopen('http://localhost:8123/data').read()))-1)
  # โหมดไม่ต่อ Sheet
  k=b.new_context().new_page();k.on('pageerror',lambda e:print('KERR',e));k.goto('http://localhost:8123/host.html');k.fill('#u2','');k.click('#save');k.wait_for_timeout(300);k.click('[data-m=solo]');k.click('#start');k.wait_for_timeout(6500);k.click('#add');k.fill('#a1','ก');k.fill('#a3','5');k.click('#asave');k.click('#dadd button[value=x]');k.wait_for_timeout(300);print('offline',k.locator('#board li').count());k.click('#stop');k.click('#stop');k.wait_for_timeout(300);k.click('#bk');k.click('#bk');k.wait_for_timeout(300);print(k.evaluate('document.body.dataset.v'));k.click('#start');k.wait_for_timeout(300);print(k.inner_text('#rd'),k.locator('#board li').count())
finally:srv.kill()
from PIL import Image
o=Image.new('RGB',(2100,1130),'white');x=0
for n in 'bcd':
  m=Image.open(f'/tmp/t6{n}.png').convert('RGB').resize((390,760));o.paste(m,(x,0));x+=400
for i,n in enumerate('aef'):o.paste(Image.open(f'/tmp/t6{n}.png').convert('RGB').resize((650,365)),(1210,i*375))
o.save('/tmp/z.png')
