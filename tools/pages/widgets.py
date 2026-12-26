"""The widgets section. Texts inside the phones are the app's own (MeditativeData.swift, sleepLa*/sleepV4* in the ARB files)."""
# h, text, slider label, three captions, then the app's texts
W=dict(
en=dict(h='Your block, without opening the app',p='The widgets follow your day. Water rises as the minutes pass, every day you focus becomes a light, and the lighthouse comes on when you reach the day’s goal.',l='Move the time forward',
 c=[('Home Screen','The water stands as high as your block is far along. When it ends, your apps open again.'),('Lock Screen','Time left, a break or the end of the block, without opening Sway. The lighthouse lights up when you finish.'),('Sleep','Under the moon, the time left until you wake up.')],
 days='M T W T F S S',d=['Friday, October 9','Saturday, October 10'],task='Finish the report',brk='Break',end='End',done='Focus complete',tap='Tap to open Sway',streak='Streak',keep='Protect your momentum',week='focused this week',m='{}m',hm='{}h {}m',wake='until wake-up',lock='12 apps locked',sw='Sleep window',ask='Your window is done. How did you wake up?'),
pt=dict(h='Seu bloco, sem abrir o app',p='Os widgets acompanham o seu dia. A água sobe com os minutos, cada dia de foco vira uma luz e o farol acende quando você bate a meta do dia.',l='Avance o tempo',
 c=[('Tela de Início','A água sobe conforme o bloco avança. Quando ele termina, seus apps voltam a abrir.'),('Tela Bloqueada','O tempo que falta, uma pausa ou o fim do bloco, sem abrir o Sway. O farol acende quando você termina.'),('Sono','Sob a lua, o tempo que falta para você acordar.')],
 days='Seg Ter Qua Qui Sex Sáb Dom',d=['Sexta-feira, 9 de outubro','Sábado, 10 de outubro'],task='Terminar o relatório',brk='Pausa',end='Encerrar',done='Foco concluído',tap='Toque para abrir o Sway',streak='Sequência',keep='Proteja seu ritmo',week='de foco esta semana',m='{}m',hm='{}h {}m',wake='até acordar',lock='12 apps bloqueados',sw='Janela de sono',ask='Sua janela terminou. Como você acordou?'),
es=dict(h='Tu bloque, sin abrir la app',p='Los widgets siguen tu día. El agua sube con los minutos, cada día de foco se vuelve una luz y el faro se enciende cuando llegas a la meta del día.',l='Adelanta el tiempo',
 c=[('Pantalla de inicio','El agua sube a medida que avanza el bloque. Cuando termina, tus apps vuelven a abrirse.'),('Pantalla de bloqueo','El tiempo que queda, un descanso o el fin del bloque, sin abrir Sway. El faro se enciende al terminar.'),('Sueño','Bajo la luna, el tiempo que falta para despertar.')],
 days='L M X J V S D',d=['Viernes, 9 de octubre','Sábado, 10 de octubre'],task='Terminar el informe',brk='Descanso',end='Terminar',done='Foco completado',tap='Toca para abrir Sway',streak='Racha',keep='Protege tu impulso',week='de foco esta semana',m='{}m',hm='{}h {}m',wake='hasta despertar',lock='12 apps bloqueadas',sw='Ventana de sueño',ask='Tu ventana terminó. ¿Cómo despertaste?'),
fr=dict(h='Ton bloc, sans ouvrir l’app',p='Les widgets suivent ta journée. L’eau monte avec les minutes, chaque jour de focus devient une lumière et le phare s’allume quand tu atteins l’objectif du jour.',l='Avance le temps',
 c=[('Écran d’accueil','L’eau monte à mesure que le bloc avance. À la fin, tes apps s’ouvrent de nouveau.'),('Écran verrouillé','Le temps restant, une pause ou la fin du bloc, sans ouvrir Sway. Le phare s’allume quand tu as terminé.'),('Sommeil','Sous la lune, le temps qui reste avant ton réveil.')],
 days='L M M J V S D',d=['Vendredi 9 octobre','Samedi 10 octobre'],task='Finir le rapport',brk='Pause',end='Terminer',done='Focus terminé',tap='Touche pour ouvrir Sway',streak='Série',keep='Garde ton élan',week='de focus cette semaine',m='{}m',hm='{}h {}m',wake='avant le réveil',lock='12 apps verrouillées',sw='Fenêtre de sommeil',ask='Votre fenêtre est terminée. Comment s’est passé votre réveil ?'),
de=dict(h='Dein Block, ohne die App zu öffnen',p='Die Widgets begleiten deinen Tag. Das Wasser steigt mit den Minuten, jeder Tag mit Fokus wird ein Licht, und der Leuchtturm geht an, wenn du dein Tagesziel erreichst.',l='Zeit vorspulen',
 c=[('Home-Bildschirm','Das Wasser steigt, je weiter dein Block ist. Danach gehen deine Apps wieder auf.'),('Sperrbildschirm','Restzeit, Pause oder Ende des Blocks, ohne Sway zu öffnen. Am Ende leuchtet der Leuchtturm.'),('Schlaf','Unter dem Mond die Zeit, bis du aufwachst.')],
 days='Mo Di Mi Do Fr Sa So',d=['Freitag, 9. Oktober','Samstag, 10. Oktober'],task='Bericht fertig machen',brk='Pause',end='Beenden',done='Fokus abgeschlossen',tap='Tippen, um Sway zu öffnen',streak='Serie',keep='Schütze deinen Schwung',week='diese Woche im Fokus',m='{} Min.',hm='{} Std. {} Min.',wake='bis zum Aufwachen',lock='12 Apps gesperrt',sw='Schlaffenster',ask='Dein Fenster ist vorbei. Wie bist du aufgewacht?'),
tr=dict(h='Bloğun, uygulamayı açmadan',p='Widget’lar gününü takip eder. Dakikalar geçtikçe su yükselir, odaklandığın her gün bir ışık olur, günün hedefine ulaşınca fener yanar.',l='Zamanı ilerlet',
 c=[('Ana ekran','Blok ilerledikçe su yükselir. Bittiğinde uygulamaların yeniden açılır.'),('Kilit ekranı','Kalan süre, mola ya da bloğu bitirmek için Sway’i açman gerekmez. Blok bitince fener yanar.'),('Uyku','Ayın altında, uyanmana kalan süre.')],
 days='Pzt Sal Çar Per Cum Cmt Paz',d=['9 Ekim Cuma','10 Ekim Cumartesi'],task='Raporu bitir',brk='Mola',end='Bitir',done='Odak tamamlandı',tap='Sway’i açmak için dokun',streak='Seri',keep='Ritmini koru',week='bu hafta odakta',m='{} dk',hm='{} sa {} dk',wake='uyanmana',lock='12 uygulama kilitli',sw='Uyku penceresi',ask='Pencere tamamlandı. Nasıl uyandın?'),
ja=dict(h='アプリを開かなくても、ブロックが見える',p='ウィジェットが一日に寄り添います。時間とともに水が満ち、集中した日はひとつの灯りになり、その日の目標に届くと灯台がともります。',l='時間を進める',
 c=[('ホーム画面','ブロックが進むほど水が満ちます。終わると、アプリがまた開けるようになります。'),('ロック画面','残り時間の確認も、休憩も終了も、Swayを開かずに。終わると灯台がともります。'),('睡眠','月の下に、起床までの時間。')],
 days='月 火 水 木 金 土 日',d=['10月9日 金曜日','10月10日 土曜日'],task='レポートを仕上げる',brk='休憩',end='終了',done='集中完了',tap='タップしてSwayを開く',streak='連続記録',keep='勢いを守る',week='今週の集中',m='{}分',hm='{}時間{}分',wake='起床まで',lock='12個のアプリをロック中',sw='睡眠ウィンドウ',ask='ウィンドウが終わりました。目覚めはどうでしたか？'),
zh=dict(h='不打开应用，也能看到时段',p='小组件陪着你的一天。时间流逝，水位上升；每个专注的日子都是一盏灯；达到当天目标，灯塔就会亮起。',l='让时间前进',
 c=[('主屏幕','时段越往前，水位越高。结束后，你的应用会重新打开。'),('锁定屏幕','查看剩余时间、休息或结束时段，都不用打开 Sway。完成时，灯塔亮起。'),('睡眠','月亮下面，是距离起床的时间。')],
 days='一 二 三 四 五 六 日',d=['10月9日 星期五','10月10日 星期六'],task='写完报告',brk='休息',end='结束',done='专注完成',tap='轻点打开 Sway',streak='连续记录',keep='保持势头',week='本周专注',m='{} 分钟',hm='{} 小时 {} 分钟',wake='距离起床',lock='已锁定 12 个应用',sw='睡眠时段',ask='睡眠时段结束了。醒来感觉如何？'))
