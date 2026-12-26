# Loss Function (day 13), made from day-013.json
LINES=[('l00',
  'एआई ने एक घर की प्राइस बोली: पचास लाख। असली प्राइस निकली अस्सी लाख। तो एआई कितना गलत था?',
  'AI KI *PRICE: 50 LAKH | *ASLI: 80 LAKH | KITNA *GALAT?',
  'AI ne ek ghar ki price boli: 50 lakh. Asli price nikli 80 lakh. Toh AI kitna galat tha?'),
 ('welcome', 'स्वागत है डे थर्टीन में, हंड्रेड डेज़ एआई चैलेंज का!', 'SWAGAT HAI *DAY 13 | 100 DAYS *AI CHALLENGE', 'Swagat hai Day 13 mein, 100 Days AI Challenge ka!'),
 ('l02',
  'जो नंबर ये बताता है कि मॉडल कितना गलत है, उसे कहते हैं लॉस। और जो फ़ॉर्मूला उसे निकालता है, वो लॉस फ़ंक्शन।',
  'KITNA *GALAT | KEHTE HAIN *LOSS | *LOSS FUNCTION',
  'Jo number ye batata hai ki model kitna galat hai, use kehte hain loss. Aur jo formula use nikalta hai, woh loss function.'),
 ('l03',
  'सबसे कॉमन तरीका: गलती का स्क्वेयर। गलती तीस, तो लॉस नौ-सौ। गलती सिर्फ़ तीन, तो लॉस नौ। यानी बड़ी गलती की बहुत बड़ी सज़ा।',
  'GALTI KA *SQUARE | GALTI 30 → *900 | GALTI 3 → *9 | BADI *SAZA',
  'Sabse common tareeka: galti ka square. Galti 30, toh loss 900. Galti sirf 3, toh loss 9. Yaani badi galti ki bahut badi saza.'),
 ('l04',
  'ग्राफ़ पे देखो: हर डॉट असली प्राइस है, लाइन मॉडल का गेस। ये लाल लाइन्स हैं गलतियाँ।',
  'HAR *DOT ASLI | LINE = *GUESS | LAAL = *GALTIYAN',
  'Graph pe dekho: har dot asli price hai, line model ka guess. Ye laal lines hain galtiyan.'),
 ('l05',
  'इसको कहते हैं मीन स्क्वेयर्ड एरर। सारे एग्ज़ाम्पल्स की गलतियों के स्क्वेयर का एवरेज।',
  '*MEAN SQUARED ERROR | GALTIYON KA *AVERAGE',
  'Isko kehte hain mean squared error. Saare examples ki galtiyon ke square ka average.'),
 ('l06', 'ट्रेनिंग का पूरा खेल बस इतना है: वेट्स ऐसे बदलो कि लॉस कम हो जाए।', 'TRAINING KA *KHEL | WEIGHTS *BADLO | LOSS *KAM', 'Training ka poora khel bas itna hai: weights aise badlo ki loss kam ho jaaye.'),
 ('l07',
  'हर काम का लॉस अलग होता है। प्राइस जैसे नंबर के लिए स्क्वेयर्ड एरर। स्पैम या नॉर्मल जैसी कैटेगरी के लिए क्रॉस-एंट्रॉपी।',
  'LOSS *ALAG | NUMBER: *SQUARED ERROR | CATEGORY: *CROSS-ENTROPY',
  'Har kaam ka loss alag hota hai. Price jaise number ke liye squared error. Spam ya normal jaise category ke liye cross-entropy.'),
 ('l08', 'और चैटजीपीटी जैसे मॉडल्स? उनका लॉस है: अगला वर्ड कितना गलत गेस किया।', '*CHATGPT JAISE? | AGLA *WORD | KITNA *GALAT', 'Aur ChatGPT jaise models? Unka loss hai: agla word kitna galat guess kiya.'),
 ('l09',
  'तो याद रखो: लॉस एक नंबर है जो बताता है मॉडल कितना गलत है। ट्रेनिंग का मतलब: इस नंबर को नीचे लाना।',
  'LOSS = *GALTI KA NUMBER | NUMBER *NEECHE LAAO',
  'Toh yaad rakho: loss ek number hai jo batata hai model kitna galat hai. Training ka matlab: is number ko neeche laana.'),
 ('end',
  'कल: लॉस को नीचे कैसे लाते हैं? अँधेरे में पहाड़ से उतरने का तरीका: ग्रेडिएंट डिसेंट। फ़ॉलो करो!',
  '*KAL | *PAHAAD SE UTARNA | *GRADIENT DESCENT | *FOLLOW KARO',
  'Kal: loss ko neeche kaise laate hain? Andhere mein pahaad se utarne ka tareeka: Gradient Descent. Follow karo!')]
