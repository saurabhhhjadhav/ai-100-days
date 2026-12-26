T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('stopwatch');s(bb+'medium',.05,.9);[s('interface/click-mouse-medium',t+i*.66,.55) for i in range(3)]
t=q('cloud');[s(pop+'small-in',t+.05+k*.02*3,.16,(-1)**k*.4,rate=.9+.01*k) for k in range(0,36,3)]
h=T_('l00',1,.15);[s(pop+'medium-in',h+i*.12,.4,(i-1)*.3) for i in range(3)]
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'medium-in',t+.4,.5);s(im+'medium-soft',t+.9,.5)
h=T_('l02',0,.5);[s(pop+'medium-in',h+i*.2,.45,(i-1)*.3,rate=.9+.1*i) for i in range(3)];s('data/data-number-land',h+.5,.5)
h=T_('l02',2,.45);s(wh+'fast-medium',h-.14,.6);s(im+'deep-firm',h,.9);s(bb+'medium',h,.6)
t=q('photos');[s('foley/foley-fabric-slide',t+.05+i*.08,.3,(i-1.5)*.3,rate=1.3) for i in range(4)];h=T_('l03',0,.45);[s(pop+'small-in',h+i*.15,.35,(i-1.5)*.3) for i in range(4)]
h=T_('l03',1,.5);s(pop+'medium-in',h,.45);h=T_('l03',2,.15);s(wh+'medium-hard',h,.5);s(bb+'medium',h+.1,.5);s('data/data-bar-grow',h+.4,.4)
t=q('beacons');[s(pop+'medium-in',t+.1+i*.15,.4,(i-1)*.4) for i in range(3)];s(me+'slider-heavy',t+.6,.35,lp=3000);s(me+'slider-heavy',t+2.2,.35,lp=3000)
h=T_('l04',1,.3);s(wh+'slow-medium',h,.45);[s(pop+'small-in',h+k*.02,.15,(-1)**k*.4) for k in range(0,36,3)]
h=T_('l04',2,.3);s(im+'deep-firm',h,.8);s(pop+'medium-in',h+.03,.5)
t=q('shopapp');s('interface/click-mouse-soft',t+.2,.4);[s(pop+'small-in',t+.6+k*.12,.2,((k%3)-1)*.5,rate=.9+.02*k) for k in range(18)]
t=q('raat');s(wh+'slow-soft',t,.35);h=T_('l05',0,.75);s(pop+'medium-in',h,.5,.3)
t=q('weekend');s('foley/foley-fabric-slide',t+.05,.4);h=T_('l05',1,.25);s(pop+'medium-in',h,.5);t=q('discount');s(wh+'medium-soft',t,.35);h=T_('l05',2,.45);s(pop+'medium-in',h,.5)
h=T_('l06',0,.35);[s(pop+'medium-in',h+i*.12,.4,(i-1)*.3) for i in range(3)]
t=q('lens');s(wh+'slow-medium',t+.2,.4);s(wh+'slow-medium',t+1.6,.4);h=T_('l06',1,.5);s(im+'medium-soft',h,.6);s(pop+'medium-in',h+.03,.5)
t=q('card');s('foley/foley-fabric-slide',t+.1,.4);[s(pop+'small-in',t+.4+k*.07,.18,(-1)**k*.3) for k in range(0,26,2)];s(pop+'medium-in',t+1.2,.4)
h=T_('l07',1,.3);s(wh+'medium-hard',h,.55,.4);s(im+'medium-soft',h+.6,.6,.4)
h=T_('l07',2,.15);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4200);s(bb+'strong',h+.02,.8)
t=q('leftb');s(pop+'medium-in',t+.1,.45,-.3);t=q('rightb');s(pop+'medium-in',t+.15,.45,.3);h=T_('l08',1,.5);[s(pop+'medium-in',h+i*.2,.45,(i-1)*.3) for i in range(3)]
t=q('trophy');s(wh+'medium-soft',t,.4);s(pop+'medium-in',t+.15,.45);h=T_('end',1,.05);s('data/data-number-land',h,.6,-.4);h=T_('end',1,.6);s(im+'medium-soft',h,.6,.4)
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'medium-in',t+.4,.45)
