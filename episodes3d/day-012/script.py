# Parameters & Weights (day 12), made from day-012.json
LINES=[('l00',
  'एक-सौ-पचहत्तर बिलियन! जीपीटी-थ्री के अंदर इतने छोटे नॉब्स हैं, और हर नॉब बस एक नंबर है।',
  '*175 BILLION! | CHHOTE *KNOBS | HAR KNOB *NUMBER',
  '175 billion! GPT-3 ke andar itne chhote knobs hain, aur har knob bas ek number hai.'),
 ('welcome', 'वेलकम टू डे ट्वेल्व, ऑफ़ द हंड्रेड डेज़ एआई चैलेंज!', 'WELCOME TO *DAY 12 | 100 DAYS *AI CHALLENGE', 'Welcome to Day 12 of the 100 Days AI Challenge!'),
 ('l02',
  'इन्हें कहते हैं पैरामीटर्स। एक पैरामीटर यानी मॉडल की एक सेटिंग, जो ट्रेनिंग में सेट होती है।',
  '*PARAMETERS | EK *SETTING | TRAINING MEIN *SET',
  'Inhe kehte hain parameters. Ek parameter yaani model ki ek setting, jo training mein set hoti hai.'),
 ('l03',
  'दो तरह के पैरामीटर्स होते हैं: वेट्स और बायस। डे पाँच याद है? धूप प्लस दो, एग्ज़ाम माइनस छह। वही वेट्स थे।',
  '*WEIGHTS AUR BIAS | DAY 5 *YAAD? | DHOOP *+2 | EXAM *-6',
  'Do tarah ke parameters hote hain: weights aur bias. Day 5 yaad hai? Dhoop plus 2, exam minus 6. Wahi weights the.'),
 ('l04',
  'वेट बताता है कौनसा इनपुट कितना ज़रूरी है। बायस बताता है शुरुआत कहाँ से करनी है।',
  'WEIGHT: *KITNA ZAROORI | BIAS: *SHURUAAT',
  'Weight batata hai kaunsa input kitna zaroori hai. Bias batata hai shuruaat kahan se karni hai.'),
 ('l05',
  'अब गिनती करो। एक छोटे नेटवर्क में चार इनपुट्स, पाँच न्यूरॉन्स: बीस वेट्स और पाँच बायस। यानी पच्चीस पैरामीटर्स।',
  '*GINTI KARO | 4 INPUTS, *5 NEURONS | *20 WEIGHTS + 5 | *25 PARAMETERS',
  'Ab ginti karo. Ek chhote network mein 4 inputs, 5 neurons: 20 weights aur 5 bias. Yaani 25 parameters.'),
 ('l06',
  'अब यही गिनती लाखों न्यूरॉन्स और सैकड़ों लेयर्स पे करो। जीपीटी-टू में डेढ़ बिलियन पैरामीटर्स थे। जीपीटी-थ्री में एक-सौ-पचहत्तर बिलियन।',
  'LAKHON *NEURONS | GPT-2: *1.5 BILLION | GPT-3: *175 BILLION',
  'Ab yahi ginti lakhon neurons aur saikdon layers pe karo. GPT-2 mein 1.5 billion parameters the. GPT-3 mein 175 billion.'),
 ('l07',
  'ज़्यादा पैरामीटर्स मतलब मॉडल ज़्यादा पैटर्न्स याद रख सकता है। पर साथ में ज़्यादा मेमोरी, ज़्यादा जीपीयू, और ज़्यादा बिजली।',
  'ZYADA *PATTERNS | ZYADA *MEMORY | ZYADA *GPU | ZYADA *BIJLI',
  'Zyada parameters matlab model zyada patterns yaad rakh sakta hai. Par saath mein zyada memory, zyada GPU, aur zyada bijli.'),
 ('l08',
  'लेकिन सिर्फ़ साइज़ से कुछ नहीं होता। डीपमाइंड का सत्तर बिलियन वाला चिंचिला, दो-सौ-अस्सी बिलियन वाले गोफ़र से बेहतर निकला, क्योंकि उसने ज़्यादा डेटा पढ़ा।',
  'SIRF *SIZE NAHI | *CHINCHILLA: 70B | *GOPHER: 280B | ZYADA *DATA',
  'Lekin sirf size se kuch nahi hota. DeepMind ka 70 billion wala Chinchilla, 280 billion wale Gopher se behtar nikla, kyunki usne zyada data padha.'),
 ('l09',
  'तो याद रखो: पैरामीटर्स मॉडल के सीखे हुए नंबर्स हैं। वेट्स और बायस। इनकी गिनती बताती है मॉडल कितना बड़ा है।',
  'SEEKHE HUE *NUMBERS | WEIGHTS AUR *BIAS | KITNA *BADA',
  'Toh yaad rakho: parameters model ke seekhe hue numbers hain. Weights aur bias. Inki ginti batati hai model kitna bada hai.'),
 ('end',
  'कल: मॉडल को कैसे पता चलता है कि वो कितना गलत है? लॉस फ़ंक्शन। फ़ॉलो करो!',
  '*KAL | KITNA *GALAT? | *LOSS FUNCTION | *FOLLOW KARO',
  'Kal: model ko kaise pata chalta hai ki woh kitna galat hai? Loss function. Follow karo!')]
