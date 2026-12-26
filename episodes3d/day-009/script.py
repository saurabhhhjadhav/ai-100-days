# Unsupervised Learning (day 9), made from day-009.json
LINES=[('l00',
  'तीन सेकंड में बताओ: इन डॉट्स के कितने ग्रुप हैं? कोई लेबल नहीं, कोई नाम नहीं।',
  '*3 SECOND | KITNE *GROUP? | KOI *LABEL NAHI',
  '3 second mein batao: in dots ke kitne group hain? Koi label nahi, koi naam nahi.'),
 ('welcome', 'वेलकम टू डे नाइन, ऑफ़ द हंड्रेड डेज़ एआई चैलेंज!', 'WELCOME TO *DAY 9 | 100 DAYS *AI CHALLENGE', 'Welcome to Day 9 of the 100 Days AI Challenge!'),
 ('l02',
  'तुमने तुरंत तीन ग्रुप देख लिए ना? बस, यही काम अनसुपरवाइज़्ड लर्निंग करता है।',
  '*TEEN GROUP | YAHI *UNSUPERVISED | LEARNING *KARTA HAI',
  'Tumne turant teen group dekh liye na? Bas, yahi kaam unsupervised learning karta hai.'),
 ('l03',
  'कल हमने देखा सुपरवाइज़्ड लर्निंग, जिसमें हर एग्ज़ाम्पल का जवाब दिया जाता है। यहाँ कोई जवाब नहीं। बस डेटा।',
  'KAL: *SUPERVISED | YAHAN *KOI JAWAB NAHI | BAS *DATA',
  'Kal humne dekha supervised learning, jisme har example ka jawab diya jaata hai. Yahan koi jawab nahi. Bas data.'),
 ('l04',
  'मॉडल खुद ढूंढता है कि कौन से डॉट्स एक जैसे हैं, और उन्हें एक ग्रुप में डाल देता है। इसे कहते हैं क्लस्टरिंग।',
  'MODEL *KHUD | EK *JAISE | EK *GROUP | *CLUSTERING',
  'Model khud dhoondhta hai ki kaun se dots ek jaise hain, aur unhe ek group mein daal deta hai. Isse kehte hain clustering.'),
 ('l05',
  'जैसे कोई शॉपिंग ऐप अपने कस्टमर्स को ग्रुप्स में बाँटता है: रात को ऑर्डर करने वाले, वीकेंड वाले, और डिस्काउंट ढूंढने वाले।',
  'SHOPPING *APP | *CUSTOMERS | *RAAT KO | *WEEKEND | *DISCOUNT',
  'Jaise koi shopping app apne customers ko groups mein baant-ta hai: raat ko order karne wale, weekend wale, aur discount dhoondhne wale.'),
 ('l06',
  'और किसी ने पहले से नहीं बताया था कि ये ग्रुप्स हैं। मॉडल ने डेटा में खुद पैटर्न ढूंढा।',
  'PEHLE SE *NAHI BATAYA | KHUD *PATTERN',
  'Aur kisi ne pehle se nahi bataya tha ki ye groups hain. Model ne data mein khud pattern dhoondha.'),
 ('l07',
  'इसी तरह बैंक अजीब ट्रांज़ैक्शन्स पकड़ते हैं। जो पेमेंट किसी ग्रुप में फ़िट नहीं होती, वो शक के घेरे में।',
  'AJEEB *TRANSACTIONS | GROUP MEIN *FIT NAHI | *SHAK',
  'Isi tarah bank ajeeb transactions pakadte hain. Jo payment kisi group mein fit nahi hoti, woh shak ke ghere mein.'),
 ('l08',
  'तो याद रखो: सुपरवाइज़्ड में जवाब दिए जाते हैं। अनसुपरवाइज़्ड में मॉडल खुद ग्रुप्स ढूंढता है।',
  'SUPERVISED: *JAWAB DIYE | UNSUPERVISED: *KHUD DHOONDHO',
  'Toh yaad rakho: supervised mein jawab diye jaate hain. Unsupervised mein model khud groups dhoondhta hai.'),
 ('end',
  'कल: एआई जो गलती करके सीखता है, इनाम और सज़ा से। रीइन्फ़ोर्समेंट लर्निंग। फ़ॉलो करो!',
  '*KAL | INAAM AUR *SAZA | *REINFORCEMENT | *FOLLOW KARO',
  'Kal: AI jo galti karke seekhta hai, inaam aur saza se. Reinforcement Learning. Follow karo!')]
# what each line says -> build a 3D shot with the same name in shots.js
# l00: 3 second mein batao: in dots ke kitne group hain? Koi label nahi, koi naam nahi.
#    old 2D scene: scatter
# welcome: Welcome to Day 9 of the 100 Days AI Challenge!
#    old 2D scene: welcome
# l02: Tumne turant teen group dekh liye na? Bas, yahi kaam unsupervised learning karta hai.
#    old 2D scene: scatter
# l03: Kal humne dekha supervised learning, jisme har example ka jawab diya jaata hai. Yahan koi jawab nahi. Bas data.
#    old 2D scene: versus
# l04: Model khud dhoondhta hai ki kaun se dots ek jaise hain, aur unhe ek group mein daal deta hai. Isse kehte hain clustering.
#    old 2D scene: scatter
# l05: Jaise koi shopping app apne customers ko groups mein baant-ta hai: raat ko order karne wale, weekend wale, aur discount dhoondhne wale.
#    old 2D scene: scatter
# l06: Aur kisi ne pehle se nahi bataya tha ki ye groups hain. Model ne data mein khud pattern dhoondha.
#    old 2D scene: stick
# l07: Isi tarah bank ajeeb transactions pakadte hain. Jo payment kisi group mein fit nahi hoti, woh shak ke ghere mein.
#    old 2D scene: scatter
# l08: Toh yaad rakho: supervised mein jawab diye jaate hain. Unsupervised mein model khud groups dhoondhta hai.
#    old 2D scene: versus
# end: Kal: AI jo galti karke seekhta hai, inaam aur saza se. Reinforcement Learning. Follow karo!
#    old 2D scene: endcard, follow
SHOTS=dict(
 l00=[('stopwatch',0,0,0),('cloud',0,0,1.6),('nolabel',0,1,-.1)],
 welcome=[('welcome',0,0,0)],
 l02=[('teen',0,0,0),('unsup',0,2,-.1)],
 l03=[('photos',0,0,0),('answerkey',0,1,-.1),('nojawab',0,2,-.1)],
 l04=[('beacons',0,0,0),('group',0,1,-.1),('clustering',0,2,-.1)],
 l05=[('shopapp',0,0,0),('raat',0,0,3.0),('weekend',0,1,-.1),('discount',0,2,-.1)],
 l06=[('koinahi',0,0,0),('lens',0,1,-.1)],
 l07=[('card',0,0,0),('odd',0,1,-.1),('shak',0,2,-.1)],
 l08=[('leftb',0,0,0),('rightb',0,1,-.1)],
 end=[('trophy',0,0,0),('inaam',0,1,-.1),('follow',0,3,-.1)])
BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge='DAY 9 / 100')
COLORS={};LOW=[];COUNTERS=[];TITLES=[]
MUSIC=dict(build='l02',step2='l04',tension='l07',hit=('shak',.6))
FLY=False