import re
num=lambda t:re.sub(r'[^\d:/]+',lambda m:f'<small>{m[0]}</small>',t)   # digits large, units small
DAYS=[50,120,95,40,95,0,0]   # minutes, sample data
ICON=dict(
 cal='<rect x="4" y="5.500" width="16" height="14" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',cam='<rect x="3.500" y="7" width="17" height="12" rx="3"/><circle cx="12" cy="13" r="3.300"/><path d="M9 7l1-2h4l1 2"/>',
 heart='<path d="M12 19.500S4.500 15 4.500 9.500a4 4 0 0 1 7.500-2 4 4 0 0 1 7.500 2C19.500 15 12 19.500 12 19.500z"/>',play='<path d="M8 5.500v13l11-6.500z"/>',chat='<path d="M5 6.500A2.500 2.500 0 0 1 7.500 4h9A2.500 2.500 0 0 1 19 6.500v6a2.500 2.500 0 0 1-2.500 2.500H11l-4 4v-4a2 2 0 0 1-2-2z"/>',
 map='<path d="M12 20.500s-6-5.600-6-10.500a6 6 0 0 1 12 0c0 4.900-6 10.500-6 10.500z"/><circle cx="12" cy="10" r="2.200"/>',note='<path d="M6 7h12M6 12h12M6 17h7"/>',music='<path d="M9 17.500V6l10-2v11.500"/><circle cx="6.800" cy="17.500" r="2.200"/><circle cx="16.800" cy="15.500" r="2.200"/>',
 tel='<path d="M7.500 4.500 10 9l-2 1.800a12 12 0 0 0 5.200 5.200L15 14l4.500 2.500c0 2-1.500 3.500-3.500 3.500C10 20 4 14 4 8c0-2 1.500-3.500 3.500-3.500z"/>',mail='<rect x="3.500" y="6" width="17" height="12.500" rx="3"/><path d="m4.500 8 7.500 5.500L19.500 8"/>',sun='<circle cx="12" cy="12" r="4"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18"/>')
