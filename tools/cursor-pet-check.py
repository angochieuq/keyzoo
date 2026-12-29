"""Drives app/ui/cursor and the pointer-pet part of settings.html in Chrome with a fake Tauri bridge.
python tools/cursor-pet-check.py 0/2   and   1/2   (half of the animals each; may run side by side; add 3d for the solid ones)
python tools/cursor-pet-check.py page  [folder for screenshots]  (settings, the guide, borders between screens, recovery after a lost graphics context, sleep and shaking)
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

UI = pathlib.Path(__file__).resolve().parents[1] / 'app' / 'ui'
BRIDGE = """window.T={};window.__TAURI__={webviewWindow:{getCurrentWebviewWindow:()=>({listen:(n,f)=>{T[n]=f}})}};
window.KZ_CURSOR={animal:'hoi',sound:true};window.send=(n,v)=>T[n]({payload:v});window.wait=ms=>new Promise(r=>setTimeout(r,ms));
const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){const x=G.call(this,k,...a);if(k==='webgl2')window.GL=x;return x};"""
SPY = "window.seen=new Set();const u=Pet.prototype.update;Pet.prototype.update=function(n,...a){seen.add(n);return u.call(this,n,...a)};0"
INK = "()=>{const d=ctx.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>200;return n}"
job = sys.argv[1]

with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    errors = []

    def opened(url, script):
        g = b.new_page(viewport={'width': 900, 'height': 620})
        g.on('pageerror', lambda e: errors.append(str(e)))
        g.on('requestfailed', lambda r: errors.append(r.url))
        g.add_init_script(script)
        g.goto((UI / url).as_uri())
        g.wait_for_timeout(500)
        return g

    g = opened('cursor/index.html', BRIDGE)
    if job != 'page':
        n, of = map(int, job.split('/'))
        solid = len(sys.argv) > 2
        if solid:
            g.evaluate("sound=false;send('pet-look',{animal:'hoi',sound:false,solid:true})")
            g.wait_for_function("window.KZ3D&&typeof frame!=='undefined'")
            g.wait_for_timeout(500)
        g.evaluate(SPY)
        cast = g.evaluate("Object.keys(CAST).flatMap(a=>CAST[a].map((_,v)=>[a,v]))")
        assert len(cast) == 28, len(cast)
        for a, v in cast[n::of]:
            r = g.evaluate("""async([a,v,solid])=>{send('pet-look',{animal:a,sound:false,solid});const worn=species===CAST[a][v];await wait(1050);seen.clear();
              for(let i=0;i<14;i++){send('pet-at',[200+i*22,360]);await wait(12);}
              send('pet-input','L');await wait(90);send('pet-input','LU');await wait(380);send('pet-input','W+');await wait(120);
              return {worn,tap:seen.has('tap'),roll:seen.has('roll'),moves:seen.has('run')||seen.has('walk'),finite:isFinite(at.x+at.y+yaw)&&Object.values(pet.j).flat().every(isFinite)}}""", [a, v, solid])
            assert all(r.values()), (a, v, r)
            assert g.evaluate(INK) > 1500, (a, v, 'nothing drawn')
        print(len(cast[n::of]), 'looks drawn and moving')
    else:
        # settings: three modes, two drawing styles, and the guide that opens once after an update
        def settings(seen):
            s = opened('settings.html', """window.sent=[];window.__TAURI__={core:{invoke:async(c,a)=>{if(c==='get_settings')return {animal:'mui',pets:{},furs:{},call:'bạn',name:'',size:'m',kb_layout:'65',
              sound_kind:'off',voice:'off',remind:{water:0,stand:0,eyes:0,custom:0,text:'',work_end:'',more:[]},tour_v3:true,tour_pointer:SEEN,asked:true,cursor_pet:false,cursor_replace:false,cursor_solid:false,cursor_scale:100,cursor_animal:'',cursor_sound:true};
              if(c==='set_option')sent.push([a.key,a.value]);return false}},event:{listen(){},emitTo(){}},app:{getVersion:async()=>'0'}};""".replace('SEEN', seen))
            s.wait_for_selector('.pk [data-a]', state='attached')
            return s
        shots = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '.')
        s = settings('true')
        assert s.locator('#pointerTour').count() == 0, 'the guide opens only once'
        s.evaluate("document.querySelector('[data-panel=mouse]').click()")
        on = "g=>document.querySelector(`#${g} [aria-pressed=true]`).dataset.v"
        assert (s.evaluate(on, 'cursor_mode'), s.evaluate(on, 'cursor_solid')) == ('off', '0')
        for k, v in [('cursor_mode', 'follow'), ('cursor_mode', 'replace'), ('cursor_solid', '1'), ('cursor_mode', 'off')]:
            s.click(f'#{k} [data-v="{v}"]')
            assert s.evaluate(on, k) == v and s.evaluate('sent').pop() == [k, v], (k, v)
        # its own animal and sound; the keyboard's animal stays, and the other way round
        assert s.evaluate(on, 'cursor_animal') == 'mui' and s.evaluate("sent.every(o=>o[0].startsWith('cursor_'))")
        for k, v in [('cursor_animal', 'capy'), ('cursor_sound', '0')]:
            s.click(f'#{k} [data-v="{v}"]')
            assert s.evaluate(on, k) == v and s.evaluate('sent').pop() == [k, v], (k, v)
        s.evaluate("document.querySelector('.pk [data-a=ngo]').click()")
        assert s.evaluate("[document.querySelector('.pk [data-a][aria-pressed=true]').dataset.a,...sent.pop()]") == ['ngo', 'animal', 'ngo'] and s.evaluate(on, 'cursor_animal') == 'capy'
        s.evaluate("scroll.scrollTop=9999")
        s.wait_for_timeout(300)
        assert s.evaluate("[...document.querySelectorAll('#cursor_animal img')].every(i=>i.naturalWidth)")
        s.screenshot(path=str(shots / 'mousezoo-pick.png'))
        ids = s.evaluate("[...document.querySelectorAll('#cursor_animal button')].map(b=>b.dataset.v)")
        assert len(ids) == 28 and g.evaluate("ids=>ids.filter(i=>!CAST[i==='thin'?'rong':i])", ids) == []
        s.click('#cursor_mode [data-v="replace"]')
        s.evaluate("scroll.scrollTop=0")
        s.fill('#cursor_scale', '150')
        assert s.evaluate('sent').pop() == ['cursor_scale', '150'] and s.inner_text('#scaleValue') == '150%'
        s.screenshot(path=str(shots / 'cursor-settings.png'))
        s.click('#tourV3')
        for _ in range(4):
            s.click('[data-tour=next]')
        s.click('[data-tour=try]')
        s.wait_for_selector('#pointerTour .coach')
        assert s.locator('#welcomeV3').count() == 0 and s.evaluate("document.activeElement.dataset.coach") == 'next'
        s.close()
        s = settings('false')
        assert ['tour_pointer', '1'] in s.evaluate('sent')
        for w, h in [(880, 640), (680, 480)]:
            s.set_viewport_size({'width': w, 'height': h})
            for i in range(6):
                s.wait_for_timeout(300)
                s.screenshot(path=str(shots / f'tour-{w}-{i + 1}.png'))
                r = s.evaluate("""()=>{const a=document.querySelector('.ring').getBoundingClientRect(),b=document.querySelector('.coach').getBoundingClientRect();
                  return {ring:a.width>12,inside:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,clear:b.top>=a.bottom||b.bottom<=a.top}}""")
                assert all(r.values()), (w, i, r)
                if i == 1:  # the ringed buttons work while the guide is open
                    s.click('#cursor_mode [data-v="follow"]')
                    assert s.evaluate('sent').pop() == ['cursor_mode', 'follow']
                if i < 5:
                    s.click('[data-coach=next]')
            if w == 880:
                for _ in range(5):
                    s.click('[data-coach=back]')
        s.click('[data-coach=next]')
        assert s.locator('#pointerTour').count() == 0
        s.close()

        # an animal the page cannot draw, and KeyZoo's name for the dragon
        assert g.evaluate("(send('pet-look',{animal:'aq',sound:false}),species===CAST.panda[0]&&!sound)")
        assert g.evaluate("(send('pet-look',{animal:'thin',sound:false}),species===CAST.rong[0])")

        # twice the size: nothing is cut off at the edge of the canvas
        r = g.evaluate("""async()=>{const cut=[];for(const a of Object.keys(CAST)){send('pet-look',{animal:a,sound:false,scale:2});
          for(let i=0;i<14;i++){send('pet-at',[300+i*22,300]);await wait(12);}
          const d=ctx.getImageData(0,0,c.width,c.height).data,W=c.width;let n=0;for(let i=0;i<W;i++)for(const q of [i,(W-1)*W+i,i*W,i*W+W-1])n+=d[q*4+3]>0;if(n)cut.push([a,n]);}
          send('pet-look',{animal:'mui',sound:false});return cut}""")
        assert not r, r

        # sounds: every button press and release ticks at once, a new pet calls once, shaking calls once in a while; muted means no call, thud or breath at all
        r = g.evaluate("""async()=>{let n=0;const P=Audio.prototype.play,O=AudioContext.prototype.createOscillator,B=AudioContext.prototype.createBufferSource;
          HTMLMediaElement.prototype.play=function(){n++;return Promise.resolve()};
          AudioContext.prototype.createOscillator=function(){n++;return O.call(this)};AudioContext.prototype.createBufferSource=function(){n++;return B.call(this)};
          const count=f=>{n=0;f();return n},all=()=>{begin('roll');begin('pet');begin('dizzy');breath(1);input('M')};
          send('pet-at',[300,300]);send('pet-look',{animal:'mui',sound:true});await wait(300);
          quiet=0;const click=count(()=>{input('L');input('LU')}),fresh=count(()=>send('pet-look',{animal:'panda',sound:true})),called=act?.name,on=count(all);
          send('pet-look',{animal:'panda',sound:false});const muted=count(all);await wait(400);
          HTMLMediaElement.prototype.play=P;AudioContext.prototype.createOscillator=O;AudioContext.prototype.createBufferSource=B;act=null;return [click,fresh,called,on,muted,n]}""")
        assert r == [2, 1, 'call', 4, 0, 0], r

        # another screen has the pointer: just past the border the pet still shows, silent; far away it is gone, then back
        r = g.evaluate("""async()=>{const ink=()=>{const w=innerWidth,b=c.getBoundingClientRect(),d=ctx.getImageData(0,0,c.width,c.height).data;let n=0;
            for(let i=3;i<d.length;i+=4)if(d[i]>200&&b.left+(i>>2)%c.width/dpr>=0)n++;return n};
          send('pet-look',{animal:'mui',sound:true});send('pet-at',[-8,300]);await wait(200);const border=ink()>200&&!here();
          const o=voice;begin('call');const quiet=voice===o;await wait(200);
          send('pet-at',null);await wait(100);const gone=c.style.visibility==='hidden';send('pet-input','L');const still=!act;
          send('pet-at',[300,300]);await wait(200);const back=c.style.visibility==='visible';send('pet-look',{animal:'mui',sound:false});return {border,quiet,gone,still,back}}""")
        assert all(r.values()), r

        # 2D to 3D: the page reloads once, wearing the same animal
        g.evaluate("window.first=true;send('pet-look',{animal:'mui',sound:false,solid:true})")
        g.wait_for_function("!window.first&&window.KZ3D&&typeof species!=='undefined'")
        g.evaluate("send('pet-at',[400,300])")

        # context lost: flat drawing goes on; context back: the page reloads wearing the same version
        g.evaluate("send('pet-look',{animal:'mui',sound:false,solid:true});send('pet-at',[400,300])")
        g.wait_for_timeout(900)
        assert g.evaluate(INK) > 1500
        g.evaluate("window.first=true;window.gone=GL.getExtension('WEBGL_lose_context');gone.loseContext()")
        g.wait_for_timeout(400)
        assert g.evaluate(INK) > 1500, 'the pet vanished with the context'
        g.evaluate("gone.restoreContext()")
        g.wait_for_function("!window.first&&typeof species!=='undefined'")
        assert g.evaluate("species===CAST.mui[0]&&!sound&&!sessionStorage.length")
        g.evaluate("send('pet-at',[400,300])")
        g.wait_for_timeout(500)
        assert g.evaluate(INK) > 1500, 'nothing drawn after the reload'

        g.evaluate(SPY)
        r = g.evaluate("""async()=>{send('pet-input','L');for(let i=0;i<12;i++){send('pet-at',[500-i*9,360]);await wait(25);}const drag=state;send('pet-input','LU');await wait(900);
          const shake=async(w,ms)=>{seen.clear();for(let i=0;i<12;i++){send('pet-at',[400+(i%2?w:-w),360]);await wait(ms);}await wait(3700);return [...seen].filter(s=>s==='pet'||s==='dizzy')};
          const usual=await shake(12,70),soft=await shake(45,70),hard=await shake(110,60);await wait(7600);const slept=state;send('pet-at',[505,365]);await wait(150);return {drag,usual,soft,hard,slept,woke:act?.name}}""")
        assert r['drag'] == 'stretch' and not r['usual'] and 'pet' in r['soft'] and 'dizzy' in r['hard'] and r['slept'] == 'sleep' and r['woke'] == 'wake', r
        print('settings, context loss and slow states', r)
    assert not errors, errors[:3]
    b.close()
