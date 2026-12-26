# s('folder/sound', time, loudness, pan, rate=1). q('shot') = shot start, C('line',clause) = clause start.
T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('goboard');s(bb+'medium',.05,.9);[s('foley/foley-fabric-slide',t+.1+k/16,.0,0) for k in range(0)];[s(pop+'small-in',t+k/16*1.0,.22,(-1)**k*.4,rate=1.3+.02*(k%5)) for k in range(0,90,4)]
t=q('goboard');s(pop+'medium-in',t+.3,.45)
h=T_('l00',1,.15);s(pop+'large-in',h,.5);s('interface/click-mouse-medium',h+.05,.4)
h=T_('l00',1,.78);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8);s(pop+'medium-in',h+.15,.4,-.4);s(pop+'medium-in',h+.3,.4,.4)
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'large-in',t+.55,.55);s(im+'medium-soft',t+.9,.5)
t=q('selfplay');[s(pop+'small-in',t+k/30,.12,(-1)**k*.4,rate=1.4) for k in range(0,130,5)];h=T_('l02',1,.1);[s('data/data-number-land',h+i*.55,.4) for i in range(4)]
h=T_('l02',2,.5);s(im+'medium-soft',h,.7);s('data/data-number-land',h+.02,.6);h=T_('l02',3,.45);s(im+'deep-firm',h,.9);s(bb+'strong',h,.6)
h=T_('l03',0,.5);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
h=T_('l03',1,.4);s(wh+'medium-hard',h,.5);h=T_('l03',2,.4);s(wh+'medium-hard',h,.5);s(bb+'medium',h+.1,.5)
[s(pop+'medium-in',T_('l03',c,.2),.45,(c-4)*.3) for c in (3,4,5)]
h=T_('l04',1,.05);s(wh+'slow-medium',h,.45);h=h+1.0;s(wh+'medium-hard',h-.1,.5);s(im+'deep-firm',h+.2,.9);s('data/data-number-land',h+.35,.6)
h=T_('l05',0,.05);s(wh+'slow-soft',h,.4);s(im+'medium-soft',h+1.1,.6);h=T_('l05',1,0);s(wh+'slow-soft',h,.4);s(im+'medium-soft',h+1.3,.6)
h=T_('l05',3,.55);s('data/data-bar-grow',h,.5);s(pop+'large-in',h+.1,.45)
t=q('hazaar');s('data/data-countup-long',t,.24,at='start',rate=1.2);[s(wh+'fast-soft' if False else wh+'medium-soft',t+k*.3,.25,(-1)**k*.4) for k in range(5)]
t=q('treasure');s(wh+'slow-medium',t+.2,.5);h=T_('l06',1,.75);s('cinematic-hits/cinematic-slam-big',h,.8,lp=4500);s(pop+'large-in',h+.05,.6);s('data/data-number-land',h+.3,.6)
h=T_('l07',0,.3);s(me+'slider-heavy',h,.4,-.4,lp=3000);h=T_('l07',1,.1);s(pop+'medium-in',h,.45);h=T_('l07',2,.3);s(pop+'medium-in',h,.45,.4)
h=T_('l07',3,.45);[s(pop+'small-in',h+i*.12,.4,.3,rate=1+.1*i) for i in range(5)]
h=T_('l08',0,.85);s(pop+'large-in',h,.5);h=T_('l08',1,.4);s(pop+'large-in',h,.5,.3);h=T_('l08',2,.4);s(pop+'large-in',h,.5,-.3);s(im+'medium-soft',h,.5)
t=q('next');s(wh+'medium-soft',t,.4);s(pop+'medium-in',t+.15,.45);h=T_('end',1,.1);s(pop+'medium-in',h,.45,-.4);h=T_('end',2,.1);s(pop+'medium-in',h,.45,.4)
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'large-in',t+.4,.45)
