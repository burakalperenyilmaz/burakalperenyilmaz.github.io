"""Writes the home page in every language, the /en/ redirect and sitemap.xml: python3 tools/pages/build.py"""
import json,os,html
from copy_main import C
import widgets
R=os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))+"/"   # the repository
AP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>'
URL='https://apps.apple.com/app/id6758890250'
LANGS=['en','pt','es','fr','de','tr','ja','zh']; S='https://swayfocus.com/'
TAG={k:C[k]['lang'] for k in LANGS}; OG=dict(en='en_US',pt='pt_BR',es='es_ES',fr='fr_FR',de='de_DE',tr='tr_TR',ja='ja_JP',zh='zh_CN')
UNIT=dict(de=(' Std.',' Min.'),tr=(' sa',' dk'),ja=('時間','分'),zh=(' 小时',' 分钟'))
where=lambda k:'' if k=='en' else k+'/'
ALT=''.join(f'\n  <link rel="alternate" hreflang="{TAG[l]}" href="{S}{where(l)}">' for l in LANGS)+f'\n  <link rel="alternate" hreflang="x-default" href="{S}">'
# the English page at the root sends first-time visitors to their own language
GO='''\n  <script>(function(w){var L="pt es fr de tr ja zh".split(" "),s=null;try{s=localStorage.getItem("sway-lang")}catch(e){}if(document.referrer.indexOf(location.origin)===0)return;var l=s||(navigator.languages||[navigator.language||"en"]).map(function(x){return x.slice(0,2).toLowerCase()}).filter(function(x){return x==="en"||L.indexOf(x)>=0})[0];if(L.indexOf(l)>=0)location.replace(l+"/"+location.search+location.hash)})()</script>'''
def page(k):
    c=C[k]; b='' if k=='en' else '../'; a=b+'assets/'; p=c['ph']; sc=k; can=S+where(k); uh,um=UNIT.get(k,(' h',' min'))
    c={**c,'home':'./'}; href=lambda l:(b+where(l)) or './'
    store=lambda cls='':f'<a class="store {cls}" href="{URL}" rel="noopener">{AP}<span><small>{c["store1"]}</small>{c["store"]}</span></a>'
    ld=json.dumps({"@context":"https://schema.org","@type":"MobileApplication","name":"Sway: Screen Time & AI Focus","operatingSystem":"iOS","applicationCategory":"ProductivityApplication","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"downloadUrl":URL,"description":c['desc'],"inLanguage":c['lang']},ensure_ascii=False)
    lights=c['lights'].split(',')
    cur=lambda x:' aria-current="true"' if x==k else ''
    links=''.join(f'<a href="{href(l)}" data-lang="{l}" hreflang="{TAG[l]}" lang="{TAG[l]}"{cur(l)}>{C[l]["own"]}</a>' for l in LANGS)
    glyph={'chat':'<path d="M5 6.5A2.5 2.5 0 0 1 7.500 4h9A2.500 2.500 0 0 1 19 6.500v6a2.500 2.500 0 0 1-2.500 2.500H11l-4 4v-4a2 2 0 0 1-2-2z"/>','play':'<path d="M8 5.500v13l11-6.500z"/>','heart':'<path d="M12 19.500S4.500 15 4.500 9.500a4 4 0 0 1 7.500-2 4 4 0 0 1 7.500 2C19.500 15 12 19.500 12 19.500z"/>','bolt':'<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.500z"/>'}
    app=lambda n,col:f'<i class="app" style="--c:{col}"><svg viewBox="0 0 24 24">{glyph[n]}</svg></i>'
    apps=app('heart','#e0285a')+app('play','#e23a24')+app('chat','#1fa968')
    comp=f'<img src="{a}core.webp" width="640" height="640" alt="">'
    ap=f'{a}app/{sc}-'
    shot=lambda n,x='':f'<img class="shot" src="{ap}{n}.webp" srcset="{ap}{n}.webp 800w, {ap}{n}-2x.webp 1200w" sizes="min(33svh,460px)" width="800" height="1738" alt="" loading="lazy" decoding="async"{x}>'
    screens=[
     f'<div class="scr s-wake">{shot("wake")}<div class="note"><img src="{a}app-icon.png" width="96" height="96" alt=""><div><b>Sway</b><small>{p["now"]}</small><p>{p["wakeb"]}</p></div></div></div>',
     f'<div class="scr s-focus"><div class="tide"><img src="{a}app/water.webp" width="1200" height="2463" alt="" loading="lazy" decoding="async"></div><div class="orb"><img src="{a}app/core.webp" width="360" height="360" alt="" loading="lazy" decoding="async"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92"/><circle class="arc" cx="100" cy="100" r="92" pathLength="100"/></svg></div><div class="t" data-timer>50:00</div><p>{p["focus"]}</p><span class="grip">{p["ctl"]}</span></div>',
     f'<div class="scr">{shot("open")}</div>',
     f'<div class="scr">{shot("shield")}</div>',
     f'<div class="scr s-sleep">{"".join(shot(f"sleep{i}") for i in range(4))}</div>',
     f'<div class="scr">{shot("evening")}</div>']
    status='<svg class="stat" viewBox="0 0 80 14" fill="#fff"><rect y="8.4" width="3.2" height="4.1" rx="1"/><rect x="5" y="6" width="3.2" height="6.5" rx="1"/><rect x="10" y="3.2" width="3.2" height="9.3" rx="1"/><rect x="15" y=".4" width="3.2" height="12.1" rx="1"/><path d="M33.5 12.6l-2.1-2.2a3.400 3.400 0 0 1 4.200 0zM27 5.700 25.700 4.300a11.500 11.500 0 0 1 15.600 0L40 5.700a9.600 9.600 0 0 0-13 0zM29.900 8.700 28.600 7.300a7.300 7.300 0 0 1 9.800 0l-1.300 1.400a5.400 5.400 0 0 0-7.200 0z"/><rect x="48.500" y=".5" width="24" height="12" rx="3.800" fill="none" stroke="#fff" stroke-opacity=".4"/><path d="M74 4.300v4.400c.900-.4 1.400-1.200 1.400-2.200S74.900 4.700 74 4.300z" opacity=".45"/><rect x="50" y="2" width="21" height="9" rx="2.500"/></svg>'
    dayimgs=''.join(f'<picture class="sky" data-i="{i}"><source media="(max-aspect-ratio: 4/5)" srcset="{a}day/port_{n}-1080.webp 1080w, {a}day/port_{n}.webp 2160w" sizes="max(100vw,57svh)"><img src="{a}day/land_{n}-1920.webp" srcset="{a}day/land_{n}-1920.webp 1920w, {a}day/land_{n}.webp 3840w" sizes="max(100vw,178svh)" alt="" decoding="async" loading="lazy"></picture>' for i,n in enumerate(['dawn','morning','noon','dusk','night']))
    cfg=json.dumps({'base':a,'lang':k,'hints':{l:C[l]['hint'] for l in LANGS if l!=k},'unit':[uh,um],'knots':c['knots'],'g':{x:c[x] for x in('gof','gheld','gclosed','guess')},'sea':{x:c[x] for x in('togo','lit','you','add','relight')},'lights':lights,'play':c['play'],'stop':c['stop'],'yearm':c['yearm'],'wid':widgets.config(k)},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{c['lang']}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{c['title']}</title>
  <meta name="description" content="{c['desc']}">
  <meta name="theme-color" content="#03110f">
  <meta name="robots" content="index, follow">
  <meta name="apple-itunes-app" content="app-id=6758890250">
  <link rel="icon" type="image/png" href="{a}favicon.png">
  <link rel="apple-touch-icon" href="{a}app-icon.png">
  <link rel="canonical" href="{can}">{ALT}
  <link rel="preload" href="{a}fonts/InterDisplay-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{a}sea/poster-land-1920.webp" imagesrcset="{a}sea/poster-land-1920.webp 1920w, {a}sea/poster-land.webp 3840w" imagesizes="max(100vw,178svh)" as="image" media="(min-aspect-ratio: 4/5)" fetchpriority="high">
  <link rel="preload" href="{a}sea/poster-port-1080.webp" imagesrcset="{a}sea/poster-port-1080.webp 1080w, {a}sea/poster-port.webp 2160w" imagesizes="max(100vw,57svh)" as="image" media="(max-aspect-ratio: 4/5)" fetchpriority="high">
  <link rel="stylesheet" href="{b}home.css?v=7">
  <meta property="og:title" content="{c['title']}">
  <meta property="og:description" content="{c['ogdesc']}">
  <meta property="og:image" content="https://swayfocus.com/assets/og-image-2.jpg">
  <meta property="og:url" content="{can}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="{OG[k]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{c['title']}">
  <meta name="twitter:description" content="{c['ogdesc']}">
  <meta name="twitter:image" content="https://swayfocus.com/assets/og-image-2.jpg">
  <script type="application/ld+json">{ld}</script>
  <script>(function(d){{d.classList.add("js");if(matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("still")}})(document.documentElement)</script>{GO if k=='en' else ''}
</head>
<body>
  <a class="skip" href="#main">{c['skip']}</a>

  <header class="nav" id="nav">
    <a class="logo" href="{c['home']}" aria-label="Sway"><img src="{a}app-icon.png" alt="" width="36" height="36"><span>Sway</span></a>
    <nav aria-label="{c['navl']}">
      <a href="#dia">{c['n1']}</a><a href="#gemeo">{c['n2']}</a><a href="#mar">{c['n3']}</a><a href="#noite">{c['n4']}</a><a href="#preco">{c['n5']}</a>
    </nav>
    <div class="nav-end">
      <details class="langs" id="langs"><summary aria-label="{c['langl']}: {c['own']}"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.6 6 3.6 9s-.6 6-3.600 9c-3-3-3.600-6-3.600-9S9 6 12 3z"/></g></svg>{k.upper()}</summary><div>{links}</div></details>
      <a class="get" href="{URL}" rel="noopener">{c['get']}</a>
    </div>
  </header>
  <div class="hint" id="langHint" hidden><a href="./"></a><button type="button" id="langHintClose" aria-label="{c['close']}">×</button></div>

  <main id="main">
    <div class="world">
    <div class="bed" aria-hidden="true"><div class="water" id="water">
      <picture class="poster"><source media="(max-aspect-ratio: 4/5)" srcset="{a}sea/poster-port-1080.webp 1080w, {a}sea/poster-port.webp 2160w" sizes="max(100vw,57svh)"><img src="{a}sea/poster-land-1920.webp" srcset="{a}sea/poster-land-1920.webp 1920w, {a}sea/poster-land.webp 3840w" sizes="max(100vw,178svh)" alt="" width="2560" height="1440" fetchpriority="high"></picture>
      <canvas id="seaCanvas"></canvas>
    </div></div>
    <section class="film" id="film">
      <div class="stage">
        <div class="cap cap0" data-cap="-1,.13">
          <h1>{c['h1']}</h1>
          <p class="lead">{c['lead']}</p>
          <div class="cta">{store()}<p class="fine">{c['free']}</p></div>
        </div>
        <div class="cap cap1" data-cap=".19,.41"><h2>{c['c1']}</h2><p>{c['c1p']}</p></div>
        <div class="cap cap2" data-cap=".49,.68"><h2>{c['c2']}</h2><p>{c['c2p']}</p></div>
        <div class="cap cap3" data-cap=".80,2"><h2>{c['c3']}</h2><p>{c['c3p']}</p></div>
        <p class="cue" aria-hidden="true"><i></i>{c['cue']}</p>
      </div>
    </section>

    <section class="day" id="dia" aria-labelledby="dayh">
      <div class="stage">
        <div class="skies" aria-hidden="true">{dayimgs}</div>
        <div class="day-in">
          <div class="day-copy">
            <h2 id="dayh">{c['dayh']}</h2>
            <div class="clock" aria-hidden="true" data-clock>07:00</div>
            <ol class="stops">{''.join(f'<li data-i="{i}"><time>{t}</time><h3>{h}</h3><p>{x}</p></li>' for i,(t,h,x) in enumerate(c['days']))}</ol>
          </div>
          <div class="device" aria-hidden="true"><div class="glass">{''.join(screens)}<span class="ptime" data-ptime>7:00</span><div class="island"></div>{status}<i class="bar"></i></div><img class="frame" src="{a}app/frame.webp" width="1536" height="3176" alt=""></div>
          <div class="scrub"><label for="hour">{c['dayl']}</label><input id="hour" type="range" min="0" max="1000" value="0" step="1" aria-valuetext="07:00"><span>{c['dayhelp']}</span></div>
        </div>
      </div>
    </section>
    </div>

    <section class="show" id="app" aria-labelledby="showh">
      <h2 id="showh">{c['showh']}</h2>
      <div class="fan" id="fan" tabindex="0" role="group" aria-labelledby="showh">{''.join(f'<figure class="p{i}" style="--d:{i-2}"><img src="{ap}ph-{n}.webp" width="1216" height="2400" loading="lazy" decoding="async" alt="{c["show"][n][2]}"><figcaption><h3>{c["show"][n][0]}</h3><p>{c["show"][n][1]}</p></figcaption></figure>' for i,n in enumerate(['stats','routines','home','twin','profile']))}</div>
    </section>

    <section class="modes" aria-labelledby="modesh">
      <h2 id="modesh">{c['modesh']}</h2>
      <div class="mode-row">{''.join(f'<article style="--n:{i+1}"><div class="lock" aria-hidden="true"><i></i><i></i><i></i></div><h3>{h}</h3><p>{x}</p></article>' for i,(h,x) in enumerate(c['modes']))}</div>
    </section>

    <section class="twin" id="gemeo" aria-labelledby="twinh">
      <div class="twin-view"><img class="glass-ball" src="{a}twin-glass.svg" width="1000" height="1000" alt="" loading="lazy"><canvas id="twin" aria-hidden="true"></canvas><p class="help">{c['twinhelp']}</p></div>
      <div class="twin-copy">
        <h2 id="twinh">{c['twinh']}</h2>
        <p>{c['twinp']}</p>
        <div class="knots" role="group">{''.join(f'<button type="button" class="knot k{i}" data-k="{i}" aria-pressed="{"true" if i==1 else "false"}"><i></i>{t}</button>' for i,(t,x) in enumerate(c['knots']))}<p id="knotText" aria-live="polite">{c['knots'][1][1]}</p></div>
        <form class="name" onsubmit="return false"><label for="nm">{c['twinname']}</label><input id="nm" type="text" maxlength="24" placeholder="{c['twinph']}" autocomplete="off" spellcheck="false"><small>{c['twinnote']}</small></form>
      </div>
    </section>

    <section class="guess" aria-labelledby="guessh">
      <div class="guess-copy"><h2 id="guessh">{c['guessh']}</h2><p>{c['guessp']}</p></div>
      <div class="gcard" id="gcard"><div class="gtop"><span>{c['gtag']}</span><em>{c['gdemo']}</em></div>
        <p class="gq">{c['guess']}</p>
        <div class="gbar" aria-hidden="true"><i></i><i></i><i></i></div>
        <p class="gstate" aria-live="polite">{c['gof'].format(n=1)}</p>
        <div class="gact"><button type="button" data-g="1">{c['gyes']}</button><button type="button" data-g="0">{c['gno']}</button><button type="button" data-g="r" hidden>{c['gagain']}</button></div>
      </div>
    </section>

    <section class="dust" id="po" aria-labelledby="dusth" hidden>
      <canvas id="dust" aria-hidden="true"></canvas>
      <div class="dust-top"><h2 id="dusth">{c['dusth']}</h2><p class="dhelp">{c['dusthelp']}</p></div>
      <div class="dust-end"><div class="dtext" aria-live="polite">{''.join(f'<div{" class=on" if i==0 else ""}><h3>{h}</h3><p>{x}</p></div>' for i,(h,x) in enumerate(c['dust']))}</div>
        <button type="button" class="turn" id="turn"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46" pathLength="100"/></svg><i aria-hidden="true"></i><span>{c['turn']}</span></button></div>
    </section>

    <section class="letter" aria-labelledby="letterh">
      <div class="letter-copy"><h2 id="letterh">{c['letterh']}</h2><p>{c['letterp']}</p>
        <ol class="exp">{''.join(f'<li><h3>{h}</h3><p>{x}</p></li>' for h,x in c['exp'])}</ol></div>
      <div class="letter-view" id="phones"><img class="ph a" src="{ap}ph-reading.webp" width="1216" height="2400" loading="lazy" decoding="async" alt="{c['altread']}"><img class="ph b" src="{ap}ph-letter.webp" width="1216" height="2400" loading="lazy" decoding="async" alt="{c['altletter']}"></div>
    </section>

    <section class="duo" id="mar" aria-labelledby="duoh">
      <div class="duo-top"><h2 id="duoh">{c['duoh']}</h2><p>{c['duop']}</p></div>
      <div class="duo-row">{''.join(f'<article class="d{i}"><div class="who" aria-hidden="true">{"".join(f"""<img src="{a}lights/light_{l}.webp" width="640" height="640" alt="" loading="lazy">""" for l in ls)}</div><h3>{h}</h3><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></article><img class="dph p{i}" src="{ap}ph-{n}.webp" width="1216" height="2400" loading="lazy" decoding="async" alt="{c[al]}">' for i,((h,xs),ls,n,al) in enumerate(zip(c['duo'],[(4,1),(7,11,6)],['who','runsea'],['altwho','altsea'])))}</div>
      <p class="sea-note">{c['seanote']}</p>
    </section>

    <section class="sea" aria-labelledby="seah">
      <div class="sea-scene" id="sea">
        <picture class="off"><source media="(max-aspect-ratio: 4/5)" srcset="{a}day/port_off-1080.webp 1080w, {a}day/port_off.webp 2160w" sizes="max(100vw,57svh)"><img src="{a}day/land_off-1920.webp" srcset="{a}day/land_off-1920.webp 1920w, {a}day/land_off.webp 3840w" sizes="max(100vw,178svh)" alt="" loading="lazy" decoding="async"></picture>
        <picture class="onn"><source media="(max-aspect-ratio: 4/5)" srcset="{a}day/port_on-1080.webp 1080w, {a}day/port_on.webp 2160w" sizes="max(100vw,57svh)"><img src="{a}day/land_on-1920.webp" srcset="{a}day/land_on-1920.webp 1920w, {a}day/land_on.webp 3840w" sizes="max(100vw,178svh)" alt="" loading="lazy" decoding="async"></picture>
        <div class="floaters" id="floaters" aria-hidden="true">{''.join(f'<div class="fl f{i}"><img src="{a}lights/light_{l}.webp" width="640" height="640" alt=""><img class="refl" src="{a}lights/light_{l}.webp" width="640" height="640" alt=""><span>{n}</span></div>' for i,(l,n) in enumerate([(1,c['names'][0]),(3,c['names'][1]),(9,c['names'][2]),(2,c['you'])]))}</div>
        <div class="sea-copy"><h2 id="seah">{c['seah']}</h2><p>{c['seap']}</p></div>
        <div class="dock">
          <div class="picker" role="radiogroup" aria-label="{c['pick']}">{''.join(f'<button type="button" role="radio" aria-checked="{"true" if i==2 else "false"}" tabindex="{0 if i==2 else -1}" data-l="{i}" aria-label="{n}" title="{n}"><img src="{a}lights/light_{i}.webp" width="640" height="640" alt="" loading="lazy"></button>' for i,n in enumerate(lights))}</div>
          <div class="goal"><div class="gline"><span>{c['goal']}</span><b id="goalNum">14{uh} 10 / 15{uh}</b></div><div class="meter"><i id="goalBar"></i></div><button type="button" id="addMin">{c['add']}</button><p id="goalState" aria-live="polite">{c['togo'].format(t='50'+um)}</p></div>
        </div>
      </div>
    </section>

    {widgets.section(k,a,status)}<section class="night" id="noite" aria-labelledby="nighth">
      <canvas id="nightFx" aria-hidden="true"></canvas>
      <img class="bigmoon" src="{a}moon.webp" width="2048" height="2048" alt="" loading="lazy">
      <div class="night-in"><h2 id="nighth">{c['nighth']}</h2><p>{c['nightp']}</p>
        <div class="mixer">{''.join(f'<label class="ch"><input type="range" min="0" max="100" value="{v}" data-s="{i}" aria-label="{n}"><span>{n}</span></label>' for i,(n,v) in enumerate(zip(c['sounds'],[60,35,45,0])))}</div>
        <button type="button" class="play" id="play" aria-pressed="false"><i></i><span>{c['play']}</span></button>
        <p class="small">{c['nightnote']}</p></div>
    </section>

    <section class="year" aria-labelledby="yearh">
      <div class="year-copy"><h2 id="yearh">{c['yearh']}</h2><p>{c['yearp']}</p></div>
      <div class="year-view"><canvas id="ring" aria-hidden="true"></canvas><small>{c['yearnote']}</small></div>
    </section>

    <section class="priv" id="privacidade" aria-labelledby="privh"><h2 id="privh">{c['privh']}</h2>
      <div class="priv-row">{''.join(f'<article><h3>{h}</h3><p>{x}</p></article>' for h,x in c['priv'])}</div></section>

    <section class="price" id="preco" aria-labelledby="priceh">
      <div class="price-a"><h2 id="priceh">{c['priceh']}</h2><div class="week" aria-hidden="true">{"<i></i>"*7}</div><p>{c['pricep']}</p>{store()}</div>
      <div class="price-b"><img src="{a}gift.webp" width="2160" height="2160" alt="{c['altgift']}" loading="lazy" decoding="async"><div><h3>{c['gifth']}</h3><p>{c['giftp']}</p></div></div>
    </section>

    <section class="faq" id="faq" aria-labelledby="faqh"><h2 id="faqh">{c['faqh']}</h2><div>{''.join(f'<details><summary>{q}</summary><p>{x}</p></details>' for q,x in c['faq'])}</div></section>

    <section class="end" id="download" aria-labelledby="endh">
      <picture aria-hidden="true"><source media="(max-aspect-ratio: 4/5)" srcset="{a}day/port_dawn-1080.webp 1080w, {a}day/port_dawn.webp 2160w" sizes="max(100vw,57svh)"><img src="{a}day/land_dawn-1920.webp" srcset="{a}day/land_dawn-1920.webp 1920w, {a}day/land_dawn.webp 3840w" sizes="max(100vw,178svh)" alt="" loading="lazy" decoding="async"></picture>
      <div><h2 id="endh">{c['endh']}</h2><p>{c['endp']}</p>{store('light')}</div>
    </section>
  </main>

  <footer><a class="logo" href="{c['home']}" aria-label="Sway"><img src="{a}app-icon.png" alt="" width="36" height="36" loading="lazy"><span>Sway</span></a>
    <nav><a href="{b}privacy.html">{c['f1']}</a><a href="{b}support.html">{c['f2']}</a><a href="{b}terms.html">{c['f3']}</a><a href="mailto:hello@swayfocus.com">{c['f4']}</a></nav><small>© 2026 Sway</small></footer>

  <script type="application/json" id="cfg">{cfg}</script>
  <script src="{b}film.js?v=7" defer></script>
  <script src="{b}home.js?v=7" defer></script>
  <script src="{b}dust.js?v=7" defer></script>
</body>
</html>
'''
import os
for k in LANGS:
    os.makedirs(R+where(k),exist_ok=True); open(R+where(k)+'index.html','w').write(page(k))
# the old English address keeps working
os.makedirs(R+'en',exist_ok=True)
open(R+'en/index.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Sway</title>
  <link rel="canonical" href="{S}">
  <script>try{{localStorage.setItem("sway-lang","en")}}catch(e){{}}location.replace("../"+location.search+location.hash)</script>
  <meta http-equiv="refresh" content="0; url=../">
</head>
<body><a href="../">Sway</a></body>
</html>
''')
x=''.join(f'\n    <xhtml:link rel="alternate" hreflang="{t}" href="{S}{u}"/>' for t,u in [(TAG[l],where(l)) for l in LANGS]+[('x-default','')])
open(R+'sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+''.join(f'  <url>\n    <loc>{S}{where(l)}</loc>{x}\n  </url>\n' for l in LANGS)+''.join(f'  <url><loc>{S}{f}.html</loc></url>\n' for f in('privacy','support','terms'))+'</urlset>\n')
