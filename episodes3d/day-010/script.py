# Reinforcement Learning (day 10), made from day-010.json
LINES=[('l00',
  'अल्फ़ागो ज़ीरो को किसी इंसान ने गो का एक भी मूव नहीं सिखाया। फिर भी तीन दिन में उसने पुराने चैंपियन एआई को सौ-ज़ीरो से हरा दिया।',
  '*ALPHAGO ZERO | EK BHI *MOVE NAHI | TEEN *DIN | *100-0',
  'AlphaGo Zero ko kisi insaan ne Go ka ek bhi move nahi sikhaya. Phir bhi teen din mein usne purane champion AI ko 100-0 se hara diya.'),
 ('welcome', 'स्वागत है डे टेन में, हंड्रेड डेज़ एआई चैलेंज का!', 'SWAGAT HAI *DAY 10 | 100 DAYS *AI CHALLENGE', 'Swagat hai Day 10 mein, 100 Days AI Challenge ka!'),
 ('l02',
  'तो सीखा कैसे? खुद से लाखों गेम्स खेल कर। जीता तो इनाम, हारा तो सज़ा।',
  'SEEKHA *KAISE? | LAAKHON *GAMES | JEETA: *INAAM | HAARA: *SAZA',
  'Toh seekha kaise? Khud se laakhon games khel kar. Jeeta toh inaam, haara toh saza.'),
 ('l03',
  'इसे कहते हैं रीइन्फ़ोर्समेंट लर्निंग। ना एग्ज़ाम्पल्स, ना जवाब। बस एक एजेंट, एक दुनिया, और स्कोर।',
  '*REINFORCEMENT | NA *JAWAB | EK *AGENT | AUR *SCORE',
  'Isse kehte hain reinforcement learning. Na examples, na jawab. Bas ek agent, ek duniya, aur score.'),
 ('l04',
  'सोचो एक बॉल एक मेज़ में है। पहली बार वो सीधा गड्ढे में गिरा: माइनस दस।',
  'EK *BALL | *MAZE MEIN | *GADDHE MEIN | MINUS *10',
  'Socho ek ball ek maze mein hai. Pehli baar woh seedha gaddhe mein gira: minus 10.'),
 ('l05',
  'दूसरी बार थोड़ा आगे गया। तीसरी बार, और आगे। हर गलती से वो सीख रहा है कि कौनसा रास्ता अच्छा है।',
  '*DOOSRI BAAR | *TEESRI BAAR | HAR *GALTI SE | ACHHA *RAASTA',
  'Doosri baar thoda aage gaya. Teesri baar, aur aage. Har galti se woh seekh raha hai ki kaunsa raasta achha hai.'),
 ('l06',
  'और हज़ारों ट्राईज़ के बाद, वो सीधा ख़ज़ाने तक पहुँचता है। बिना किसी के बताए।',
  'HAZAARON *TRIES | SEEDHA *KHAZANE TAK | BINA *BATAYE',
  'Aur hazaaron tries ke baad, woh seedha khazane tak pahunchta hai. Bina kisi ke bataye.'),
 ('l07',
  'यही तरीका रोबोट्स को चलना सिखाता है, गेम्स जितवाता है, और चैटजीपीटी को भी बेहतर बनाता है, जब इंसान उसके जवाबों को रेट करते हैं।',
  '*ROBOTS CHALNA | *GAMES | *CHATGPT BHI | JAWABON KO *RATE',
  'Yahi tareeka robots ko chalna sikhata hai, games jitwata hai, aur ChatGPT ko bhi behtar banata hai, jab insaan uske jawabon ko rate karte hain.'),
 ('l08',
  'तो याद रखो: रीइन्फ़ोर्समेंट लर्निंग मतलब ट्राई करो, स्कोर देखो, और बेहतर हो जाओ। बिल्कुल तुम्हारी तरह।',
  'TRY *KARO | SCORE *DEKHO | *BEHTAR HO JAO | BILKUL *TUMHARI TARAH',
  'Toh yaad rakho: reinforcement learning matlab try karo, score dekho, aur behtar ho jao. Bilkul tumhari tarah.'),
 ('end', 'कल: आख़िर ये मॉडल होता क्या है? एक फ़ाइल? एक दिमाग? फ़ॉलो करो!', '*KAL | MODEL HOTA *KYA HAI? | *FOLLOW KARO', 'Kal: aakhir ye model hota kya hai? Ek file? Ek dimaag? Follow karo!')]
# what each line says -> build a 3D shot with the same name in shots.js
# l00: AlphaGo Zero ko kisi insaan ne Go ka ek bhi move nahi sikhaya. Phir bhi teen din mein usne purane champion AI ko 100-0 se hara diya.
#    old 2D scene: versus
# welcome: Swagat hai Day 10 mein, 100 Days AI Challenge ka!
#    old 2D scene: welcome
# l02: Toh seekha kaise? Khud se laakhon games khel kar. Jeeta toh inaam, haara toh saza.
#    old 2D scene: loop
# l03: Isse kehte hain reinforcement learning. Na examples, na jawab. Bas ek agent, ek duniya, aur score.
#    old 2D scene: gridworld
# l04: Socho ek ball ek maze mein hai. Pehli baar woh seedha gaddhe mein gira: minus 10.
#    old 2D scene: gridworld
# l05: Doosri baar thoda aage gaya. Teesri baar, aur aage. Har galti se woh seekh raha hai ki kaunsa raasta achha hai.
#    old 2D scene: gridworld
# l06: Aur hazaaron tries ke baad, woh seedha khazane tak pahunchta hai. Bina kisi ke bataye.
#    old 2D scene: gridworld
# l07: Yahi tareeka robots ko chalna sikhata hai, games jitwata hai, aur ChatGPT ko bhi behtar banata hai, jab insaan uske jawabon ko rate karte hain.
#    old 2D scene: stick
# l08: Toh yaad rakho: reinforcement learning matlab try karo, score dekho, aur behtar ho jao. Bilkul tumhari tarah.
#    old 2D scene: stick
# end: Kal: aakhir ye model hota kya hai? Ek file? Ek dimaag? Follow karo!
#    old 2D scene: endcard, follow
SHOTS=dict(
 l00=[('goboard',0,0,0),('stones',0,0,2.7),('score100',0,1,-.1),('hundred',0,1,2.3)],
 welcome=[('welcome',0,0,0)],
 l02=[('selfplay',0,0,0),('inaam',0,2,-.1)],
 l03=[('rl',0,0,0),('nojawab',0,1,-.1),('world',0,3,-.1)],
 l04=[('maze',0,0,0),('pit',0,1,-.1)],
 l05=[('try2',0,0,0),('try3',0,1,-.1),('path',0,3,-.1)],
 l06=[('hazaar',0,0,0),('treasure',0,1,-.1)],
 l07=[('arm',0,0,0),('games',0,1,-.1),('chat',0,2,-.1),('rate',0,3,-.1)],
 l08=[('loop',0,0,0),('loop2',0,2,-.1)],
 end=[('next',0,0,0),('follow',0,3,-.1)])
BRAND=dict(top='100 DAYS',bottom='AI CHALLENGE',button='+ FOLLOW',bottomSize=112,badge='DAY 10 / 100')
COLORS={};LOW=[];COUNTERS=[];TITLES=[]
MUSIC=dict(build='l02',step2='l04',tension='l05',hit=('treasure',1.0))
FLY=False
