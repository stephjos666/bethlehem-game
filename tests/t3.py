from playwright.sync_api import sync_playwright
B="()=>{const d=document.createElement('div');d.id='bdg';d.style.cssText='position:fixed;right:18px;bottom:18px;width:174px;height:38px;background:#0d2b2b;border-radius:19px;z-index:99';document.body.append(d)}"
O='''()=>{const r=bdg.getBoundingClientRect(),h=[];for(const e of document.querySelectorAll('button,input')){const q=e.getBoundingClientRect();if(q.width&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top&&!(e.closest('.card')||e.closest('#hud')))h.push(e.id||e.textContent)}return h}'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for i,(w,h) in enumerate([(360,600),(390,760),(780,360),(320,568),(568,320),(667,375),(551,547),(393,852),(412,915),(1366,768),(820,1100),(1180,820)]):
        m=b.new_page(viewport={'width':w,'height':h});m.on('pageerror',lambda e:print('ERR',e));m.goto('file:///home/claude/game/dist/bethlehem-game/index.html');m.wait_for_timeout(500);m.evaluate(B)
        a=m.evaluate(O);m.click('#play');m.wait_for_timeout(200);a+=m.evaluate(O);ov=m.evaluate("()=>{const s=document.querySelector('#setup');return s.scrollHeight-s.clientHeight}");a+=[ov] if ov>1 else [];m.screenshot(path=f'/tmp/v{i}a.png')
        bad=m.evaluate('''()=>{menu.hidden=true;quiz.hidden=false;const r=bdg.getBoundingClientRect();let bad=[];for(const q of QUESTIONS)for(const s of [0,1]){qq.textContent=q.q;qo.children[0].textContent=q.a;qo.children[1].textContent=q.b;qr.hidden=!s;qt.hidden=!!s;qw.textContent='ตอบผิด เสีย 1 หัวใจ';qr.querySelector('span').textContent=q.why;qr.querySelector('small').textContent=q.ref;const t=(s?qr.querySelector('button'):qo.children[1]).getBoundingClientRect();if(t.bottom>r.top||t.bottom>innerHeight)bad.push([q.id,s]);if(qw.getBoundingClientRect().top<0)bad.push([q.id,s,'top'])}return bad}''')
        m.screenshot(path=f'/tmp/v{i}b.png');print((w,h),a,bad)
