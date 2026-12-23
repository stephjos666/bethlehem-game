from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(o).encode())).read())
N=['มิน','โบ๊ท','เซซีเลีย','จอห์นนี่ชื่อยาวมาก','ฟลุ๊ค','อันนา','ปอนด์','มะลิ']
def fill(team):
  for i in range(32):post(dict(a='score',name=N[i%8]+(str(i//8) if i>7 else ''),team=team or ['red','yellow','green','blue'][(i*i+i//3)%4],hero=int('1'+''.join(str((i*3+j)%5) for j in range(10))),score=4200-i*90,dist=9,dev='d%d%s'%(i,team),run='r%d%s'%(i,team),sinceStart=100,sinceEnd=50))
try:
 with sync_playwright() as p:
  b=p.chromium.launch();h=b.new_page(viewport={'width':1366,'height':768});h.on('pageerror',lambda e:print('HERR',e))
  h.goto('http://localhost:8123/host.html');h.wait_for_timeout(300);h.fill('#u2',A);h.fill('#u3','2512');h.click('#save');h.wait_for_timeout(600);h.click('#start');h.wait_for_timeout(5600);fill('')
  P=[]
  for nm,w,H in [('a',390,760),('b',360,600),('c',780,360)]:
    g=b.new_context(viewport={'width':w,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page();g.on('pageerror',lambda e:print('GERR',e));g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1200);P.append((nm,g))
    g.click('#play');g.fill('#who','นีโน่');g.locator('#teams button').nth(0).click();g.click('#go');g.wait_for_timeout(500);g.evaluate("__bt.S.bonus=1500;__bt.finish('hit')");g.wait_for_timeout(1900);print(g.inner_text('#send'));g.click('#rank2');g.wait_for_timeout(1000);g.screenshot(path=f'/tmp/t8{nm}1.png')
    g.locator('#rl .tb',has_text='ทีมของคุณ').click();g.wait_for_timeout(300);g.screenshot(path=f'/tmp/t8{nm}2.png');print(g.inner_text('#rank header'),'|',g.inner_text('#rs'),g.is_visible('#rme'))
  h.wait_for_timeout(4500);h.mouse.move(5,5);h.screenshot(path='/tmp/t8h1.png');h.locator('#board li').nth(0).click();h.wait_for_timeout(500);h.screenshot(path='/tmp/t8h2.png');h.click('#dmem button[value=x]')
  g=P[0][1];g.click('#rb');print('back',g.locator('#rl .tb').count());g.locator('#rl .tb').nth(1).click();g.wait_for_timeout(9000);print('stay in team after refresh',g.is_visible('#rb'))
  h.click('#stop');h.click('#stop');h.wait_for_timeout(900);h.click('#champ');h.wait_for_timeout(6500);h.screenshot(path='/tmp/t8h3.png');h.click('#wx');h.click('#bk');h.click('#bk');h.wait_for_timeout(900)
  h.click('[data-m=solo]');h.wait_for_timeout(500);h.click('#start');h.wait_for_timeout(5600);fill('solo')
  g.click('#rx');g.wait_for_timeout(300);g.click('#back') ;g.click('#rankb');g.wait_for_timeout(1500);print('solo',g.locator('#rl .tb').count(),g.locator('#rl li').count(),g.is_visible('#rb'));g.screenshot(path='/tmp/t8a3.png');h.wait_for_timeout(3500);h.screenshot(path='/tmp/t8h4.png');print('board',h.locator('#board li').count())
finally:srv.kill()
from PIL import Image
o=Image.new('RGB',(1900,1780),'white');x=0
for n,w in [('a1',390),('a2',390),('a3',390),('b1',300),('b2',300)]:
  m=Image.open(f'/tmp/t8{n}.png').convert('RGB');m=m.resize((w,m.height*w//m.width));o.paste(m,(x,0));x+=w+10
for i in (1,2):o.paste(Image.open(f'/tmp/t8c{i}.png').convert('RGB').resize((500,231)),(1190+0*i,510+(i-1)*0) if i==1 else (1700-0,510))
for i in range(4):o.paste(Image.open(f'/tmp/t8h{i+1}.png').convert('RGB').resize((900,506)),(i%2*910,770+i//2*510))
o.save('/tmp/z.png')
