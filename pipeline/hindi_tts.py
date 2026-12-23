# Rewrites every voice-script word that is in English letters or digits into Devanagari,
# so ElevenLabs reads everything with a natural Hindi accent. Multi-word numbers are joined
# with hyphens so the word count (used for caption timing) stays the same.
import re
M = {
 # numbers
 '1':'एक','2':'दो','3':'तीन','4':'चार','5':'पाँच','6':'छह','9':'नौ','10':'दस','15':'पंद्रह','20':'बीस','23':'तेईस','25':'पच्चीस','26':'छब्बीस',
 '30':'तीस','40':'चालीस','50':'पचास','60':'साठ','70':'सत्तर','80':'अस्सी','99':'निन्यानवे','100':'सौ','175':'एक-सौ-पचहत्तर','280':'दो-सौ-अस्सी',
 '350':'साढ़े-तीन-सौ','900':'नौ-सौ','1,300':'तेरह-सौ','1300':'तेरह-सौ','1986':'उन्नीस-सौ-छियासी','2012':'दो-हज़ार-बारह','2024':'दो-हज़ार-चौबीस',
 '100-0':'सौ-ज़ीरो','1.5':'डेढ़','2D':'टू-डी',
 # names / brands / acronyms
 'AI':'एआई','AlexNet':'एलेक्सनेट','AlphaGo':'अल्फ़ागो','American':'अमेरिकन','ChatGPT':'चैटजीपीटी','Chinchilla':'चिंचिला','DeepMind':'डीपमाइंड',
 'GB':'जीबी','MB':'एमबी','GPT-2':'जीपीटी-टू','GPT-3':'जीपीटी-थ्री','GPT-4':'जीपीटी-फ़ोर','GPU':'जीपीयू','GPUs':'जीपीयूज़','Gmail':'जीमेल','Go':'गो',
 'Google':'गूगल','Gopher':'गोफ़र','Hinton':'हिंटन','ImageNet':'इमेजनेट','Maps':'मैप्स','Nobel':'नोबेल','Rahul':'राहुल','Rumelhart':'रुमेलहार्ट','Williams':'विलियम्स',
 'Day':'डे','Zero':'ज़ीरो','zero':'ज़ीरो',
 # english words, as Indians say them
 'agent':'एजेंट','app':'ऐप','architecture':'आर्किटेक्चर','average':'एवरेज','backpropagation':'बैकप्रोपेगेशन','Backpropagation':'बैकप्रोपेगेशन','backward':'बैकवर्ड',
 'bank':'बैंक','bias':'बायस','Bias':'बायस','billion':'बिलियन','blame':'ब्लेम','blue':'ब्लू','calculus':'कैलकुलस','captain':'कैप्टन','case':'केस','category':'कैटेगरी',
 'Category':'कैटेगरी','chain':'चेन','Chain':'चेन','champion':'चैंपियन','check':'चेक','classification':'क्लासिफ़िकेशन','clustering':'क्लस्टरिंग','coach':'कोच',
 'collection':'कलेक्शन','common':'कॉमन','cross-entropy':'क्रॉस-एंट्रॉपी','customers':'कस्टमर्स','data':'डेटा','Data':'डेटा','dataset':'डेटासेट','datasets':'डेटासेट्स',
 'deep':'डीप','descent':'डिसेंट','Descent':'डिसेंट','dimensions':'डाइमेंशन्स','discount':'डिस्काउंट','dollar':'डॉलर','dot':'डॉट','dots':'डॉट्स','email':'ईमेल',
 'emails':'ईमेल्स','error':'एरर','exam':'एग्ज़ाम','example':'एग्ज़ाम्पल','examples':'एग्ज़ाम्पल्स','face':'फ़ेस','fail':'फ़ेल','famous':'फ़ेमस','Famous':'फ़ेमस',
 'fielder':'फ़ील्डर','Bowler':'बॉलर','Cricket':'क्रिकेट','file':'फ़ाइल','filter':'फ़िल्टर','fit':'फ़िट','formula':'फ़ॉर्मूला','freeze':'फ़्रीज़','function':'फ़ंक्शन',
 'games':'गेम्स','garbage':'गार्बेज','gradient':'ग्रेडिएंट','Gradient':'ग्रेडिएंट','Graph':'ग्राफ़','group':'ग्रुप','groups':'ग्रुप्स','guess':'गेस','idea':'आइडिया',
 'in':'इन','out':'आउट','inference':'इन्फ़रेंस','Inference':'इन्फ़रेंस','input':'इनपुट','Input':'इनपुट','inputs':'इनपुट्स','knob':'नॉब','knobs':'नॉब्स',
 'label':'लेबल','labels':'लेबल्स','layer':'लेयर','layers':'लेयर्स','learning':'लर्निंग','Learning':'लर्निंग','line':'लाइन','Line':'लाइन','lines':'लाइन्स',
 'loss':'लॉस','Loss':'लॉस','match':'मैच','maze':'मेज़','mean':'मीन','megawatt-hour':'मेगावॉट-आवर','memory':'मेमोरी','million':'मिलियन','minimum':'मिनिमम',
 'minus':'माइनस','minute':'मिनट','model':'मॉडल','Model':'मॉडल','models':'मॉडल्स','move':'मूव','network':'नेटवर्क','Neural':'न्यूरल','neurons':'न्यूरॉन्स',
 'noise':'नॉइज़','normal':'नॉर्मल','number':'नंबर','numbers':'नंबर्स','order':'ऑर्डर','output':'आउटपुट','Output':'आउटपुट','overfitting':'ओवरफ़िटिंग',
 'Overfitting':'ओवरफ़िटिंग','pairs':'पेयर्स','paper':'पेपर','papers':'पेपर्स','parameter':'पैरामीटर','parameters':'पैरामीटर्स','pass':'पास','pattern':'पैटर्न',
 'patterns':'पैटर्न्स','payment':'पेमेंट','percent':'परसेंट','perfect':'परफ़ेक्ट','phase':'फ़ेज़','phone':'फ़ोन','Phone':'फ़ोन','photo':'फ़ोटो','photos':'फ़ोटोज़',
 'plus':'प्लस','position':'पोज़िशन','price':'प्राइस','Price':'प्राइस','prize':'प्राइज़','problem':'प्रॉब्लम','rate':'रेट','record':'रिकॉर्ड','regression':'रिग्रेशन',
 'reinforcement':'रीइन्फ़ोर्समेंट','Reinforcement':'रीइन्फ़ोर्समेंट','repeat':'रिपीट','robot':'रोबोट','robots':'रोबोट्स','role':'रोल','row':'रो','rule':'रूल',
 'save':'सेव','score':'स्कोर','second':'सेकंड','set':'सेट','setting':'सेटिंग','shopping':'शॉपिंग','size':'साइज़','Size':'साइज़','Simple':'सिंपल','spam':'स्पैम',
 'Spam':'स्पैम','square':'स्क्वेयर','squared':'स्क्वेयर्ड','steps':'स्टेप्स','supervised':'सुपरवाइज़्ड','Supervised':'सुपरवाइज़्ड','teacher':'टीचर','team':'टीम',
 'test':'टेस्ट','text':'टेक्स्ट','time':'टाइम','traffic':'ट्रैफ़िक','train':'ट्रेन','training':'ट्रेनिंग','Training':'ट्रेनिंग','transactions':'ट्रांज़ैक्शन्स',
 'tries':'ट्राईज़','try':'ट्राई','type':'टाइप','unlock':'अनलॉक','unsupervised':'अनसुपरवाइज़्ड','Unsupervised':'अनसुपरवाइज़्ड','Underfitting':'अंडरफ़िटिंग',
 'update':'अपडेट','use':'यूज़','weekend':'वीकेंड','weight':'वेट','Weight':'वेट','weights':'वेट्स','Weights':'वेट्स','word':'वर्ड','Follow':'फ़ॉलो','Forward':'फ़ॉरवर्ड',
 'Mock':'मॉक',
}
TOK = re.compile(r"[A-Za-z0-9][A-Za-z0-9.,\-]*[A-Za-z0-9]|[A-Za-z0-9]")
def fix(s, miss):
    def rep(m):
        w = m.group(0)
        if w in M: return M[w]
        miss.add(w); return w
    return TOK.sub(rep, s)

def hindi_tts(ep):
    """Safety net before ElevenLabs: rewrite any English-letter/digit word in the voice text into Devanagari.
    Words it doesn't know are left as they are and printed, so they can be added to M."""
    miss = set()
    for l in ep['lines']:
        new = fix(l['tts'], miss)
        if len(new.split()) == len(l['tts'].split()): l['tts'] = new
    if miss: print('[tts] words still in English letters (add to pipeline/hindi_tts.py):', ' '.join(sorted(miss)))
    return ep
