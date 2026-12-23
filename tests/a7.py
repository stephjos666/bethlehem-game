from playwright.sync_api import sync_playwright
import subprocess,time,json,urllib.request as U
srv=subprocess.Popen(['node','/home/claude/game/mock.js']);time.sleep(.6)
A='http://localhost:8123/api'
def post(o):return json.loads(U.urlopen(U.Request(A,json.dumps(dict(pin='2512',**o)).encode())).read())
data=lambda:{k:[(x[1],x[2],x[4]) for x in v[1:]] for k,v in json.loads(U.urlopen('http://localhost:8123/data?all').read()).items()}
N=['ก','ข','ค','ง']
try:
 with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True).new_page();g.on('pageerror',lambda e:print('GERR',e))
  # แบบจับเวลา: หมดเวลาระหว่างบิน ต้องบินต่อได้และส่งคะแนนให้
  r=post(dict(a='start',mins=.2,game='both',mode='team',names=N));print({k:(v['n'],v['end'] is not None) for k,v in r['boards'].items()});time.sleep(5.2)
  g.goto('http://localhost:8123/?s='+A);g.wait_for_timeout(1200);g.click('#play');g.fill('#who','มิน');g.click('#go');g.wait_for_timeout(300);print('timer',g.inner_text('#time'))
  g.evaluate("__bt.S.bonus=700;__bt.S.a.on=true;setInterval(()=>{__bt.S.a.inv=9;if(__bt.S.a.y>400&&!__bt.S.dead)__bt.aTap()},60)")
  g.wait_for_timeout(12500);print('after time up',g.evaluate('[__bt.mode,__bt.S.counting,__bt.S.cut]'),g.inner_text('#time'));g.screenshot(path='/tmp/a7.png');g.wait_for_timeout(8000);print('board',[(e['name'],e['score']) for e in post(dict(a='check',g='angel'))['entries']],data(),g.inner_text('#send'))
  # ทีมกับเดี่ยวคนละเกมพร้อมกัน
  post(dict(a='start',game='camel',mode='solo',names=N,mins=0));post(dict(a='start',game='angel',mode='team',names=N,mins=0));g.reload();g.wait_for_timeout(1300)
  for q in ['camel','angel']:g.click(f'#gsel [data-g={q}]');g.wait_for_timeout(200);print(q,g.evaluate('RULE.mode'))
  # เปิดจากหน้าหลักซ้ำ
  post(dict(a='stop'));r=post(dict(a='start',keep=1,game='both',mode='team',names=N,mins=0));print('keep',{k:(v['n'],v['k'],v['mode'],v['end']) for k,v in r['boards'].items()})
finally:srv.kill()
