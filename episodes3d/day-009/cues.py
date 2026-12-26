# s('folder/sound', time, loudness, pan, rate=1): the loudest moment lands on `time`. q('shot') = shot start, C('line',clause) = clause start.
T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('dots');s(bb+'medium',.05,.9);[s(pop+'small-in',t+k*.025,.18,(-1)**k*.4,rate=.9+.01*k) for k in range(0,30,3)];[s('interface/click-mouse-medium',t+.15+i*1.05,.5) for i in range(3)]
h=T_('l00',1,.15);[s(pop+'medium-in',h+i*.12,.4,(i-1)*.3) for i in range(3)]
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'large-in',t+.55,.55);s(im+'medium-soft',t+.9,.5)
h=T_('l02',0,.5);[s(pop+'large-in',h+i*.22,.5,(i-1)*.3,rate=.9+.1*i) for i in range(3)];s('data/data-number-land',h+.5,.5)
h=T_('l02',2,.45);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
h=T_('l03',0,.45);[s(pop+'small-in',h+k*.1,.35,(-1)**k*.3,rate=1+.03*k) for k in range(9)]
h=T_('l03',1,.55);s(me+'latch-light',h,.5);s(im+'medium-soft',h,.5)
h=T_('l03',2,.1);s(wh+'medium-hard',h,.6);s(bb+'medium',h+.05,.6)
t=q('centers');[s(pop+'medium-in',t+.05+i*.12,.4,(i-1)*.3) for i in range(3)];s(me+'slider-heavy',t+.6,.35,lp=3000);s(me+'slider-heavy',t+2.0,.35,lp=3000)
h=T_('l04',1,.3);s(wh+'slow-medium',h,.5);[s(pop+'small-in',h+k*.02,.18,(-1)**k*.4) for k in range(0,30,2)]
h=T_('l04',2,.35);s(im+'deep-firm',h,.8);s(pop+'large-in',h+.03,.55)
t=q('shop');s(pop+'large-in',t+.1,.5);[s(pop+'small-in',t+1.1+k*.11,.22,((k%3)-1)*.5,rate=.9+.02*(k%9)) for k in range(27)]
h=T_('l05',0,.75);s(me+'lock-heavy',h,.6);s(pop+'medium-in',h+.03,.45,-.4)
h=T_('l05',1,.25);s(me+'lock-heavy',h,.6);s(pop+'medium-in',h+.03,.45);h=T_('l05',2,.5);s(me+'lock-heavy',h,.6);s(pop+'medium-in',h+.03,.45,.4)
h=T_('l06',0,.35);[s(pop+'medium-in',h+i*.12,.4,(i-1)*.3) for i in range(3)]
t=q('khud');s('data/data-countup-long',t+.2,.22,at='start',rate=.8);h=T_('l06',1,.5);s(im+'medium-soft',h,.6);s(pop+'large-in',h+.03,.5)
t=q('bank');[s(pop+'small-in',t+k*.06,.2,(-1)**k*.3) for k in range(0,20,2)];s(pop+'medium-in',t+1.2,.4)
h=T_('l07',1,.25);s(wh+'medium-medium',h,.5);s(im+'medium-soft',h+.45,.6)
h=T_('l07',2,.15);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4200);s(bb+'strong',h+.02,.8)
h=T_('l08',0,.65);[s(pop+'small-in',h+j*.08,.35,-.4) for j in range(6)];h=T_('l08',1,.55);[s(pop+'large-in',h+i*.15,.45,.4) for i in range(3)]
t=q('next');s(wh+'medium-soft',t,.4);s(pop+'medium-in',t+.2,.45);h=T_('end',1,.05);s('data/data-number-land',h,.6,-.4);h=T_('end',1,.6);s(im+'medium-soft',h,.6,.4);h=T_('end',2,.1);s(pop+'large-in',h,.55)
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'large-in',t+.4,.45)
