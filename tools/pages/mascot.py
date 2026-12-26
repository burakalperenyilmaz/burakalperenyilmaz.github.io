"""The mascot section: the app's sleeper, which answers to touch. Pictures: README, "Mascot"."""
# h, text, help, then per mood: button, sentence
MOODS=['asleep','awake','breathe','bloom','night']
W=dict(
en=dict(h='It sleeps while you focus',p='A small sprout lives in Sway. It naps through your blocks, so the quieter you are, the better it rests.',l='What is happening',help='Poke it, pull it, stroke it.',
 m=[('In a block','Your apps are closed and it sleeps. The leaf on its head grows as the minutes pass.'),('On a break','It opens its eyes and waits with you. When the break ends, it goes back to sleep.'),('Opening an app','Apps with an open limit ask for a breath first. It breathes with you, then asks if you still want to go in.'),('Block done','You reached the end, so it blooms.'),('At night','It puts on its nightcap and sleeps until your alarm.')]),
pt=dict(h='Ele dorme enquanto você foca',p='Um brotinho mora no Sway. Ele cochila durante os seus blocos: quanto mais quieto você fica, melhor ele descansa.',l='O que está acontecendo',help='Cutuque, puxe, faça carinho.',
 m=[('Em um bloco','Seus apps estão fechados e ele dorme. A folha na cabeça cresce com os minutos.'),('Na pausa','Ele abre os olhos e espera com você. Quando a pausa acaba, volta a dormir.'),('Abrindo um app','Apps com limite de aberturas pedem uma respiração antes. Ele respira com você e pergunta se ainda quer entrar.'),('Bloco concluído','Você chegou ao fim, então ele floresce.'),('À noite','Ele põe a touca e dorme até o seu despertador.')]),
es=dict(h='Duerme mientras te concentras',p='En Sway vive un pequeño brote. Duerme la siesta durante tus bloques: cuanto más tranquilo estás, mejor descansa.',l='Qué está pasando',help='Tócalo, estíralo, acarícialo.',
 m=[('En un bloque','Tus apps están cerradas y él duerme. La hoja de su cabeza crece con los minutos.'),('En el descanso','Abre los ojos y espera contigo. Cuando termina el descanso, vuelve a dormirse.'),('Al abrir una app','Las apps con límite de aperturas piden una respiración antes. Respira contigo y pregunta si todavía quieres entrar.'),('Bloque terminado','Llegaste al final, así que florece.'),('De noche','Se pone el gorro y duerme hasta tu alarma.')]),
fr=dict(h='Il dort pendant que tu te concentres',p='Une petite pousse vit dans Sway. Elle fait la sieste pendant tes blocs : plus tu es au calme, mieux elle se repose.',l='Ce qui se passe',help='Touche-la, étire-la, caresse-la.',
 m=[('Pendant un bloc','Tes apps sont fermées et elle dort. La feuille sur sa tête pousse au fil des minutes.'),('En pause','Elle ouvre les yeux et attend avec toi. À la fin de la pause, elle se rendort.'),('En ouvrant une app','Les apps à ouvertures limitées demandent d’abord une respiration. Elle respire avec toi, puis demande si tu veux toujours entrer.'),('Bloc terminé','Tu es allé jusqu’au bout, alors elle fleurit.'),('La nuit','Elle met son bonnet et dort jusqu’à ton réveil.')]),
de=dict(h='Es schläft, während du dich fokussierst',p='In Sway wohnt ein kleiner Spross. Er macht während deiner Blöcke ein Nickerchen. Je ruhiger du bist, desto besser schläft er.',l='Was gerade passiert',help='Stups ihn an, zieh ihn, streichle ihn.',
 m=[('Im Block','Deine Apps sind zu und er schläft. Das Blatt auf seinem Kopf wächst mit den Minuten.'),('In der Pause','Er öffnet die Augen und wartet mit dir. Nach der Pause schläft er weiter.'),('App öffnen','Apps mit begrenzten Öffnungen verlangen erst einen Atemzug. Er atmet mit dir und fragt dann, ob du wirklich hineinwillst.'),('Block geschafft','Du bist am Ziel, also blüht er auf.'),('Nachts','Er setzt seine Schlafmütze auf und schläft bis zu deinem Wecker.')]),
tr=dict(h='Sen odaklanırken o uyur',p='Sway’in içinde küçük bir filiz yaşıyor. Blokların boyunca şekerleme yapar. Sen ne kadar sakinsen o da o kadar iyi dinlenir.',l='Şu an ne oluyor',help='Dürt, çek, okşa.',
 m=[('Blokta','Uygulamaların kapalı, o uyuyor. Başındaki yaprak dakikalar geçtikçe büyür.'),('Molada','Gözlerini açar ve seninle bekler. Mola bitince yeniden uyur.'),('Uygulama açarken','Açılış sınırı olan uygulamalar önce bir nefes ister. Seninle nefes alır, sonra hâlâ açmak isteyip istemediğini sorar.'),('Blok bitince','Sonuna kadar geldin, o da çiçek açar.'),('Gece','Uyku şapkasını takar ve alarmına kadar uyur.')]),
ja=dict(h='あなたが集中する間、この子は眠る',p='Swayには小さな芽が住んでいます。ブロックの間はお昼寝の時間。あなたが静かなほど、ぐっすり眠れます。',l='いまの様子',help='つついて、引っぱって、なでてみて。',
 m=[('ブロック中','アプリは閉じられ、この子は眠っています。頭の葉は時間とともに育ちます。'),('休憩中','目を開けて、一緒に待ちます。休憩が終わると、また眠ります。'),('アプリを開くとき','開く回数に上限のあるアプリは、まずひと呼吸。一緒に息をしてから、それでも開くかをたずねます。'),('ブロック完了','最後までできたら、花が咲きます。'),('夜','ナイトキャップをかぶって、アラームまで眠ります。')]),
zh=dict(h='你专注时，它在睡觉',p='Sway 里住着一株小芽。你专注的时段，就是它的午睡时间。你越安静，它睡得越香。',l='现在的状态',help='戳一戳，拉一拉，摸一摸。',
 m=[('时段进行中','应用已关闭，它睡着了。头上的叶子随着时间慢慢长大。'),('休息中','它睁开眼睛，陪你一起等。休息结束，它又睡着了。'),('打开应用时','限制打开次数的应用，会先请你做一次呼吸。它陪你呼吸，然后问你是否还想打开。'),('时段完成','你坚持到了最后，它就开花了。'),('夜晚','它戴上睡帽，一直睡到你的闹钟响起。')]),
)
def section(k,a):
    w=W[k]; pic=lambda n,on='':f'<img src="{a}sleeper/{n}.webp" data-p="{n}" width="1600" height="1280" alt="" loading="lazy" decoding="async" draggable="false"{on}>'
    return f'''<section class="pet" id="pet" data-mood="asleep" aria-labelledby="peth">
      <div class="pet-top"><h2 id="peth">{w['h']}</h2><p>{w['p']}</p></div>
      <div class="pet-stage" id="petStage" aria-hidden="true"><i class="pet-shade"></i><div class="pet-air"></div><div class="pet-body">{pic('asleep',' class="on"')}{''.join(map(pic,('awake','happy','yawn','night')))}<div class="pet-leaf">{pic('sprout',' class="on"')}{pic('bloom')}</div></div></div>
      <p class="pet-help">{w['help']}</p>
      <div class="pet-moods" role="group" aria-label="{w['l']}">{''.join(f'<button type="button" data-m="{m}" aria-pressed="{"true" if i==0 else "false"}">{b}</button>' for i,(m,(b,_)) in enumerate(zip(MOODS,w['m'])))}</div>
      <div class="pet-say" aria-live="polite">{''.join(f'<p{" class=on" if i==0 else ""}>{t}</p>' for i,(_,t) in enumerate(w['m']))}</div>
    </section>

    '''