# what each line says -> build a 3D shot with the same name in shots.js
# l00: 175 billion! GPT-3 ke andar itne chhote knobs hain, aur har knob bas ek number hai.
#    old 2D scene: knobs
# welcome: Welcome to Day 12 of the 100 Days AI Challenge!
#    old 2D scene: welcome
# l02: Inhe kehte hain parameters. Ek parameter yaani model ki ek setting, jo training mein set hoti hai.
#    old 2D scene: knobs
# l03: Do tarah ke parameters hote hain: weights aur bias. Day 5 yaad hai? Dhoop plus 2, exam minus 6. Wahi weights the.
#    old 2D scene: neuron
# l04: Weight batata hai kaunsa input kitna zaroori hai. Bias batata hai shuruaat kahan se karni hai.
#    old 2D scene: neuron
# l05: Ab ginti karo. Ek chhote network mein 4 inputs, 5 neurons: 20 weights aur 5 bias. Yaani 25 parameters.
#    old 2D scene: netdiagram
# l06: Ab yahi ginti lakhon neurons aur saikdon layers pe karo. GPT-2 mein 1.5 billion parameters the. GPT-3 mein 175 billion.
#    old 2D scene: graph
# l07: Zyada parameters matlab model zyada patterns yaad rakh sakta hai. Par saath mein zyada memory, zyada GPU, aur zyada bijli.
#    old 2D scene: netdiagram, stick
# l08: Lekin sirf size se kuch nahi hota. DeepMind ka 70 billion wala Chinchilla, 280 billion wale Gopher se behtar nikla, kyunki usne zyada data padha.
#    old 2D scene: versus
# l09: Toh yaad rakho: parameters model ke seekhe hue numbers hain. Weights aur bias. Inki ginti batati hai model kitna bada hai.
#    old 2D scene: stick
# end: Kal: model ko kaise pata chalta hai ki woh kitna galat hai? Loss function. Follow karo!
#    old 2D scene: endcard, follow
SHOTS=dict(
 l00=[('knobs',0,0,0),('grid',0,1,-.1),('knobnum',0,2,-.1)],
 welcome=[('welcome',0,0,0)],
 l02=[('params',0,0,0),('setting',0,1,-.1),('training',0,2,-.1)],
 l03=[('wb',0,0,0),('day5',0,1,-.1),('w26',0,2,-.1)],
 l04=[('weight',0,0,0),('bias',0,1,-.1)],
 l05=[('ginti',0,0,0),('net45',0,1,-.1),('count20',0,2,-.1),('p25',0,3,-.1)],
 l06=[('scale',0,0,0),('gpt2',0,1,-.1),('gpt3',0,2,-.1)],
 l07=[('patterns',0,0,0),('cost',0,1,-.1)],
 l08=[('sizeonly',0,0,0),('chin',0,1,-.1),('gopher',0,2,-.1),('data',0,3,-.1)],
 l09=[('recap',0,0,0),('recap2',0,2,-.1)],
 end=[('next',0,0,0),('follow',0,2,-.1)])
BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge='DAY 12 / 100')
COLORS={};LOW=[];COUNTERS=[];TITLES=[]
MUSIC=dict(build='l02',step2='l05',tension='l06',hit=('gpt2',2.0))
FLY=False