# what each line says -> build a 3D shot with the same name in shots.js
# l00: AI ne ek ghar ki price boli: 50 lakh. Asli price nikli 80 lakh. Toh AI kitna galat tha?
#    old 2D scene: versus
# welcome: Swagat hai Day 13 mein, 100 Days AI Challenge ka!
#    old 2D scene: welcome
# l02: Jo number ye batata hai ki model kitna galat hai, use kehte hain loss. Aur jo formula use nikalta hai, woh loss function.
#    old 2D scene: board
# l03: Sabse common tareeka: galti ka square. Galti 30, toh loss 900. Galti sirf 3, toh loss 9. Yaani badi galti ki bahut badi saza.
#    old 2D scene: versus
# l04: Graph pe dekho: har dot asli price hai, line model ka guess. Ye laal lines hain galtiyan.
#    old 2D scene: scatter
# l05: Isko kehte hain mean squared error. Saare examples ki galtiyon ke square ka average.
#    old 2D scene: scatter
# l06: Training ka poora khel bas itna hai: weights aise badlo ki loss kam ho jaaye.
#    old 2D scene: graph
# l07: Har kaam ka loss alag hota hai. Price jaise number ke liye squared error. Spam ya normal jaise category ke liye cross-entropy.
#    old 2D scene: versus
# l08: Aur ChatGPT jaise models? Unka loss hai: agla word kitna galat guess kiya.
#    old 2D scene: board
# l09: Toh yaad rakho: loss ek number hai jo batata hai model kitna galat hai. Training ka matlab: is number ko neeche laana.
#    old 2D scene: stick
# end: Kal: loss ko neeche kaise laate hain? Andhere mein pahaad se utarne ka tareeka: Gradient Descent. Follow karo!
#    old 2D scene: endcard, follow
SHOTS=dict(
 l00=[('house',0,0,0),('asli',0,1,-.1),('gap',0,2,-.1)],
 welcome=[('welcome',0,0,0)],
 l02=[('meter',0,0,0),('formula',0,2,-.1)],
 l03=[('square',0,0,0),('sq30',0,1,-.1),('sq3',0,3,-.1),('saza',0,5,-.1)],
 l04=[('graph',0,0,0),('guess',0,1,-.1)],
 l05=[('mse',0,0,0),('avg',0,1,-.1),('avg2',0,1,2.9)],
 l06=[('train',0,0,0)],
 l07=[('alag',0,0,0),('sqerr',0,1,-.1),('xent',0,2,-.1)],
 l08=[('chat',0,0,0),('nextword',0,1,-.1)],
 l09=[('recap',0,0,0),('neeche',0,1,-.1)],
 end=[('next',0,0,0),('pahaad',0,1,-.1),('gd',0,1,3.0),('follow',0,2,-.1)])
BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge='DAY 13 / 100')
COLORS={};LOW=[];COUNTERS=[];TITLES=[]
MUSIC=dict(build='l02',step2='l04',tension='l03',hit=('saza',.4))
FLY=False
