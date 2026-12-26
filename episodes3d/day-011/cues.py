T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('mapcity');s(bb+'medium',.05,.9);s('data/data-bar-grow',t+.1,.45);s(pop+'large-in',t+.35,.5);h=T_('l00',0,.7);s('data/data-number-land',h,.7);h=T_('l00',1,.6);s(pop+'medium-in',h,.45)
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'large-in',t+.55,.55);s(im+'medium-soft',t+.9,.5)
t=q('modelbox');s(pop+'large-in',t+.1,.55);s(me+'lock-heavy',t+.3,.4);h=T_('l02',2,.15);s(pop+'medium-in',h,.5);[s(wh+'medium-soft',T_('l02',2,p),.35,-.4) for p in (.6,.7,.8)];h=T_('l02',3,.2);s(wh+'medium-medium',h,.45,.4);s('data/data-number-land',h+.6,.5,.4)
[s(wh+'medium-soft',T_('l03',c,p),.45,-.4) for c,p in ((0,.7),(1,.3),(2,.3))];h=T_('l03',3,.5);s(wh+'medium-medium',h,.45,.4);s(im+'medium-soft',h+.6,.6)
h=T_('l04',1,.2);[s(pop+'small-in',h+i*.06,.3,(-1)**i*.3,rate=1+.03*i) for i in range(12)]
h=T_('l04',3,.35);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
t=q('file');[s(pop+'small-in',t+.8+i*.12,.25,rate=1.2) for i in range(14)];h=T_('l04',4,.6);s(me+'lock-heavy',h,.6)
h=T_('l05',0,.55);s(pop+'large-in',h,.5);h=T_('l05',0,.85);s(pop+'large-in',h,.5);h=T_('l05',2,.2);[s(pop+'small-in',h+i*.06,.3,(-1)**i*.3) for i in range(12)]
t=q('onejob');[s(pop+'medium-in',t+.15+i*.2,.45,(i-1)*.4) for i in range(3)];h=T_('l06',1,.55);s(wh+'medium-medium',h-.4,.5);s(im+'deep-firm',h,.8);s(bb+'medium',h,.5)
h=T_('l07',0,.5);s(pop+'large-in',h,.5);h=T_('l07',1,.6);s(pop+'medium-in',h,.45,-.4);t=q('gpt3');s('data/data-countup-long',t+.1,.3,at='start');h=T_('l07',2,.85);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
h=T_('l08',1,.5);s(pop+'large-in',h,.5);h=T_('l08',2,.4);s(im+'medium-soft',h,.6)
t=q('next');s(wh+'medium-soft',t,.4);h=T_('end',0,.6);s(pop+'large-in',h,.5);h=T_('end',1,.15);s(pop+'medium-in',h,.45,-.4);h=T_('end',1,.8);s(pop+'medium-in',h,.45,.4)
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'large-in',t+.4,.45)
