# What is a Model? (day 11), made from day-011.json
LINES=[('l00', 'गूगल मैप्स ने तुम्हें बताया: तेईस मिनट लगेंगे। पर ये नंबर आया कहाँ से?', 'GOOGLE *MAPS | *23 MINUTE | AAYA *KAHAN SE?', 'Google Maps ne tumhe bataya: 23 minute lagenge. Par ye number aaya kahan se?'),
 ('welcome', 'ये है डे इलेवन, हंड्रेड डेज़ एआई चैलेंज का!', 'YEH HAI *DAY 11 | 100 DAYS *AI CHALLENGE', 'Yeh hai Day 11, 100 Days AI Challenge ka!'),
 ('l02',
  'एक मॉडल से। और मॉडल कुछ और नहीं, बस एक फ़ंक्शन है: इनपुट दो, आउटपुट लो।',
  'EK *MODEL | BAS EK *FUNCTION | *INPUT DO | *OUTPUT LO',
  'Ek model se. Aur model kuch aur nahi, bas ek function hai: input do, output lo.'),
 ('l03',
  'मैप्स के केस में इनपुट है: कौनसा रास्ता, कितना ट्रैफ़िक, कौनसा टाइम। आउटपुट: तेईस मिनट।',
  'INPUT: *RAASTA | *TRAFFIC | *TIME | OUTPUT: *23 MIN',
  'Maps ke case mein input hai: kaunsa raasta, kitna traffic, kaunsa time. Output: 23 minute.'),
 ('l04',
  'अंदर क्या है? वो नंबर्स, जो ट्रेनिंग में सीखे गए। यानी वेट्स। मॉडल की फ़ाइल में बस यही नंबर्स सेव होते हैं।',
  'ANDAR *KYA HAI? | *NUMBERS | YAANI *WEIGHTS | FILE MEIN *SAVE',
  'Andar kya hai? Woh numbers, jo training mein seekhe gaye. Yaani weights. Model ki file mein bas yahi numbers save hote hain.'),
 ('l05',
  'इसीलिए कहते हैं: मॉडल यानी आर्किटेक्चर प्लस वेट्स। ढाँचा, और उसमें भरे हुए नंबर्स।',
  '*ARCHITECTURE | PLUS *WEIGHTS | *DHAANCHA + NUMBERS',
  'Isiliye kehte hain: model yaani architecture plus weights. Dhaancha, aur usme bhare hue numbers.'),
 ('l06', 'एक मॉडल एक ही काम सीखता है। स्पैम पकड़ने वाला मॉडल ट्रैफ़िक नहीं बता सकता।', 'EK HI *KAAM | SPAM *MODEL | TRAFFIC *NAHI', 'Ek model ek hi kaam seekhta hai. Spam pakadne wala model traffic nahi bata sakta.'),
 ('l07',
  'साइज़ में भी बड़ा फ़र्क है। फ़ोन का मॉडल कुछ एमबी का होता है, पर जीपीटी-थ्री के एक-सौ-पचहत्तर बिलियन वेट्स की फ़ाइल लगभग साढ़े-तीन-सौ जीबी की है।',
  'BADA *FARAK | PHONE: *KUCH MB | GPT-3: *350 GB',
  'Size mein bhi bada farak hai. Phone ka model kuch MB ka hota hai, par GPT-3 ke 175 billion weights ki file lagbhag 350 GB ki hai.'),
 ('l08',
  "तो अगली बार कोई बोले 'एआई मॉडल', समझ जाना: एक फ़ंक्शन, जिसके अंदर सीखे हुए नंबर्स हैं।",
  'AGLI *BAAR | EK *FUNCTION | SEEKHE HUE *NUMBERS',
  "Toh agli baar koi bole 'AI model', samajh jaana: ek function, jiske andar seekhe hue numbers hain."),
 ('end',
  'कल: इन नंबर्स को कहते हैं पैरामीटर्स। इनकी गिनती से पता चलता है मॉडल कितना बड़ा है। फ़ॉलो करो!',
  '*KAL | *PARAMETERS | KITNA *BADA | *FOLLOW KARO',
  'Kal: in numbers ko kehte hain parameters. Inki ginti se pata chalta hai model kitna bada hai. Follow karo!')]
# what each line says -> build a 3D shot with the same name in shots.js
# l00: Google Maps ne tumhe bataya: 23 minute lagenge. Par ye number aaya kahan se?
#    old 2D scene: route
# welcome: Yeh hai Day 11, 100 Days AI Challenge ka!
#    old 2D scene: welcome
# l02: Ek model se. Aur model kuch aur nahi, bas ek function hai: input do, output lo.
#    old 2D scene: pipe
# l03: Maps ke case mein input hai: kaunsa raasta, kitna traffic, kaunsa time. Output: 23 minute.
#    old 2D scene: pipe
# l04: Andar kya hai? Woh numbers, jo training mein seekhe gaye. Yaani weights. Model ki file mein bas yahi numbers save hote hain.
#    old 2D scene: board
# l05: Isiliye kehte hain: model yaani architecture plus weights. Dhaancha, aur usme bhare hue numbers.
#    old 2D scene: netdiagram
# l06: Ek model ek hi kaam seekhta hai. Spam pakadne wala model traffic nahi bata sakta.
#    old 2D scene: versus
# l07: Size mein bhi bada farak hai. Phone ka model kuch MB ka hota hai, par GPT-3 ke 175 billion weights ki file lagbhag 350 GB ki hai.
#    old 2D scene: stack
# l08: Toh agli baar koi bole 'AI model', samajh jaana: ek function, jiske andar seekhe hue numbers hain.
#    old 2D scene: stick
# end: Kal: in numbers ko kehte hain parameters. Inki ginti se pata chalta hai model kitna bada hai. Follow karo!
#    old 2D scene: endcard, follow
SHOTS=dict(
 l00=[('mapcity',0,0,0),('kahan',0,0,2.9)],
 welcome=[('welcome',0,0,0)],
 l02=[('modelbox',0,0,0),('function',0,2,-.1)],
 l03=[('inputs',0,0,0),('output23',0,3,-.1)],
 l04=[('inside',0,0,0),('numbers',0,2,-.1),('weights',0,3,-.1),('file',0,4,-.1)],
 l05=[('arch',0,0,0),('filled',0,1,-.1)],
 l06=[('onejob',0,0,0),('spamtraffic',0,1,-.1)],
 l07=[('size',0,0,0),('phone',0,1,-.1),('gpt3',0,2,-.1)],
 l08=[('recap',0,0,0),('recap2',0,2,-.1)],
 end=[('next',0,0,0),('ginti',0,1,-.1),('follow',0,2,-.1)])
BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge='DAY 11 / 100')
COLORS={};LOW=[];COUNTERS=[];TITLES=[]
MUSIC=dict(build='l02',step2='l04',tension='l07',hit=('gpt3',1.0))
FLY=False