svg=lambda n:f'<svg viewBox="0 0 24 24">{ICON[n]}</svg>'
MARK=lambda a:f'<img class="mk" src="{a}widgets/mark.webp" width="84" height="84" alt="" loading="lazy">'
BTNS='<span class="lbtn l"><svg viewBox="0 0 24 24"><path d="M8.500 3.500h7v3.500L14 10v10.500h-4V10L8.500 7zM8.500 7h7"/></svg></span><span class="lbtn r">'+svg('cam')+'</span>'
def section(k,a,status):
    w=W[k]; pic=lambda n,wd,h,c='':f'<img src="{a}widgets/{n}.webp" width="{wd}" height="{h}" alt="" loading="lazy" decoding="async"{c}>'
    app=lambda n,c,shut=0:f'<i style="--c:{c}"{" class=shut" if shut else ""}>{svg(n)}</i>'
    dial=''.join(f'<path d="M36 5.500v5.500" transform="rotate({i*15} 36 36)" opacity="{1 if i<9 else .3}"/>' for i in range(24))
    x=[round((.089+.615/6*i)*100,2) for i in range(7)]
    lights=''.join((f'<img class="wl" src="{a}widgets/light.webp" width="240" height="360" alt="" loading="lazy" style="--x:{x[i]}%;--w:{(34+34*min(1,d/120))/3.93:.2f}cqw">' if d else f'<i class="wl0" style="--x:{x[i]}%"></i>')+f'<span class="wday{" now" if i==4 else ""}" style="--x:{x[i]}%">{t}</span>' for i,(d,t) in enumerate(zip(DAYS,w['days'].split())))
    phone=lambda cls,inner:f'<div class="wph {cls}" aria-hidden="true"><div class="glass"><div class="wall"></div>{inner}<i class="bar"></i></div><img class="frame" src="{a}app/frame.webp" width="1536" height="3176" alt="" loading="lazy"></div>'
    left='<span data-left>16:00</span>'; bar='<div class="wbar"><i></i></div>'
    home=phone('w-home',f'''<span class="ptime" data-wclock>9:50</span>{status}<div class="isl">{MARK(a)}{left}</div>
        <div class="wd s w-tide" style="left:7%">{''.join(pic(f'tide-{i}',474,474,' class="on"' if i<4 else '') for i in range(11))}<div class="in run"><p class="wt">{w['task']}</p><p class="wn">{left}</p></div><div class="in over"><p class="wt">{w['done']}</p><p class="wn">{num(w['m'].format(25))}</p></div></div>
        <div class="wd s w-streak" style="right:7%">{pic('tide-3',474,474)}<div class="in"><p class="wt">{w['streak']}</p><p class="wn">12</p><p class="wq">{w['keep']}</p></div></div>
        <div class="wd m w-week">{pic('week',1014,474)}{pic('week-lit',1014,474,' class="lit"')}<div class="in"><p class="wn" data-week>{num(w['hm'].format(6,40))}</p><p class="wq">{w['week']}</p></div>{lights}</div>
        <div class="apps" style="top:113.500cqw">{app('cal','linear-gradient(#5f8f86,#3d6a63)')}{app('heart','linear-gradient(#ee5b7d,#c22a55)',1)}{app('map','linear-gradient(#5aa0d8,#2d6cae)')}{app('play','linear-gradient(#f0694a,#c93a22)',1)}{app('note','linear-gradient(#e2b35c,#b98228)')}{app('chat','linear-gradient(#44c487,#1b8c58)',1)}{app('sun','linear-gradient(#7db7e6,#3c78bd)')}{app('cam','linear-gradient(#6d7a7c,#3f4a4d)')}</div>
        <div class="dockbar"></div><div class="apps" style="bottom:8.700cqw">{app('tel','linear-gradient(#4fcf8a,#1f9a5c)')}{app('mail','linear-gradient(#5b9cf0,#2b62c4)')}<i>{f'<img src="{a}app-icon.png?v=2" width="180" height="180" alt="" loading="lazy">'}</i>{app('music','linear-gradient(#b98be6,#7a4dba)')}</div>''')
    lock=phone('w-lock',f'''{status}<div class="island"></div><p class="lday">{w['d'][0]}</p><p class="lclock" data-wclock>9:50</p>
        <div class="acc"><svg viewBox="0 0 72 72" stroke="#fff" stroke-width="2.600" stroke-linecap="round" data-dial>{dial}<image href="{a}widgets/dial.webp" x="18" y="18" width="36" height="36"/></svg><div><p class="wt" data-title>{w['task']}</p><p class="wn" data-big>16:00</p>{bar}</div></div>
        <div class="wd la">{pic('block',1083,480)}{pic('block-lit',1083,480,' class="lit"')}<div class="in run"><div class="head"><p class="wt">{w['task']}<span> · {w['m'].format(25)}</span></p><p class="wn">{left}</p></div>{bar}<div class="btns"><b>{w['brk']}</b><b>{w['end']}</b></div></div><div class="in over"><div class="head"><p class="wt">{w['task']}</p><p class="wn">{w['done']}</p></div>{bar}<p class="hintline">{w['tap']}</p></div></div>{BTNS}''')
    night=phone('w-night',f'''{status}<div class="island"></div><p class="lday" data-nday>{w['d'][1]}</p><p class="lclock" data-nclock>2:12</p>
        <div class="wd la w-sleep">{pic('night',1083,480)}<div class="in"><div class="head"><p class="wn" data-nleft>{w['hm'].format(4,48)}</p><p class="wq">{w['wake']} · {w['lock']}</p><p class="wt up">{w['sw']}</p><p class="wn up">{w['ask']}</p></div>{bar}<div class="ends"><span>23:30</span><span>7:00</span></div></div></div>{BTNS}''')
    return f'''<section class="wid" id="widgets" aria-labelledby="widh">
      <div class="wid-top"><h2 id="widh">{w['h']}</h2><p>{w['p']}</p></div>
      <div class="wslide"><label for="wtime">{w['l']}</label><input id="wtime" type="range" min="0" max="1000" value="360" step="1" aria-valuetext="9:50"><output for="wtime" aria-hidden="true" data-wclock>9:50</output></div>
      <div class="wrow" id="wrow" tabindex="0" role="group" aria-labelledby="widh">{''.join(f'<figure>{ph}<figcaption><h3>{h}</h3><p>{t}</p></figcaption></figure>' for ph,(h,t) in zip((home,lock,night),w['c']))}</div>
    </section>

    '''
def config(k):
    w=W[k]; return dict(m=w['m'],hm=w['hm'],done=w['done'],task=w['task'],d=w['d'])
