T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('knobs');s(bb+'medium',.05,.9);h=T_('l00',0,.6);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
t=q('grid');[s('interface/click-mouse-soft',t+.2+k*.18,.25,(-1)**k*.4) for k in range(12)];h=T_('l00',2,.5);[s(pop+'small-in',h+i*.05,.3,(-1)**i*.3,rate=1+.02*i) for i in range(12)]
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'large-in',t+.55,.55);s(im+'medium-soft',t+.9,.5)
h=T_('l02',0,.45);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
t=q('setting');[s('interface/click-mouse-soft',t+.1+k*.3,.3) for k in range(9)];h=T_('l02',1,.6);s(pop+'medium-in',h,.45);h=T_('l02',2,.2);s(pop+'large-in',h,.5);s(me+'lock-heavy',h+1.5,.5)
h=T_('l03',0,.7);s(pop+'medium-in',h,.45,-.4);h=T_('l03',0,.92);s(pop+'medium-in',h,.45,.4);h=T_('l03',1,.3);s(pop+'large-in',h,.5)
h=T_('l03',2,.6);s('data/data-number-land',h,.6);h=T_('l03',3,.6);s('data/data-number-land',h,.6);h=T_('l03',4,.2);s(pop+'medium-in',h,.45)
h=T_('l04',0,.75);s(pop+'medium-in',h,.45);h=T_('l04',1,.3);s('data/data-bar-grow',h,.5)
t=q('ginti');s(pop+'large-in',t+.15,.5);h=T_('l05',1,.3);[s(pop+'small-in',h+i*.1,.3,(-1)**i*.3,rate=1+.03*i) for i in range(9)];h=T_('l05',2,.5);s('data/data-number-land',h,.6);h=T_('l05',2,.85);s('data/data-number-land',h,.6)
h=T_('l05',3,.3);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
t=q('scale');s(wh+'slow-medium',t+.3,.5);s('data/data-countup-long',t+.2,.25,at='start')
t=q('gpt2');s('data/data-bar-grow',t+.2,.5);h=T_('l06',1,.4);s(pop+'medium-in',h,.45);t=q('gpt3');s('data/data-bar-grow',t+.15,.6,rate=.7);h=T_('l06',2,.6);s(im+'deep-firm',h,.8);s(bb+'strong',h,.6)
h=T_('l07',0,.55);s(pop+'large-in',h,.5);[s(pop+'medium-in',T_('l07',1+i,.3),.45,(i-1)*.4) for i in range(3)]
h=T_('l08',0,.6);s(pop+'medium-in',h,.45);h=T_('l08',1,.6);s(pop+'medium-in',h,.45,-.4);h=T_('l08',2,.4);s(pop+'medium-in',h,.45,.4);h=T_('l08',2,.85);s(wh+'fast-medium',h-.14,.6);s(im+'deep-firm',h,.9)
h=T_('l08',3,.0);[s(pop+'small-in',h+.1+i*.06,.25,-.4) for i in range(24)]
h=T_('l09',0,.6);s(pop+'large-in',h,.5);h=T_('l09',1,.2);s(pop+'medium-in',h,.45);h=T_('l09',2,.6);s(pop+'large-in',h,.5)
t=q('next');s(wh+'medium-soft',t,.4);h=T_('end',0,.6);s(pop+'large-in',h,.5);h=T_('end',1,.1);s(pop+'medium-in',h,.45,-.4)
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'large-in',t+.4,.45)
