import { GameLevel } from '../../types';

export const HINDI_LEVELS: GameLevel[] = [
  {
    id: 61,
    title: 'बोलना और सुनना',
    type: 'logic',
    theme: 'VOICE',
    description: 'मस्कट के पीछे दोहराएं और मजेदार शब्दों का उच्चारण करें!',
    curriculum: {
      title: 'Listening & Speaking (सुनना और बोलना)',
      skills: ['सही उच्चारण', 'ध्वनि पहचान', 'आत्मविश्वास']
    }
  },
  {
    id: 62,
    title: 'वर्णमाला आकाश',
    type: 'matching',
    theme: 'PLAYGROUND',
    description: 'रंग-बिरंगे गुब्बारे फोड़ें और स्वर-व्यंजन अक्षर पहचानें!',
    curriculum: {
      title: 'Varnamala Recognition (अक्षर पहचान)',
      skills: ['स्वर और व्यंजन', 'अक्षर मिलाना', 'दृश्य पहचान']
    }
  },
  {
    id: 63,
    title: 'ध्वनि एक्सप्रेस',
    type: 'matching',
    theme: 'TRAIN',
    description: 'ध्वनि ट्रेन में वस्तुओं को उनके शुरुआती अक्षरों से मिलाएं!',
    curriculum: {
      title: 'Phonics & Sounds (ध्वनि और उच्चारण)',
      skills: ['शुरुआती आवाजें', 'अक्षर-ध्वनि संबंध', 'सटीक उच्चारण']
    }
  },
  {
    id: 64,
    title: 'जादुई कहानियाँ',
    type: 'sequencing',
    theme: 'FOREST',
    description: 'जादुई किताब के पन्ने पलटें और कहानी को सही क्रम में व्यवस्थित करें!',
    curriculum: {
      title: 'Pre-Reading (पढ़ने की तैयारी)',
      skills: ['कहानी क्रमबद्धता', 'चित्रात्मक कहानी', 'प्रगतिशील पढ़ना']
    }
  },
  {
    id: 65,
    title: 'चमकती रेखाएं',
    type: 'ordering',
    theme: 'SPACE',
    description: 'आकाश में चमकीले तारों को आपस में जोड़कर अक्षर अनुरेखण करें!',
    curriculum: {
      title: 'Pre-Writing (लिखने का अभ्यास)',
      skills: ['अक्षर अनुरेखण', 'उंगली का नियंत्रण', 'आकृतियाँ बनाना']
    }
  },
  {
    id: 66,
    title: 'स्टीकर बगीचा',
    type: 'comparison',
    theme: 'TOYBOX',
    description: 'प्यारे खिलौनों को क्रम में लगाएं और सही डिब्बे में लोड करें!',
    curriculum: {
      title: 'Fine Motor Skills (भौतिक समन्वय)',
      skills: ['स्पर्श सटीकता', 'खींचना और छोड़ना', 'सटीक नियंत्रण']
    }
  }
];

export interface HindiSubmodule {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  badgeColor: string;
  color: string;
  accentColor: string;
  playColor: string;
}

export const HINDI_SUBMODULES: HindiSubmodule[] = [
  {
    id: 'LISTENING_SPEAKING',
    emoji: '🗣️',
    title: 'सुनना और बोलना',
    subtitle: 'Listening & Speaking',
    description: 'मस्कट के साथ बातचीत, प्यारे शब्दों को दोहराने का अभ्यास, और ध्वनि तरंगों के लाइव रंगीन प्रभाव!',
    badge: 'पड़ाव १',
    badgeColor: 'bg-orange-100 text-orange-850 border-orange-200',
    color: 'from-amber-100 via-orange-50 to-orange-150 border-orange-200 text-amber-950 shadow-orange-100/50',
    accentColor: 'text-orange-500 bg-orange-50',
    playColor: 'bg-orange-500 hover:bg-orange-600 shadow-orange-300'
  },
  {
    id: 'VARNAMALA',
    emoji: '🎈',
    title: 'वर्णमाला पहचान',
    subtitle: 'Varnamala & Letters',
    description: 'आसमान में तैरते अक्षरों के गुब्बारे। स्वर (अ, आ, इ) और व्यंजन (क, ख, ग) को पहचानने का अनोखा सफर!',
    badge: 'पड़ाव २',
    badgeColor: 'bg-pink-100 text-pink-850 border-pink-200',
    color: 'from-pink-200 via-rose-50 to-rose-150 border-pink-250 text-pink-950 shadow-pink-100/50',
    accentColor: 'text-rose-500 bg-rose-50',
    playColor: 'bg-pink-500 hover:bg-pink-600 shadow-pink-300'
  },
  {
    id: 'PHONICS',
    emoji: '🚂',
    title: 'ध्वनि और उच्चारण',
    subtitle: 'Phonics & Sounds',
    description: 'शब्दों की पहली आवाज को पहचानें! फलों और खिलौनों को उनकी सही शुरुआती आवाज वाले डिब्बों में लोड करें।',
    badge: 'पड़ाव ३',
    badgeColor: 'bg-yellow-105 text-amber-850 border-yellow-250',
    color: 'from-yellow-200 via-amber-50 to-yellow-150 border-yellow-250 text-amber-955 shadow-yellow-101/50',
    accentColor: 'text-amber-500 bg-amber-50',
    playColor: 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-300'
  },
  {
    id: 'PRE_READING',
    emoji: '📖',
    title: 'कहानियों का सफ़र',
    subtitle: 'Pre-Reading Stories',
    description: 'इमली और गोलू बंदर की सचित्र कहानियों को सही क्रम में लगाकर मजेदार एनीमेशन और ऑडियो चालू करें!',
    badge: 'पड़ाव ४',
    badgeColor: 'bg-emerald-100 text-emerald-850 border-emerald-200',
    color: 'from-emerald-200 via-teal-50 to-green-150 border-emerald-250 text-emerald-950 shadow-emerald-100/50',
    accentColor: 'text-emerald-500 bg-emerald-50',
    playColor: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-300'
  },
  {
    id: 'PRE_WRITING',
    emoji: '✨',
    title: 'अक्षर अनुरेखण',
    subtitle: 'Pre-Writing Trails',
    description: 'चमकते सितारों और जादुई लकीरों के सहारे उंगली घुमाकर सुंदर हिंदी अक्षर और घुमावदार डिजाइन बनाना सीखें!',
    badge: 'पड़ाव ५',
    badgeColor: 'bg-purple-100 text-purple-850 border-purple-200',
    color: 'from-purple-200 via-indigo-50 to-purple-150 border-purple-250 text-purple-950 shadow-purple-101/50',
    accentColor: 'text-purple-500 bg-purple-50',
    playColor: 'bg-purple-500 hover:bg-purple-600 shadow-purple-300'
  },
  {
    id: 'MOTOR_SKILLS',
    emoji: '🧸',
    title: 'स्टीकर और समन्वय',
    subtitle: 'Fine Motor Skills',
    description: 'खिलौनों को छांटना, जानवरों के नन्हें बच्चों को उनकी माँ तक पहुंचाना और सटीक स्पर्श संतुलन का आनंद!',
    badge: 'पड़ाव ६',
    badgeColor: 'bg-sky-100 text-sky-850 border-sky-200',
    color: 'from-sky-200 via-blue-50 to-blue-150 border-sky-250 text-blue-955 shadow-sky-105/50',
    accentColor: 'text-blue-500 bg-blue-50',
    playColor: 'bg-sky-500 hover:bg-sky-600 shadow-sky-300'
  }
];
