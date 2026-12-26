T_=lambda l,c,p=0:C(l,c)+(C(l,c,'b')-C(l,c))*p
t=q('dimaag');s(bb+'medium',.05,.9);s(wh+'slow-soft',.5,.4);[s('foley/foley-fabric-slide',t+.25+k*.30,.34,(-1)**k*.4,rate=1.25+.05*(k%3)) for k in range(10)]
def stamped(h,good):
    s(wh+'fast-medium',h-.12,.6);s(im+'deep-firm',h,1.0);s(me+'lock-heavy',h+.01,.6);s(bb+('medium' if good else 'strong'),h+.02,.6);s(pop+'large-in',h+.05,.45)
stamped(T_('l00',1,.34),True);stamped(T_('l00',3,-.2),False)
t=q('copy');s(me+'slider-heavy',t+.45,.4,lp=3200);s(me+'slider-heavy',t+1.4,.4,lp=3200);[s('foley/foley-fabric-slide',t+.3+k*.27,.4,.1,rate=1.4) for k in range(7)]
t=q('aichip');s(wh+'medium-soft',t+.2,.5);s('data/data-countup-long',t+.2,.24,at='start',rate=.8);[s(pop+'small-in',t+.5+k*.18,.3,(-1)**k*.3,rate=.9+.03*k) for k in range(7)]
h=q('naam')+.36;s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
t=q('coaster');s(wh+'slow-medium',t+.6,.5);s(wh+'medium-medium',t+1.4,.5);[s(pop+'medium-in',t+.12+k*.27,.5,(-1)**k*.25,rate=.8+.07*k) for k in range(7)]
h=T_('l04',1,.5);s(im+'medium-soft',h,.7);s('data/data-number-land',h,.8);s(pop+'large-in',h+.03,.6);s(wh+'slow-soft',h+.9,.45)
h=T_('l05',0,.62);s(wh+'medium-hard',h-.2,.6);s(im+'deep-firm',h,.9);s(pop+'large-in',h+.05,.6);h=T_('l05',1,.42);s(wh+'medium-medium',h-.55,.55);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4200);s(bb+'strong',h+.02,.8);s(me+'latch-light',h+.12,.5)
h=T_('l05',2,.35);s('data/data-bar-grow',h+.3,.45);s(pop+'medium-in',h+.35,.5,-.3);h=T_('l05',3,0);s('data/data-bar-grow',h+.4,.5,rate=.8);s(bb+'medium',h+.1,.7);s(pop+'medium-in',h+.5,.5,.3)
# ---- new shots for the full episode ----
t=q('welcome');s(wh+'medium-soft',t+.1,.5);s(me+'slider-heavy',t+.2,.35,lp=3200);s(pop+'large-in',t+.55,.55);s(im+'medium-soft',t+.9,.5)
t=q('seedhi');[s(pop+'small-in',t+k*.05,.22,(-1)**k*.3,rate=.9+.04*k) for k in range(9)];h=T_('l03',1,.15);s('data/data-bar-grow',h,.5);s(wh+'medium-soft',h,.4);s(pop+'medium-in',h+.7,.45)
h=T_('l03',2,.25);[s(pop+'small-in',h+k*.05,.25,(-1)**k*.3,rate=1.2) for k in range(9)];h=T_('l03',3,.4);s('data/data-number-land',h,.6);s(bb+'medium',h,.5)
h=T_('l06',0,.55);s(wh+'slow-medium',h,.5);[s(pop+'small-in',h+.6+k*.06,.22,(-1)**k*.4,rate=.85+.02*k) for k in range(12)];s(im+'medium-soft',h+1.3,.5);h=T_('l06',1,.1);s('data/data-countup-long',h,.22,at='start')
h=T_('l06',2,.35);s(wh+'medium-medium',h,.5);[s(pop+'medium-in',h+.55+k*.12,.35,.3) for k in range(6)];h=T_('l06',3,.3);s(pop+'large-in',h,.45);s(me+'latch-light',h+.05,.4)
stamped(T_('l07',0,.28),True);stamped(T_('l07',0,.82),False)
h=T_('l07',1,.75);s(wh+'fast-medium',h-.14,.7);s('cinematic-hits/cinematic-slam-big',h,1.0,lp=4000);s(bb+'strong',h,.8)
h=T_('l08',1,.05);s(wh+'slow-soft',h,.4);[s(pop+'small-in',h+.1+k*.035,.2,(-1)**k*.4,rate=.8+.015*k) for k in range(30)]
t=q('small');s(wh+'fast-medium',t+.1,.5);s(pop+'medium-in',t+.4,.5);s(me+'latch-light',t+.6,.4)
t=q('stop');s('data/data-bar-grow',t+.1,.4);h=T_('l08',3,.45);s(im+'deep-firm',h,.9);s(me+'lock-heavy',h+.02,.6);s(bb+'medium',h,.6)
t=q('pattern');s(wh+'medium-soft',t+.1,.4);h=T_('l09',0,.75);s(wh+'slow-medium',h,.5);h=T_('l09',1,.1);s('data/data-number-land',h,.7);s(bb+'medium',h,.6)
h=T_('l09',2,.3);[s(pop+'medium-in',h+.4+k*.35,.5,(k-1)*.3,rate=1+.1*k) for k in range(3)]
t=q('follow');s(wh+'medium-soft',t,.4);s(pop+'large-in',t+.4,.45)
