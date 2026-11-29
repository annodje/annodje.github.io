/* assistant.js — مساعد أولياء الأمور | Parents helper — Institution Annodje
   Local FAQ helper. Answers and fallbacks from the school's own knowledge base (2026-11-29).
   No external service, no keys, no data leaves the browser. */
(function () {
  "use strict";

  var WA = "https://wa.me/212671979707";
  var WA_APPT = "https://wa.me/212671979707?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C+%D8%A3%D8%B1%D9%8A%D8%AF+%D8%AD%D8%AC%D8%B2+%D9%85%D9%88%D8%B9%D8%AF+%D9%84%D8%B2%D9%8A%D8%A7%D8%B1%D8%A9+%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%D8%A9.";
  var MAPS = "https://maps.app.goo.gl/ngPzbbyXg7Pga2uy5";
  var REG = "/registration.html";

  var cur = "ar";

  var UI = {
    title: { ar: "المساعد الذكي", fr: "Assistant intelligent", en: "Smart assistant" },
    placeholder: { ar: "كتب سؤالك هنا...", fr: "Écrivez votre question...", en: "Type your question..." },
    waBtn: { ar: "واتساب المدرسة", fr: "WhatsApp de l'école", en: "School WhatsApp" },
    contactPage: { ar: "صفحة التواصل", fr: "Page de contact", en: "Contact page" },
    regPage: { ar: "صفحة التسجيل", fr: "Page d'inscription", en: "Registration page" },
    certPage: { ar: "طلب شهادة", fr: "Demander un certificat", en: "Request a certificate" },
    compPage: { ar: "صفحة الشكايات والاقتراحات", fr: "Page réclamations et suggestions", en: "Complaints and suggestions page" },
    actPage: { ar: "صفحة الأنشطة", fr: "Page des activités", en: "Activities page" },
    siteLink: { ar: "الموقع الرسمي", fr: "Site officiel", en: "Official website" },
    yes: { ar: "نعم", fr: "Oui", en: "Yes" },
    openMap: { ar: "فتح الخريطة ↗", fr: "Ouvrir la carte ↗", en: "Open the map ↗" },
    apptDone: {
      ar: "تفتح واتساب برسالة جاهزة لطلب موعد الزيارة، غير صيفطها.",
      fr: "WhatsApp s'est ouvert avec un message prêt pour demander une visite, il ne reste qu'à l'envoyer.",
      en: "WhatsApp opened with a ready message requesting a visit appointment, just send it."
    },
    mapYes: {
      ar: "العنوان: ESP 2، Bd Bouakkaz، حي المحاميد، مراكش.",
      fr: "Adresse : ESP 2, Bd Bouakkaz, quartier Al Mhamid, Marrakech.",
      en: "Address: ESP 2, Bd Bouakkaz, Al Mhamid, Marrakech."
    }
  };

  function lang() {
    var h = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
    if (h === "fr" || h === "en" || h === "ar") return h;
    try { var s = localStorage.getItem("nudge-language"); if (s === "fr" || s === "en") return s; } catch (e) {}
    return "ar";
  }
  function tr(t) { return t[cur] !== undefined ? t[cur] : t.ar; }

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  }
  var ARZ = { "2": "a", "3": "a", "5": "kh", "6": "t", "7": "h", "8": "gh", "9": "q" };
  function foldTok(t) {
    if (/[a-z]/.test(t) && /[2356789]/.test(t)) return t.replace(/[2356789]/g, function (d) { return ARZ[d]; });
    return t;
  }
  function tokens(s) { return norm(s).split(/[^a-z0-9ء-ي]+/).filter(Boolean).map(foldTok); }

  function lev1(a, b) {
    var la = a.length, lb = b.length, i = 0, j = 0, d = 0, t;
    if (Math.abs(la - lb) > 1) return false;
    if (la > lb) { t = a; a = b; b = t; la = a.length; lb = b.length; }
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; }
      else { d++; if (d > 1) return false; if (la === lb) { i++; j++; } else { j++; } }
    }
    if (i < la || j < lb) d++;
    return d <= 1;
  }
  function tokMatch(k, toks) {
    var ar = /[ء-ي]/.test(k), i, t;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (ar) { if (k.length >= 3 ? t.indexOf(k) > -1 : t === k) return true; }
      else {
        if (t === k) return true;
        if (k.length >= 4 && t.indexOf(k) === 0) return true;
        if (k.length >= 5 && Math.abs(t.length - k.length) <= 1 && lev1(t, k)) return true;
      }
    }
    return false;
  }

  var RUDE = ["حمار", "كلب", "غبي", "خرا", "زبي", "قحبه", "نيك", "شرموطه", "fuck", "shit", "bitch", "merde", "putain", "connard", "salope", "khra", "zebbi", "zbi", "qahba", "kelb", "hmar", "ghabi"];
  var PII_WORD = ["رقم", "هاتف", "نمره", "تيليفون", "عنوان", "لوكيشن", "باسوورد", "الرمز", "numero", "telephone", "adresse", "password", "phone", "code"];
  var PII_PERSON = ["استاذ", "معلم", "مدير", "ناظر", "حارس", "سائق", "سائق", "تلميذ", "تلميذه", "ولدي", "بنتي", "ابني", "ابنتي", "prof", "professeur", "enseignant", "directeur", "directrice", "chauffeur", "eleve", "teacher", "student", "driver"];
  var PII_ALONE = ["باسوورد", "كلمه السر", "كلمه سر", "password", "mot de passe", "passcode"];
  var OUTSCOPE = ["طقس", "مطر", "حراره", "meteo", "weather", "rain", "temperature", "كوره", "كره القدم", "فريق", "ماتش", "مباراه", "الرجاء", "الوداد", "football", "soccer", "اخبار", "news", "actualite", "وصفه", "طبخ", "كيكه", "recette", "cuisine", "recipe", "cooking", "فيلم", "مسلسل", "سينما", "film", "movie", "serie", "cinema", "bitcoin", "crypto", "بيتكوين", "معادله", "equation", "solve", "عاصمه", "capital", "رئيس", "president", "سياسه", "politics"];
  var SCHOOLISH = ["مدرس", "مؤسس", "مؤسس", "تلميذ", "تلاميذ", "استاذ", "معلم", "مستوي", "تسجيل", "نقل", "طوبيس", "شهاد", "وثايق", "وثائق", "وراق", "امتحان", "فرض", "غياب", "تأخر", "تأخر", "نقط", "نتايج", "نتائج", "انشطه", "نشاط", "مطعم", "قاعه", "قسم", "دعم", "قرايه", "دراسه", "توقيت", "لباس", "ادوات", "كتب", "واجب", "تمدرس", "حافله", "رحله", "نادي", "نوادي", "النضج", "ecol", "school", "classe", "niveau", "inscription", "scolar", "transport", "cantine", "devoir", "examen", "professeur", "enseignant", "eleve", "madrassa", "madrasa", "annodje"];

  function anyTok(list, toks) {
    for (var i = 0; i < list.length; i++) if (tokMatch(list[i], toks)) return true;
    return false;
  }
  function anyPhrase(list, clean) {
    for (var i = 0; i < list.length; i++) {
      var k = tokens(list[i]).join(" ");
      if (k && clean.indexOf(" " + k + " ") >= 0) return true;
    }
    return false;
  }

  var STOP = {};
  ("واش شنو شحال كيفاش فين فوقاش علاش بغيت بغيتي عندي عندكم ديال ديالي هو هي هاد هذا هذه اللي لي ما ولا من على الى عن في نتا نتي مدرسه مدرسي مدرسيه the is are what how where when do does can my your you about de le la les des un une est ce qui que pour vous je tu il au aux du en et ou a an of to for in on at it its school ecole scolaire scolaires").split(" ").forEach(function (w) { STOP[norm(w)] = 1; });

  function scoreVariant(vt, toks, clean, joined) {
    if (!vt.length) return 0;
    var vj = vt.join(" ");
    if (vj === joined) return 100;
    if (vt.length > 1 && clean.indexOf(" " + vj + " ") >= 0) return 3 + vt.length;
    var vc = vt.filter(function (t) { return !STOP[t]; });
    if (!vc.length) {
      for (var z = 0; z < vt.length; z++) if (!tokMatch(vt[z], toks)) return 0;
      return 2;
    }
    var m = 0, pts = 0;
    for (var i = 0; i < vc.length; i++) {
      var k = vc[i];
      if (tokMatch(k, toks)) {
        m++;
        if (k.length >= 4) pts += 2;
        else { var exact = false; for (var q = 0; q < toks.length; q++) if (toks[q] === k) { exact = true; break; } pts += exact ? 2 : 1; }
      }
    }
    if (!m) return 0;
    if (m === vc.length && vc.length > 1) pts += 2;
    return pts;
  }

  function bestEntries(text, toks, clean) {
    var joined = toks.join(" "), out = [];
    for (var i = 0; i < KB.length; i++) {
      var e = KB[i], s = 0;
      for (var j = 0; j < e.kw.length; j++) {
        var sc = scoreVariant(tokens(e.kw[j]), toks, clean, joined);
        if (sc > s) s = sc;
      }
      if (s >= 2) out.push({ e: e, s: s, i: i });
    }
    out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    return out;
  }

  var KB = [
  {
    "id": "s2-0",
    "kw": [
      "السلام عليكم",
      "سلام",
      "أهلا",
      "مرحبا",
      "صباح الخير",
      "مساء الخير",
      "Salam",
      "Slt",
      "Bonjour",
      "Bonsoir",
      "Hello",
      "Hi",
      "hello",
      "hi",
      "good morning",
      "good evening",
      "hey",
      "salam"
    ],
    "a": {
      "ar": "مرحباً بكم في مؤسسة النضج للتربية والتعليم الخصوصي. أنا مساعدكم الذكي، كيف يمكنني مساعدتكم اليوم؟",
      "fr": "Bienvenue à l'Institution Annodje, établissement d'enseignement privé. Je suis votre assistant intelligent, comment puis-je vous aider aujourd'hui ?",
      "en": "Welcome to Institution Annodje, a private education school. I am your smart assistant, how can I help you today?"
    },
    "links": []
  },
  {
    "id": "s2-1",
    "kw": [
      "لباس",
      "كيف حالك",
      "كيداير",
      "Labas",
      "Ça va",
      "how are you",
      "labas"
    ],
    "a": {
      "ar": "بخير، شكراً لكم. يسعدني مساعدتكم والإجابة عن استفساراتكم المتعلقة بالمؤسسة.",
      "fr": "Très bien, merci. Je serai ravi de vous aider et de répondre à vos questions sur l'établissement.",
      "en": "I'm well, thank you. I'm happy to help and answer your questions about the school."
    },
    "links": []
  },
  {
    "id": "s2-2",
    "kw": [
      "شكون نتا",
      "من أنت",
      "واش نتا روبو",
      "C'est qui",
      "Qui es-tu",
      "who are you",
      "your name"
    ],
    "a": {
      "ar": "أنا المساعد الذكي لمؤسسة النضج، أساعدكم في الحصول على المعلومات المتعلقة بالتسجيل والتمدرس والنقل والخدمات المدرسية.",
      "fr": "Je suis l'assistant intelligent de l'Institution Annodje. Je vous aide à obtenir des informations sur l'inscription, la scolarité, le transport et les services scolaires.",
      "en": "I am the smart assistant of Institution Annodje. I help you get information about registration, schooling, transport and school services."
    },
    "links": []
  },
  {
    "id": "s2-3",
    "kw": [
      "شكراً",
      "شكرا بزاف",
      "بارك الله فيك",
      "Merci",
      "Chokran",
      "Thanks",
      "thanks",
      "thank you",
      "chokran",
      "shokran"
    ],
    "a": {
      "ar": "العفو، يسعدنا خدمتكم دائماً.",
      "fr": "Avec plaisir, nous sommes toujours heureux de vous servir.",
      "en": "You're welcome, we are always happy to help."
    },
    "links": []
  },
  {
    "id": "s2-4",
    "kw": [
      "بسلامة",
      "مع السلامة",
      "إلى اللقاء",
      "Bye",
      "Au revoir",
      "bye",
      "goodbye",
      "see you",
      "bslama",
      "beslama",
      "salam"
    ],
    "a": {
      "ar": "شكراً لزيارتكم موقع مؤسسة النضج، نتمنى لكم يوماً سعيداً.",
      "fr": "Merci de votre visite sur le site de l'Institution Annodje, nous vous souhaitons une excellente journée.",
      "en": "Thank you for visiting the Institution Annodje website, we wish you a pleasant day."
    },
    "links": []
  },
  {
    "id": "s3-0",
    "kw": [
      "شكون نتوما",
      "عرفني بالمؤسسة",
      "معلومات عن المدرسة",
      "Présentation de l'école",
      "Qui êtes-vous",
      "about the school",
      "school information",
      "presentation"
    ],
    "a": {
      "ar": "نحن مؤسسة النضج للتربية والتعليم الخصوصي، نسعى إلى توفير بيئة تعليمية وتربوية مناسبة تساعد المتعلمين على النجاح والتطور.",
      "fr": "Nous sommes l'Institution Annodje, un établissement d'enseignement privé. Nous nous efforçons d'offrir un environnement éducatif adapté qui aide les apprenants à réussir et à progresser.",
      "en": "We are Institution Annodje, a private education school. We strive to provide a suitable learning environment that helps learners succeed and grow."
    },
    "links": []
  },
  {
    "id": "s3-1",
    "kw": [
      "شنو سميت المدرسة",
      "اسم المؤسسة",
      "Nom de l'école",
      "Smiyat madrassa",
      "school name"
    ],
    "a": {
      "ar": "مؤسسة النضج للتربية والتعليم الخصوصي – Institution Annodje.",
      "fr": "مؤسسة النضج للتربية والتعليم الخصوصي – Institution Annodje.",
      "en": "مؤسسة النضج للتربية والتعليم الخصوصي – Institution Annodje."
    },
    "links": []
  },
  {
    "id": "s3-2",
    "kw": [
      "واش مدرسة خاصة",
      "واش مدرسة خصوصية",
      "École privée",
      "Wach madrassa khossa",
      "private school"
    ],
    "a": {
      "ar": "نعم، مؤسسة النضج مؤسسة للتربية والتعليم الخصوصي.",
      "fr": "Oui, l'Institution Annodje est un établissement d'enseignement privé.",
      "en": "Yes, Institution Annodje is a private education school."
    },
    "links": []
  },
  {
    "id": "s3-3",
    "kw": [
      "شنو الأهداف ديالكم",
      "ما أهداف المؤسسة",
      "Objectifs de l'école",
      "objectives",
      "goals"
    ],
    "a": {
      "ar": "نسعى إلى تنمية المعارف والمهارات والقيم التربوية لدى المتعلمين، وتشجيعهم على النجاح والاستقلالية.",
      "fr": "Nous cherchons à développer les connaissances, les compétences et les valeurs éducatives des apprenants, et à les encourager vers la réussite et l'autonomie.",
      "en": "We aim to develop learners' knowledge, skills and educational values, and to encourage them toward success and independence."
    },
    "links": []
  },
  {
    "id": "s3-4",
    "kw": [
      "علاش نختاركم",
      "علاش نسجل عندكم",
      "Pourquoi choisir votre école",
      "why choose",
      "why this school"
    ],
    "a": {
      "ar": "تسعى مؤسسة النضج إلى توفير تعليم ذي جودة وبيئة تربوية مناسبة، مع الاهتمام بالتعلم والسلوك وتطور المتعلمين.",
      "fr": "L'Institution Annodje s'efforce d'offrir un enseignement de qualité et un environnement éducatif adapté, avec une attention portée à l'apprentissage, au comportement et au développement des apprenants.",
      "en": "Institution Annodje strives to provide quality teaching and a suitable educational environment, with attention to learning, behavior and learners' development."
    },
    "links": []
  },
  {
    "id": "s3-5",
    "kw": [
      "الموقع الإلكتروني",
      "Site web",
      "رابط الموقع",
      "Site internet",
      "website",
      "official site",
      "link"
    ],
    "a": {
      "ar": "يمكنكم زيارة موقعنا الرسمي عبر الرابط: https://annodje.github.io/",
      "fr": "Vous pouvez visiter notre site officiel via le lien : https://annodje.github.io/",
      "en": "You can visit our official website at: https://annodje.github.io/"
    },
    "links": [
      {
        "label": "UI.siteLink",
        "url": "https://annodje.github.io/"
      }
    ]
  },
  {
    "id": "s4-0",
    "kw": [
      "شنو المستويات عندكم",
      "شنو كتقريو",
      "Les niveaux scolaires",
      "Chno les niveaux",
      "levels",
      "grades",
      "which levels"
    ],
    "a": {
      "ar": "يرجى التواصل مع إدارة المؤسسة للتعرف على جميع المستويات الدراسية المتوفرة.",
      "fr": "Veuillez contacter l'administration de l'établissement pour découvrir tous les niveaux scolaires disponibles.",
      "en": "Please contact the school administration to learn about all available levels."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-1",
    "kw": [
      "واش عندكم الروض",
      "التعليم الأولي",
      "Maternelle",
      "Préscolaire",
      "Kayn rawd",
      "preschool",
      "kindergarten"
    ],
    "a": {
      "ar": "يرجى الاستفسار لدى الإدارة عن أقسام التعليم الأولي والمقاعد المتوفرة.",
      "fr": "Veuillez vous renseigner auprès de l'administration sur les classes de maternelle et les places disponibles.",
      "en": "Please ask the administration about preschool classes and available places."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-2",
    "kw": [
      "واش عندكم الابتدائي",
      "Primaire",
      "Kayn ibtida2i",
      "primary",
      "elementary"
    ],
    "a": {
      "ar": "يمكنكم التواصل مع الإدارة لمعرفة تفاصيل أقسام التعليم الابتدائي.",
      "fr": "Vous pouvez contacter l'administration pour connaître les détails des classes du primaire.",
      "en": "You can contact the administration for details about primary school classes."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-3",
    "kw": [
      "واش عندكم الإعدادي",
      "الكوليج",
      "Collège",
      "Kayn i3dadi",
      "middle school"
    ],
    "a": {
      "ar": "يمكنكم التواصل مع الإدارة لمعرفة تفاصيل أقسام التعليم الإعدادي والتسجيل بها.",
      "fr": "Vous pouvez contacter l'administration pour connaître les détails des classes de collège et les modalités d'inscription.",
      "en": "You can contact the administration for details about middle school classes and registration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-4",
    "kw": [
      "واش عندكم الثانوي",
      "الليسي",
      "Lycée",
      "Kayn lycée",
      "high school",
      "secondary"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للتأكد من توفر المستوى الثانوي المطلوب.",
      "fr": "Veuillez contacter l'administration pour vérifier la disponibilité du niveau lycée souhaité.",
      "en": "Please contact the administration to confirm the availability of the desired secondary level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-5",
    "kw": [
      "شحال عدد التلاميذ فالقسم",
      "Effectif par classe",
      "Nombre d'élèves",
      "class size",
      "how many students"
    ],
    "a": {
      "ar": "يختلف عدد التلاميذ حسب القسم والمستوى الدراسي. يرجى الاستفسار لدى الإدارة.",
      "fr": "Le nombre d'élèves varie selon la classe et le niveau scolaire. Veuillez vous renseigner auprès de l'administration.",
      "en": "Class size varies by class and level. Please ask the administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s4-6",
    "kw": [
      "شنو اللغات اللي كتقريو",
      "Les langues enseignées",
      "languages taught",
      "which languages"
    ],
    "a": {
      "ar": "يمكنكم التواصل مع الإدارة للتعرف على البرنامج الدراسي واللغات المدرسة حسب المستوى.",
      "fr": "Vous pouvez contacter l'administration pour découvrir le programme et les langues enseignées selon le niveau.",
      "en": "You can contact the administration to learn about the curriculum and languages taught by level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-0",
    "kw": [
      "بغيت نسجل ولدي",
      "بغيت نسجل بنتي",
      "التسجيل",
      "Inscription",
      "Bghit nsjel",
      "Inscrire mon enfant",
      "register my child",
      "enroll my child",
      "registration",
      "enroll"
    ],
    "a": {
      "ar": "يسعدنا انضمام أبنائكم إلى مؤسسة النضج. يرجى التواصل مع الإدارة للتعرف على إجراءات التسجيل والمقاعد المتوفرة.",
      "fr": "Nous sommes ravis d'accueillir vos enfants à l'Institution Annodje. Veuillez contacter l'administration pour connaître les procédures d'inscription et les places disponibles.",
      "en": "We are glad to welcome your children to Institution Annodje. Please contact the administration to learn about registration procedures and available places."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-1",
    "kw": [
      "بغيت نقرا عندكم",
      "بغيت نلتحق بالمؤسسة",
      "Admission",
      "Rejoindre votre école",
      "join the school",
      "admission"
    ],
    "a": {
      "ar": "مرحباً بكم في مؤسسة النضج. يرجى تحديد المستوى الدراسي المطلوب والتواصل مع الإدارة لاستكمال إجراءات الالتحاق.",
      "fr": "Bienvenue à l'Institution Annodje. Veuillez préciser le niveau souhaité et contacter l'administration pour compléter les démarches d'admission.",
      "en": "Welcome to Institution Annodje. Please specify the desired level and contact the administration to complete the admission process."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-2",
    "kw": [
      "واش التسجيل مفتوح",
      "واش باقي التسجيل",
      "Inscriptions ouvertes",
      "Wach tsjil ba9i",
      "registration open",
      "still open"
    ],
    "a": {
      "ar": "يرجى التواصل مع إدارة المؤسسة للتأكد من وضعية التسجيل وتوفر المقاعد.",
      "fr": "Veuillez contacter l'administration de l'établissement pour vérifier l'état des inscriptions et la disponibilité des places.",
      "en": "Please contact the school administration to check the registration status and place availability."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-3",
    "kw": [
      "واش باقي البلايص",
      "واش كاين بلاصة",
      "Places disponibles",
      "Kayna blassa",
      "places available",
      "seats available"
    ],
    "a": {
      "ar": "يختلف توفر المقاعد حسب المستوى الدراسي. يرجى التواصل مع الإدارة للتأكد من إمكانية التسجيل.",
      "fr": "La disponibilité des places varie selon le niveau scolaire. Veuillez contacter l'administration pour vérifier la possibilité d'inscription.",
      "en": "Place availability varies by level. Please contact the administration to confirm whether registration is possible."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-4",
    "kw": [
      "شنو شروط التسجيل",
      "شروط القبول",
      "Conditions d'admission",
      "Chourout tsjil",
      "admission requirements",
      "conditions"
    ],
    "a": {
      "ar": "تحدد شروط الالتحاق حسب المستوى الدراسي ووضعية التلميذ. يرجى التواصل مع الإدارة لمعرفة التفاصيل.",
      "fr": "Les conditions d'admission dépendent du niveau scolaire et de la situation de l'élève. Veuillez contacter l'administration pour connaître les détails.",
      "en": "Admission conditions depend on the level and the pupil's situation. Please contact the administration for details."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-5",
    "kw": [
      "شنو الوثائق المطلوبة",
      "شنو الوراق",
      "Dossier d'inscription",
      "Documents nécessaires",
      "required documents",
      "documents needed"
    ],
    "a": {
      "ar": "يمكنكم الحصول على اللائحة الرسمية للوثائق المطلوبة من إدارة المؤسسة.",
      "fr": "Vous pouvez obtenir la liste officielle des documents requis auprès de l'administration de l'établissement.",
      "en": "You can get the official list of required documents from the school administration."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-6",
    "kw": [
      "واش كاين امتحان الدخول",
      "اختبار القبول",
      "Test d'admission",
      "entrance exam",
      "admission test"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة إجراءات القبول وما إذا كان المستوى المطلوب يتطلب اختباراً.",
      "fr": "Veuillez contacter l'administration pour connaître les procédures d'admission et savoir si le niveau souhaité exige un test.",
      "en": "Please contact the administration to learn about admission procedures and whether the desired level requires a test."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-7",
    "kw": [
      "بغيت نحول ولدي عندكم",
      "تغيير المدرسة",
      "Transfert scolaire",
      "Changement d'école",
      "transfer",
      "change school"
    ],
    "a": {
      "ar": "نرحب بطلبكم. يرجى التواصل مع الإدارة لدراسة إمكانية انتقال التلميذ إلى المؤسسة.",
      "fr": "Nous accueillons votre demande avec plaisir. Veuillez contacter l'administration pour étudier la possibilité de transfert de l'élève vers l'établissement.",
      "en": "We welcome your request. Please contact the administration to study the possibility of transferring the pupil to the school."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-8",
    "kw": [
      "واش نقدر نسجل وسط العام",
      "التسجيل خلال السنة",
      "Inscription en cours d'année",
      "mid-year registration",
      "register during the year"
    ],
    "a": {
      "ar": "تتم دراسة طلبات الالتحاق خلال الموسم الدراسي حسب توفر المقاعد وشروط القبول.",
      "fr": "Les demandes d'admission en cours d'année scolaire sont étudiées selon la disponibilité des places et les conditions d'admission.",
      "en": "Mid-year admission requests are reviewed according to place availability and admission conditions."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      }
    ]
  },
  {
    "id": "s5-9",
    "kw": [
      "بغيت نعاود نسجل",
      "إعادة التسجيل",
      "Réinscription",
      "re-registration",
      "renew registration"
    ],
    "a": {
      "ar": "يرجى التواصل مع إدارة المؤسسة لاستكمال إجراءات إعادة التسجيل.",
      "fr": "Veuillez contacter l'administration de l'établissement pour compléter les démarches de réinscription.",
      "en": "Please contact the school administration to complete the re-registration process."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-10",
    "kw": [
      "واش نقدر نسجل أونلاين",
      "Inscription en ligne",
      "التسجيل الإلكتروني",
      "online registration",
      "register online"
    ],
    "a": {
      "ar": "يرجى زيارة الموقع الرسمي والتواصل مع الإدارة لمعرفة إمكانية التسجيل الإلكتروني.",
      "fr": "Veuillez visiter le site officiel et contacter l'administration pour connaître la possibilité d'inscription en ligne.",
      "en": "Please visit the official website and contact the administration to learn whether online registration is possible."
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s5-11",
    "kw": [
      "واش نقدر نزور المدرسة قبل التسجيل",
      "Visite de l'école",
      "Bghit nzor madrassa",
      "visit the school",
      "school visit"
    ],
    "a": {
      "ar": "يسعدنا استقبالكم. يرجى التواصل مع الإدارة لترتيب زيارة للمؤسسة.",
      "fr": "Nous serons ravis de vous accueillir. Veuillez contacter l'administration pour organiser une visite de l'établissement.",
      "en": "We will be glad to welcome you. Please contact the administration to arrange a school visit."
    },
    "offer": {
      "q": {
        "ar": "هل تريد حجز موعد لزيارة المؤسسة عبر واتساب؟",
        "fr": "Voulez-vous réserver une visite de l'établissement via WhatsApp ?",
        "en": "Would you like to book a school visit via WhatsApp?"
      },
      "action": "appt"
    },
    "links": [
      {
        "label": UI.regPage,
        "url": REG
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-0",
    "kw": [
      "شحال الشهر",
      "شحال القراية",
      "شحال كتخلصو",
      "Ch7al chhar",
      "Mensualités",
      "Prix",
      "Tarifs",
      "monthly fees",
      "how much per month",
      "fees",
      "tuition"
    ],
    "a": {
      "ar": "لمعرفة واجبات التمدرس الشهرية، يرجى التواصل مع الإدارة وتحديد المستوى الدراسي المطلوب.",
      "fr": "Pour connaître les mensualités de scolarité, veuillez contacter l'administration en précisant le niveau souhaité.",
      "en": "To learn the monthly school fees, please contact the administration and specify the desired level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-1",
    "kw": [
      "شحال التسجيل",
      "ثمن التسجيل",
      "Ch7al tsjil",
      "Frais d'inscription",
      "registration fee",
      "registration price"
    ],
    "a": {
      "ar": "يمكنكم الاستفسار لدى الإدارة عن رسوم التسجيل الخاصة بالمستوى المطلوب.",
      "fr": "Vous pouvez vous renseigner auprès de l'administration sur les frais d'inscription du niveau souhaité.",
      "en": "You can ask the administration about the registration fees for the desired level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-2",
    "kw": [
      "شحال الثمن ديال العام كامل",
      "Prix annuel",
      "Frais annuels",
      "annual price",
      "yearly fees",
      "annual cost"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للحصول على تفاصيل التكلفة السنوية للتمدرس.",
      "fr": "Veuillez contacter l'administration pour obtenir les détails du coût annuel de la scolarité.",
      "en": "Please contact the administration for details of the annual schooling cost."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-3",
    "kw": [
      "شحال التسجيل والقراية والنقل",
      "الثمن الكامل",
      "Tarif complet",
      "Pack scolaire",
      "total cost",
      "full price",
      "package price"
    ],
    "a": {
      "ar": "يرجى تحديد المستوى الدراسي والخدمات المطلوبة للحصول على تفاصيل التكلفة الإجمالية.",
      "fr": "Veuillez préciser le niveau scolaire et les services souhaités pour obtenir les détails du coût total.",
      "en": "Please specify the school level and the services you need to get the total cost details."
    },
    "links": []
  },
  {
    "id": "s6-4",
    "kw": [
      "واش كاين تخفيض",
      "Réduction",
      "Remise",
      "Promotion",
      "Takhfid",
      "discount",
      "reduction"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة إمكانية الاستفادة من التخفيضات.",
      "fr": "Veuillez contacter l'administration pour savoir s'il est possible de bénéficier de réductions.",
      "en": "Please contact the administration to find out whether any discounts are available."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-5",
    "kw": [
      "عندي جوج ولاد",
      "تخفيض الإخوة",
      "Réduction frères et sœurs",
      "sibling discount",
      "two children"
    ],
    "a": {
      "ar": "يرجى الاستفسار لدى الإدارة عن إمكانية الاستفادة من تخفيض خاص بالإخوة.",
      "fr": "Veuillez vous renseigner auprès de l'administration sur la possibilité de bénéficier d'une réduction pour les frères et sœurs.",
      "en": "Please ask the administration about a possible sibling discount."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-6",
    "kw": [
      "كيفاش نخلص",
      "طريقة الأداء",
      "Mode de paiement",
      "Kifach nkhless",
      "payment methods",
      "how to pay"
    ],
    "a": {
      "ar": "يمكنكم التواصل مع الإدارة للتعرف على طرق أداء واجبات التمدرس.",
      "fr": "Vous pouvez contacter l'administration pour connaître les moyens de paiement des frais de scolarité.",
      "en": "You can contact the administration to learn about the payment methods for school fees."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-7",
    "kw": [
      "واش نقدر نخلص بالتقسيط",
      "Paiement par tranches",
      "Paiement échelonné",
      "installments",
      "pay in installments"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة إمكانية الأداء بالتقسيط.",
      "fr": "Veuillez contacter l'administration pour savoir si le paiement en plusieurs tranches est possible.",
      "en": "Please contact the administration to find out whether payment in installments is possible."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s6-8",
    "kw": [
      "بغيت وصل الأداء",
      "Reçu",
      "Facture",
      "وصل الخلاص",
      "receipt",
      "invoice",
      "payment receipt"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لطلب وصل أداء واجبات التمدرس.",
      "fr": "Veuillez contacter l'administration pour demander un reçu de paiement des frais de scolarité.",
      "en": "Please contact the administration to request a payment receipt for school fees."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-0",
    "kw": [
      "واش عندكم النقل",
      "واش كاين الطوبيس",
      "النقل المدرسي",
      "Transport scolaire",
      "Kayn transport",
      "Bus scolaire",
      "school transport",
      "school bus",
      "bus"
    ],
    "a": {
      "ar": "نعم، توفر مؤسسة النضج خدمة النقل المدرسي لفائدة التلاميذ.",
      "fr": "Oui, l'Institution Annodje propose un service de transport scolaire pour les élèves.",
      "en": "Yes, Institution Annodje offers a school transport service for pupils."
    },
    "links": []
  },
  {
    "id": "s7-1",
    "kw": [
      "شحال الطوبيس",
      "شحال النقل",
      "ثمن النقل المدرسي",
      "Tarif transport",
      "Ch7al transport",
      "transport price",
      "bus fare",
      "transport cost"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة تعريفة النقل المدرسي.",
      "fr": "Veuillez contacter l'administration pour connaître le tarif du transport scolaire.",
      "en": "Please contact the administration to learn the school transport fare."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-2",
    "kw": [
      "واش الطوبيس كيوصل للحي ديالنا",
      "واش كدوزو من عندنا",
      "Zones desservies",
      "Circuit transport",
      "transport zones",
      "bus route"
    ],
    "a": {
      "ar": "يرجى تحديد الحي الذي تقطنون فيه والتواصل مع الإدارة للتأكد من توفر خدمة النقل المدرسي بمنطقتكم.",
      "fr": "Veuillez indiquer votre quartier et contacter l'administration pour vérifier si le transport scolaire dessert votre zone.",
      "en": "Please indicate your neighborhood and contact the administration to check whether school transport serves your area."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-3",
    "kw": [
      "كيفاش نسجل فالنقل",
      "Inscription transport",
      "التسجيل ف الطوبيس",
      "register for transport",
      "transport registration"
    ],
    "a": {
      "ar": "يمكنكم تقديم طلب الاستفادة من خدمة النقل المدرسي لدى إدارة المؤسسة.",
      "fr": "Vous pouvez déposer une demande pour bénéficier du transport scolaire auprès de l'administration de l'établissement.",
      "en": "You can submit a request for the school transport service to the school administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-4",
    "kw": [
      "فوقاش كيجي الطوبيس",
      "توقيت النقل",
      "Horaires transport",
      "transport schedule",
      "bus time"
    ],
    "a": {
      "ar": "يمكنكم الحصول على توقيت النقل المدرسي حسب المسار من الإدارة.",
      "fr": "Vous pouvez obtenir les horaires du transport scolaire selon l'itinéraire auprès de l'administration.",
      "en": "You can get the transport schedule for your route from the administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-5",
    "kw": [
      "الطوبيس تأخر",
      "النقل ماجاش",
      "Retard du bus",
      "Bus en retard",
      "bus late",
      "transport late"
    ],
    "a": {
      "ar": "يرجى التواصل مباشرة مع إدارة المؤسسة للاستفسار عن وضعية النقل المدرسي.",
      "fr": "Veuillez contacter directement l'administration de l'établissement pour vous renseigner sur la situation du transport scolaire.",
      "en": "Please contact the school administration directly to ask about the school transport situation."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-6",
    "kw": [
      "ولدي ما ركبش فالطوبيس",
      "فاتنا النقل",
      "Bus raté",
      "missed the bus"
    ],
    "a": {
      "ar": "يرجى إبلاغ الإدارة لتنسيق الإجراءات المناسبة.",
      "fr": "Veuillez informer l'administration afin de coordonner les mesures appropriées.",
      "en": "Please inform the administration so the appropriate arrangements can be coordinated."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-7",
    "kw": [
      "بغيت نحبس النقل",
      "إلغاء النقل المدرسي",
      "Annulation transport",
      "cancel transport",
      "stop transport"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لتقديم طلب إلغاء الاشتراك في النقل المدرسي.",
      "fr": "Veuillez contacter l'administration pour déposer une demande d'annulation de l'abonnement au transport scolaire.",
      "en": "Please contact the administration to submit a cancellation request for the school transport subscription."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-8",
    "kw": [
      "بغيت نبدل عنوان النقل",
      "Changement d'adresse transport",
      "change transport address"
    ],
    "a": {
      "ar": "يرجى إبلاغ الإدارة بالعنوان الجديد لدراسة إمكانية تعديل مسار النقل.",
      "fr": "Veuillez informer l'administration de la nouvelle adresse afin d'étudier la possibilité de modifier l'itinéraire du transport.",
      "en": "Please inform the administration of the new address so they can study whether the transport route can be adjusted."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s7-9",
    "kw": [
      "واش النقل آمن",
      "Sécurité du transport scolaire",
      "transport safety",
      "safe transport"
    ],
    "a": {
      "ar": "سلامة التلاميذ أمر أساسي. يمكنكم التواصل مع الإدارة لمعرفة إجراءات السلامة المعتمدة في النقل المدرسي.",
      "fr": "La sécurité des élèves est essentielle. Vous pouvez contacter l'administration pour connaître les mesures de sécurité appliquées au transport scolaire.",
      "en": "Pupils' safety is essential. You can contact the administration to learn about the safety measures applied to school transport."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-0",
    "kw": [
      "عطيني النمرة",
      "رقم الهاتف",
      "Téléphone",
      "Contact",
      "Numéro",
      "Nmra",
      "phone number",
      "contact number"
    ],
    "a": {
      "ar": "يمكنكم الحصول على أرقام التواصل الرسمية عبر موقع المؤسسة: https://annodje.github.io/",
      "fr": "Vous pouvez trouver les numéros de contact officiels sur le site de l'établissement : https://annodje.github.io/",
      "en": "You can find the official contact numbers on the school's website: https://annodje.github.io/"
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-1",
    "kw": [
      "واتساب",
      "WhatsApp",
      "بغيت نراسلكم",
      "Watsap",
      "whatsapp",
      "message you"
    ],
    "a": {
      "ar": "يرجى استخدام وسيلة التواصل عبر واتساب المنشورة في الموقع الرسمي للمؤسسة.",
      "fr": "Veuillez utiliser le moyen de contact WhatsApp publié sur le site officiel de l'établissement.",
      "en": "Please use the WhatsApp contact method published on the school's official website."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-2",
    "kw": [
      "فين كاينة المدرسة",
      "العنوان",
      "Fin kayna",
      "Adresse",
      "Localisation",
      "address",
      "where is the school",
      "location"
    ],
    "a": {
      "ar": "يمكنكم الاطلاع على عنوان المؤسسة ومعلومات الوصول إليها عبر الموقع الرسمي.",
      "fr": "Vous pouvez consulter l'adresse de l'établissement et les informations d'accès sur le site officiel.",
      "en": "You can view the school's address and access information on the official website."
    },
    "links": [
      {
        "label": UI.openMap,
        "url": MAPS
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-3",
    "kw": [
      "بغيت اللوكيشن",
      "GPS",
      "Google Maps",
      "موقع المدرسة",
      "gps",
      "google maps",
      "map"
    ],
    "a": {
      "ar": "يرجى زيارة الموقع الرسمي للمؤسسة للحصول على معلومات الموقع الجغرافي.",
      "fr": "Veuillez visiter le site officiel de l'établissement pour obtenir les informations de localisation géographique.",
      "en": "Please visit the school's official website for the geographic location information."
    },
    "links": [
      {
        "label": UI.openMap,
        "url": MAPS
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-4",
    "kw": [
      "الإيميل",
      "Gmail",
      "Email",
      "البريد الإلكتروني",
      "email",
      "mail"
    ],
    "a": {
      "ar": "يمكنكم الاطلاع على البريد الإلكتروني الرسمي في صفحة التواصل بالموقع.",
      "fr": "Vous pouvez trouver l'e-mail officiel sur la page de contact du site.",
      "en": "You can find the official email on the site's contact page."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-5",
    "kw": [
      "فوقاش كتحلو",
      "توقيت الإدارة",
      "Horaires d'ouverture",
      "opening hours",
      "working hours",
      "when open"
    ],
    "a": {
      "ar": "يرجى الاطلاع على توقيت عمل الإدارة عبر الموقع الرسمي أو التواصل معها مباشرة.",
      "fr": "Veuillez consulter les horaires de l'administration sur le site officiel ou la contacter directement.",
      "en": "Please check the administration's working hours on the official website or contact it directly."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-6",
    "kw": [
      "واش خدامين السبت",
      "Samedi ouvert",
      "open saturday",
      "saturday"
    ],
    "a": {
      "ar": "يرجى التأكد من توقيت عمل الإدارة يوم السبت عبر قنوات التواصل الرسمية.",
      "fr": "Veuillez vérifier les horaires de l'administration le samedi via les canaux de contact officiels.",
      "en": "Please confirm the administration's Saturday hours through the official contact channels."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-7",
    "kw": [
      "بغيت نهضر مع المدير",
      "مقابلة المدير",
      "Contacter le directeur",
      "meet the director",
      "director"
    ],
    "a": {
      "ar": "يمكنكم التواصل مع الإدارة لتقديم طلب لقاء المدير.",
      "fr": "Vous pouvez contacter l'administration pour déposer une demande de rencontre avec le directeur.",
      "en": "You can contact the administration to request a meeting with the director."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-8",
    "kw": [
      "بغيت موعد",
      "ناخد موعد",
      "Rendez-vous",
      "RDV",
      "appointment",
      "book appointment"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لترتيب موعد مناسب.",
      "fr": "Veuillez contacter l'administration pour convenir d'un rendez-vous.",
      "en": "Please contact the administration to arrange an appointment."
    },
    "offer": {
      "q": {
        "ar": "هل تريد حجز موعد لزيارة المؤسسة عبر واتساب؟",
        "fr": "Voulez-vous réserver une visite de l'établissement via WhatsApp ?",
        "en": "Would you like to book a school visit via WhatsApp?"
      },
      "action": "appt"
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s8-9",
    "kw": [
      "بغيت نهضر مع شي واحد",
      "مساعد حقيقي",
      "Agent humain",
      "human agent",
      "real person",
      "talk to someone"
    ],
    "a": {
      "ar": "يمكنكم التواصل مباشرة مع إدارة المؤسسة عبر وسائل التواصل الرسمية المنشورة في الموقع.",
      "fr": "Vous pouvez contacter directement l'administration de l'établissement via les moyens de contact officiels publiés sur le site.",
      "en": "You can contact the school administration directly through the official contact methods published on the site."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-0",
    "kw": [
      "بغيت شهادة مدرسية",
      "شهادة التمدرس",
      "Certificat de scolarité",
      "Attestation scolaire",
      "school certificate",
      "attestation"
    ],
    "a": {
      "ar": "يرجى التواصل مع إدارة المؤسسة أو استخدام خدمة طلب الشهادات إن كانت متاحة عبر الموقع الرسمي.",
      "fr": "Veuillez contacter l'administration de l'établissement ou utiliser le service de demande de certificats s'il est disponible sur le site officiel.",
      "en": "Please contact the school administration or use the certificate request service if available on the official website."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-1",
    "kw": [
      "بغيت بيان النقط",
      "النقط",
      "Bulletin de notes",
      "Relevé de notes",
      "grades",
      "report card",
      "grade report"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للحصول على بيان النقط الخاص بالتلميذ.",
      "fr": "Veuillez contacter l'administration pour obtenir le relevé de notes de l'élève.",
      "en": "Please contact the administration to obtain the pupil's grade report."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-2",
    "kw": [
      "شهادة المغادرة",
      "بغيت شهادة الانتقال",
      "Certificat de départ",
      "leaving certificate",
      "departure certificate"
    ],
    "a": {
      "ar": "يرجى تقديم طلب شهادة المغادرة لدى إدارة المؤسسة.",
      "fr": "Veuillez déposer une demande de certificat de départ auprès de l'administration de l'établissement.",
      "en": "Please submit a leaving certificate request to the school administration."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-3",
    "kw": [
      "فوقاش توجد الشهادة",
      "مدة تسليم الشهادة",
      "Délai de délivrance",
      "when ready",
      "delivery time"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة موعد تسليم الوثيقة المطلوبة.",
      "fr": "Veuillez contacter l'administration pour connaître la date de remise du document demandé.",
      "en": "Please contact the administration to find out when the requested document will be delivered."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-4",
    "kw": [
      "واش الشهادة مجانية",
      "Prix attestation",
      "Frais certificat",
      "certificate price",
      "certificate free"
    ],
    "a": {
      "ar": "يرجى الاستفسار لدى الإدارة عن الرسوم المحتملة للوثيقة المطلوبة.",
      "fr": "Veuillez vous renseigner auprès de l'administration sur les frais éventuels du document demandé.",
      "en": "Please ask the administration about any possible fees for the requested document."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s9-5",
    "kw": [
      "بغيت ملف ولدي",
      "الملف المدرسي",
      "Dossier scolaire",
      "school file",
      "school record"
    ],
    "a": {
      "ar": "يرجى التواصل مع إدارة المؤسسة لتقديم طلب الحصول على الملف المدرسي.",
      "fr": "Veuillez contacter l'administration de l'établissement pour déposer une demande d'obtention du dossier scolaire.",
      "en": "Please contact the school administration to request the school record file."
    },
    "links": [
      {
        "label": "UI.certPage",
        "url": "/certificates.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-0",
    "kw": [
      "ولدي غاب",
      "بنتي غابت",
      "الغياب",
      "Absence",
      "Ghyab",
      "absent",
      "absence"
    ],
    "a": {
      "ar": "يرجى إبلاغ إدارة المؤسسة بغياب التلميذ وسبب الغياب.",
      "fr": "Veuillez informer l'administration de l'établissement de l'absence de l'élève et de son motif.",
      "en": "Please inform the school administration of the pupil's absence and its reason."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-1",
    "kw": [
      "ولدي مريض",
      "بنتي مريضة",
      "Malade",
      "Marid",
      "sick",
      "ill"
    ],
    "a": {
      "ar": "نتمنى له الشفاء العاجل. يرجى إبلاغ إدارة المؤسسة بالغياب.",
      "fr": "Nous lui souhaitons un prompt rétablissement. Veuillez informer l'administration de l'absence.",
      "en": "We wish them a speedy recovery. Please inform the administration of the absence."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-2",
    "kw": [
      "ولدي غادي يتأخر",
      "التأخر",
      "Retard",
      "T2akhor",
      "late",
      "will be late"
    ],
    "a": {
      "ar": "يرجى إبلاغ الإدارة بالتأخر والوقت المتوقع لوصول التلميذ.",
      "fr": "Veuillez informer l'administration du retard et de l'heure d'arrivée prévue de l'élève.",
      "en": "Please inform the administration of the delay and the pupil's expected arrival time."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-3",
    "kw": [
      "بغيت نبرر الغياب",
      "تبرير الغياب",
      "Justification d'absence",
      "justify absence",
      "absence note"
    ],
    "a": {
      "ar": "يرجى تقديم مبرر الغياب إلى إدارة المؤسسة وفق الإجراءات المعتمدة.",
      "fr": "Veuillez présenter le justificatif d'absence à l'administration selon les procédures en vigueur.",
      "en": "Please submit the absence justification to the school administration according to the established procedures."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-4",
    "kw": [
      "واش ولدي حاضر",
      "واش بنتي غابت",
      "Présence de mon enfant",
      "is my child present",
      "attendance"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للتحقق من حضور التلميذ، حفاظاً على خصوصية المعلومات المدرسية.",
      "fr": "Veuillez contacter l'administration pour vérifier la présence de l'élève, dans le respect de la confidentialité des informations scolaires.",
      "en": "Please contact the administration to check the pupil's attendance, in order to protect the privacy of school information."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s10-5",
    "kw": [
      "بغيت نخرج ولدي بكري",
      "Sortie anticipée",
      "Autorisation de sortie",
      "early pickup",
      "leave early"
    ],
    "a": {
      "ar": "يرجى التنسيق مسبقاً مع إدارة المؤسسة لطلب الإذن بالمغادرة.",
      "fr": "Veuillez vous coordonner à l'avance avec l'administration pour demander l'autorisation de sortie anticipée.",
      "en": "Please coordinate in advance with the school administration to request permission for early pickup."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-0",
    "kw": [
      "ولدي نسى الدفتر",
      "نسيان الأدوات",
      "Oubli du cahier",
      "forgot notebook",
      "forgot supplies"
    ],
    "a": {
      "ar": "ننصح بمساعدة التلميذ على إعداد محفظته مسبقاً والتواصل مع الأستاذ عند الحاجة.",
      "fr": "Nous conseillons d'aider l'élève à préparer son cartable à l'avance et de contacter l'enseignant si besoin.",
      "en": "We advise helping the pupil prepare their schoolbag in advance and contacting the teacher when needed."
    },
    "links": []
  },
  {
    "id": "s11-1",
    "kw": [
      "ولدي مادارش التمارين",
      "عدم إنجاز الواجبات",
      "Devoirs non faits",
      "homework not done"
    ],
    "a": {
      "ar": "ننصح بمراجعة الواجبات مع التلميذ والتواصل مع الأستاذ لمعرفة أسباب عدم إنجازها.",
      "fr": "Nous conseillons de revoir les devoirs avec l'élève et de contacter l'enseignant pour comprendre les raisons de leur non-réalisation.",
      "en": "We advise reviewing the homework with the pupil and contacting the teacher to understand why it was not done."
    },
    "links": []
  },
  {
    "id": "s11-2",
    "kw": [
      "بنتي ضعيفة فالقراية",
      "صعوبات التعلم",
      "Difficultés scolaires",
      "learning difficulties",
      "weak at school"
    ],
    "a": {
      "ar": "يرجى التواصل مع الأستاذ والإدارة لدراسة الصعوبات وتحديد سبل المواكبة المناسبة.",
      "fr": "Veuillez contacter l'enseignant et l'administration pour étudier les difficultés et définir l'accompagnement adapté.",
      "en": "Please contact the teacher and the administration to study the difficulties and determine the appropriate support."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-3",
    "kw": [
      "ولدي ماكيفهمش الدروس",
      "Problème de compréhension",
      "does not understand lessons"
    ],
    "a": {
      "ar": "ننصح بالتواصل مع الأستاذ المعني لتحديد الصعوبات ومساعدة التلميذ على تجاوزها.",
      "fr": "Nous conseillons de contacter l'enseignant concerné afin d'identifier les difficultés et d'aider l'élève à les surmonter.",
      "en": "We advise contacting the teacher concerned to identify the difficulties and help the pupil overcome them."
    },
    "links": []
  },
  {
    "id": "s11-4",
    "kw": [
      "ولدي ماكيبغيش يقرا",
      "manque de motivation",
      "not motivated",
      "refuses to study"
    ],
    "a": {
      "ar": "من المهم تشجيع التلميذ وفهم أسباب فقدان الرغبة في التعلم، بالتنسيق مع الأسرة والأستاذ.",
      "fr": "Il est important d'encourager l'élève et de comprendre les raisons de sa perte de motivation, en coordination avec la famille et l'enseignant.",
      "en": "It is important to encourage the pupil and understand the reasons for the loss of motivation, in coordination with the family and the teacher."
    },
    "links": []
  },
  {
    "id": "s11-5",
    "kw": [
      "ولدي كيشوش فالقسم",
      "مشاكل السلوك",
      "Problème de comportement",
      "behavior problem",
      "misbehaves"
    ],
    "a": {
      "ar": "يرجى التواصل مع الأستاذ والإدارة لدراسة الوضع ومواكبة التلميذ تربوياً.",
      "fr": "Veuillez contacter l'enseignant et l'administration pour étudier la situation et accompagner l'élève sur le plan éducatif.",
      "en": "Please contact the teacher and the administration to study the situation and support the pupil educationally."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-6",
    "kw": [
      "ولدي تعرض للتنمر",
      "بنتي كيضايقوها",
      "Harcèlement scolaire",
      "Bullying",
      "bullying",
      "bullied",
      "bully",
      "harassed",
      "harass"
    ],
    "a": {
      "ar": "نرجو إبلاغ الإدارة فوراً بتفاصيل الواقعة عبر قناة تواصل خاصة لاتخاذ الإجراءات المناسبة وحماية التلميذ.",
      "fr": "Veuillez informer immédiatement l'administration des détails de l'incident via un canal de communication privé, afin de prendre les mesures appropriées et de protéger l'élève.",
      "en": "Please immediately inform the administration of the details of the incident through a private communication channel, so appropriate measures can be taken and the pupil protected."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-7",
    "kw": [
      "ولدي تضارب",
      "شجار بين التلاميذ",
      "Bagarre",
      "fight",
      "fighting"
    ],
    "a": {
      "ar": "يرجى إبلاغ الإدارة بالواقعة لدراسة الوضع واتخاذ الإجراءات التربوية المناسبة.",
      "fr": "Veuillez informer l'administration de l'incident afin d'étudier la situation et de prendre les mesures éducatives appropriées.",
      "en": "Please inform the administration of the incident so the situation can be reviewed and appropriate educational measures taken."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-8",
    "kw": [
      "ضاعت لولدي شي حاجة",
      "حاجة ضايعة",
      "Objet perdu",
      "lost item",
      "lost something"
    ],
    "a": {
      "ar": "يرجى إبلاغ الإدارة ووصف الشيء المفقود للمساعدة في البحث عنه.",
      "fr": "Veuillez informer l'administration et décrire l'objet perdu pour aider à le retrouver.",
      "en": "Please inform the administration and describe the lost item to help find it."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-9",
    "kw": [
      "ولدي نسى المحفظة",
      "Cartable oublié",
      "forgot schoolbag"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للاستفسار عن المحفظة.",
      "fr": "Veuillez contacter l'administration pour vous renseigner sur le cartable.",
      "en": "Please contact the administration to ask about the schoolbag."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s11-10",
    "kw": [
      "بغيت نعرف المستوى ديال ولدي",
      "متابعة التلميذ",
      "Suivi scolaire",
      "child progress",
      "child level",
      "follow up"
    ],
    "a": {
      "ar": "يمكنكم طلب لقاء مع الأستاذ المعني للاطلاع على تقدم التلميذ ومستواه الدراسي.",
      "fr": "Vous pouvez demander un rendez-vous avec l'enseignant concerné pour suivre les progrès et le niveau de l'élève.",
      "en": "You can request a meeting with the teacher concerned to review the pupil's progress and level."
    },
    "links": []
  },
  {
    "id": "s11-11",
    "kw": [
      "بغيت نهضر مع الأستاذ",
      "مقابلة الأستاذ",
      "Contacter le professeur",
      "talk to the teacher",
      "meet the teacher"
    ],
    "a": {
      "ar": "يرجى التنسيق مع الإدارة لترتيب التواصل مع الأستاذ المعني.",
      "fr": "Veuillez vous coordonner avec l'administration pour organiser une communication avec l'enseignant concerné.",
      "en": "Please coordinate with the administration to arrange communication with the teacher concerned."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s12-0",
    "kw": [
      "فوقاش الفروض",
      "توقيت الامتحانات",
      "Dates des examens",
      "Contrôles",
      "exam dates",
      "test dates",
      "exams"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة أو الأستاذ المعني لمعرفة مواعيد الفروض والامتحانات.",
      "fr": "Veuillez contacter l'administration ou l'enseignant concerné pour connaître les dates des contrôles et des examens.",
      "en": "Please contact the administration or the teacher concerned to learn the dates of tests and exams."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s12-1",
    "kw": [
      "بغيت برنامج الفروض",
      "Planning des contrôles",
      "exam schedule",
      "test planning"
    ],
    "a": {
      "ar": "يمكنكم طلب برنامج الفروض الخاص بالمستوى الدراسي من الإدارة.",
      "fr": "Vous pouvez demander le calendrier des contrôles de votre niveau auprès de l'administration.",
      "en": "You can request the test schedule for your level from the administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s12-2",
    "kw": [
      "ولدي غاب فالفرض",
      "Examen manqué",
      "Contrôle raté",
      "missed exam",
      "absent at test"
    ],
    "a": {
      "ar": "يرجى التواصل مع الأستاذ والإدارة لمعرفة الإجراءات المعتمدة في هذه الحالة.",
      "fr": "Veuillez contacter l'enseignant et l'administration pour connaître les procédures appliquées dans ce cas.",
      "en": "Please contact the teacher and the administration to learn the procedures applied in this case."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s12-3",
    "kw": [
      "فوقاش النقط",
      "النتائج",
      "Résultats scolaires",
      "results",
      "grades out"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة موعد الإعلان عن النتائج.",
      "fr": "Veuillez contacter l'administration pour connaître la date d'annonce des résultats.",
      "en": "Please contact the administration to find out when the results will be announced."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s12-4",
    "kw": [
      "عندي مشكل فالنقطة",
      "مراجعة النقطة",
      "Réclamation de note",
      "grade problem",
      "grade review"
    ],
    "a": {
      "ar": "يرجى التواصل مع الأستاذ المعني أو الإدارة لدراسة طلب المراجعة.",
      "fr": "Veuillez contacter l'enseignant concerné ou l'administration pour étudier la demande de révision.",
      "en": "Please contact the teacher concerned or the administration to review the grade revision request."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s13-0",
    "kw": [
      "واش كتديرو الأنشطة",
      "الأنشطة المدرسية",
      "Activités scolaires",
      "activities",
      "school activities"
    ],
    "a": {
      "ar": "يمكنكم متابعة أخبار الأنشطة التربوية والثقافية عبر الموقع الرسمي للمؤسسة.",
      "fr": "Vous pouvez suivre les actualités des activités éducatives et culturelles sur le site officiel de l'établissement.",
      "en": "You can follow news of educational and cultural activities on the school's official website."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      }
    ]
  },
  {
    "id": "s13-1",
    "kw": [
      "واش عندكم الرياضة",
      "Sport",
      "Activités sportives",
      "sports",
      "sport"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة الأنشطة الرياضية المبرمجة.",
      "fr": "Veuillez contacter l'administration pour connaître les activités sportives programmées.",
      "en": "Please contact the administration to learn about the scheduled sports activities."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s13-2",
    "kw": [
      "واش كتديرو الرحلات",
      "الرحلات المدرسية",
      "Sorties scolaires",
      "Excursions",
      "trips",
      "school trips",
      "excursions"
    ],
    "a": {
      "ar": "يمكنكم الاستفسار لدى الإدارة عن الرحلات المدرسية المبرمجة وشروط المشاركة.",
      "fr": "Vous pouvez vous renseigner auprès de l'administration sur les sorties scolaires programmées et les conditions de participation.",
      "en": "You can ask the administration about scheduled school trips and participation conditions."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s13-3",
    "kw": [
      "واش عندكم النوادي",
      "Clubs scolaires",
      "Club",
      "clubs"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للاطلاع على النوادي والأنشطة المتاحة.",
      "fr": "Veuillez contacter l'administration pour découvrir les clubs et activités disponibles.",
      "en": "Please contact the administration to discover the available clubs and activities."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s13-4",
    "kw": [
      "فين نشوف الصور",
      "صور الأنشطة",
      "Galerie photos",
      "Photos",
      "photos",
      "gallery"
    ],
    "a": {
      "ar": "يمكنكم متابعة الصور والأخبار المنشورة عبر الموقع الرسمي للمؤسسة.",
      "fr": "Vous pouvez suivre les photos et actualités publiées sur le site officiel de l'établissement.",
      "en": "You can follow the photos and news published on the school's official website."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      }
    ]
  },
  {
    "id": "s13-5",
    "kw": [
      "واش كتديرو الحفلات",
      "الاحتفالات",
      "Fêtes scolaires",
      "parties",
      "celebrations",
      "events"
    ],
    "a": {
      "ar": "يمكنكم متابعة إعلانات المؤسسة لمعرفة الاحتفالات والمناسبات المبرمجة.",
      "fr": "Vous pouvez suivre les annonces de l'établissement pour connaître les fêtes et événements programmés.",
      "en": "You can follow the school's announcements to learn about scheduled celebrations and events."
    },
    "links": [
      {
        "label": "UI.actPage",
        "url": "/activities.html"
      }
    ]
  },
  {
    "id": "s14-0",
    "kw": [
      "واش كاين الدعم",
      "دروس الدعم",
      "Cours de soutien",
      "Soutien scolaire",
      "tutoring",
      "support classes"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة برامج الدعم المدرسي المتاحة.",
      "fr": "Veuillez contacter l'administration pour connaître les programmes de soutien scolaire disponibles.",
      "en": "Please contact the administration to learn about the available tutoring programs."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-1",
    "kw": [
      "واش عندكم المطعم",
      "Cantine",
      "Restauration scolaire",
      "canteen",
      "cafeteria",
      "lunch"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للتأكد من توفر خدمة الإطعام المدرسي.",
      "fr": "Veuillez contacter l'administration pour vérifier la disponibilité du service de restauration scolaire.",
      "en": "Please contact the administration to check whether the school canteen service is available."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-2",
    "kw": [
      "استعمال الزمن",
      "التوقيت المدرسي",
      "Emploi du temps",
      "EDT",
      "timetable",
      "schedule"
    ],
    "a": {
      "ar": "يرجى تحديد المستوى والقسم والتواصل مع الإدارة للحصول على استعمال الزمن.",
      "fr": "Veuillez préciser le niveau et la classe, puis contacter l'administration pour obtenir l'emploi du temps.",
      "en": "Please specify the level and class, then contact the administration to get the timetable."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-3",
    "kw": [
      "فوقاش الدخول",
      "وقت الخروج",
      "Horaires scolaires",
      "school hours",
      "start time",
      "end time"
    ],
    "a": {
      "ar": "يختلف التوقيت المدرسي حسب المستوى والقسم. يرجى التواصل مع الإدارة لمعرفة التوقيت المعتمد.",
      "fr": "Les horaires varient selon le niveau et la classe. Veuillez contacter l'administration pour connaître les horaires appliqués.",
      "en": "School hours vary by level and class. Please contact the administration to learn the applied hours."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-4",
    "kw": [
      "واش غدا عطلة",
      "العطل المدرسية",
      "Vacances scolaires",
      "Jour férié",
      "holidays",
      "vacation",
      "day off"
    ],
    "a": {
      "ar": "يرجى متابعة إعلانات المؤسسة أو التواصل مع الإدارة للتأكد من مواعيد العطل.",
      "fr": "Veuillez suivre les annonces de l'établissement ou contacter l'administration pour confirmer les dates des vacances.",
      "en": "Please follow the school's announcements or contact the administration to confirm holiday dates."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-5",
    "kw": [
      "واش عندكم لباس موحد",
      "الزي المدرسي",
      "Uniforme scolaire",
      "uniform",
      "dress code"
    ],
    "a": {
      "ar": "يرجى الاستفسار لدى الإدارة عن متطلبات اللباس المدرسي.",
      "fr": "Veuillez vous renseigner auprès de l'administration sur les exigences concernant la tenue scolaire.",
      "en": "Please ask the administration about the school dress requirements."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s14-6",
    "kw": [
      "شنو الأدوات المطلوبة",
      "لائحة الكتب",
      "Fournitures scolaires",
      "Liste des fournitures",
      "school supplies",
      "book list"
    ],
    "a": {
      "ar": "يمكنكم الحصول على لائحة الكتب والأدوات المدرسية من الإدارة حسب المستوى الدراسي.",
      "fr": "Vous pouvez obtenir la liste des livres et fournitures scolaires auprès de l'administration selon le niveau.",
      "en": "You can get the list of books and school supplies from the administration according to the level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s15-0",
    "kw": [
      "بغيت ندير شكاية",
      "عندي مشكل",
      "Réclamation",
      "Chikaya",
      "complaint",
      "problem",
      "reclamation"
    ],
    "a": {
      "ar": "نأسف لوجود مشكلة. يرجى التواصل مع إدارة المؤسسة لتقديم شكايتكم ودراسة الموضوع.",
      "fr": "Nous sommes désolés pour ce problème. Veuillez contacter l'administration de l'établissement pour déposer votre réclamation et étudier le sujet.",
      "en": "We are sorry about this problem. Please contact the school administration to submit your complaint and review the matter."
    },
    "links": [
      {
        "label": "UI.compPage",
        "url": "/complaints.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s15-1",
    "kw": [
      "بغيت نقدم اقتراح",
      "عندي فكرة",
      "Suggestion",
      "Proposition",
      "suggestion",
      "idea"
    ],
    "a": {
      "ar": "نرحب باقتراحاتكم الهادفة إلى تطوير خدمات المؤسسة، ويمكنكم مشاركتها مع الإدارة.",
      "fr": "Nous accueillons vos suggestions visant à améliorer les services de l'établissement, et vous pouvez les partager avec l'administration.",
      "en": "We welcome your suggestions to improve the school's services, and you can share them with the administration."
    },
    "links": [
      {
        "label": "UI.compPage",
        "url": "/complaints.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s15-2",
    "kw": [
      "بغيت نعطي رأيي",
      "تقييم المدرسة",
      "Avis",
      "Témoignage",
      "feedback",
      "review",
      "opinion"
    ],
    "a": {
      "ar": "نشكركم على اهتمامكم. يمكنكم مشاركة رأيكم وتجربتكم مع إدارة المؤسسة.",
      "fr": "Nous vous remercions de votre intérêt. Vous pouvez partager votre avis et votre expérience avec l'administration de l'établissement.",
      "en": "Thank you for your interest. You can share your opinion and experience with the school administration."
    },
    "links": [
      {
        "label": "UI.compPage",
        "url": "/complaints.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s15-3",
    "kw": [
      "ماعجباتنيش الخدمة",
      "Je ne suis pas satisfait",
      "not satisfied",
      "unhappy"
    ],
    "a": {
      "ar": "نأسف لأن تجربتكم لم تكن في مستوى توقعاتكم. يرجى التواصل مع الإدارة لتوضيح ملاحظاتكم ودراسة الحلول الممكنة.",
      "fr": "Nous sommes désolés que votre expérience n'ait pas été à la hauteur de vos attentes. Veuillez contacter l'administration pour préciser vos remarques et étudier les solutions possibles.",
      "en": "We are sorry your experience did not meet your expectations. Please contact the administration to explain your remarks and study possible solutions."
    },
    "links": [
      {
        "label": "UI.compPage",
        "url": "/complaints.html"
      },
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s16-0",
    "kw": [
      "واش كاين خدمة",
      "بغيت نخدم عندكم",
      "Recrutement",
      "Offre d'emploi",
      "Travail",
      "job",
      "work",
      "hiring",
      "vacancy"
    ],
    "a": {
      "ar": "شكراً لاهتمامكم بالعمل لدى مؤسسة النضج. يرجى التواصل مع الإدارة لمعرفة فرص العمل المتاحة.",
      "fr": "Merci de votre intérêt à travailler à l'Institution Annodje. Veuillez contacter l'administration pour connaître les opportunités d'emploi disponibles.",
      "en": "Thank you for your interest in working at Institution Annodje. Please contact the administration to learn about available job opportunities."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s16-1",
    "kw": [
      "أنا أستاذ وبغيت نخدم",
      "Enseignant",
      "Professeur",
      "Candidature",
      "teacher job",
      "apply as teacher"
    ],
    "a": {
      "ar": "يمكنكم تقديم ترشيحكم وسيرتكم الذاتية إلى إدارة المؤسسة.",
      "fr": "Vous pouvez présenter votre candidature et votre CV à l'administration de l'établissement.",
      "en": "You can submit your application and CV to the school administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s16-2",
    "kw": [
      "بغيت ندفع CV",
      "Envoyer CV",
      "Déposer candidature",
      "send cv",
      "submit cv"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة لمعرفة الطريقة المعتمدة لتقديم السيرة الذاتية.",
      "fr": "Veuillez contacter l'administration pour connaître la méthode officielle de dépôt du CV.",
      "en": "Please contact the administration to learn the official way to submit your CV."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  },
  {
    "id": "s16-3",
    "kw": [
      "بغيت ندير سطاج",
      "تدريب",
      "Stage",
      "internship",
      "stage"
    ],
    "a": {
      "ar": "يرجى التواصل مع الإدارة للاستفسار عن فرص التدريب المتاحة وشروطها.",
      "fr": "Veuillez contacter l'administration pour vous renseigner sur les stages disponibles et leurs conditions.",
      "en": "Please contact the administration to ask about available internships and their conditions."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      },
      {
        "label": UI.contactPage,
        "url": "/contact.html"
      }
    ]
  }
];
  var FB = {
  "unknown": {
    "ar": "عذراً، لم أتمكن من فهم سؤالكم. هل يمكنكم إعادة صياغته؟ يمكنني مساعدتكم في التسجيل والأثمنة والنقل المدرسي والوثائق والتواصل مع الإدارة.",
    "fr": "Désolé, je n'ai pas pu comprendre votre question. Pouvez-vous la reformuler ? Je peux vous aider sur l'inscription, les frais, le transport scolaire, les documents et le contact avec l'administration.",
    "en": "Sorry, I could not understand your question. Could you rephrase it? I can help with registration, fees, school transport, documents and contacting the administration."
  },
  "noinfo": {
    "ar": "شكراً على سؤالكم. لا تتوفر لدي حالياً معلومات مؤكدة بهذا الخصوص. يرجى التواصل مع إدارة مؤسسة النضج للحصول على إجابة دقيقة.",
    "fr": "Merci pour votre question. Je ne dispose pas actuellement d'informations confirmées à ce sujet. Veuillez contacter l'administration de l'Institution Annodje pour obtenir une réponse précise.",
    "en": "Thank you for your question. I currently do not have confirmed information about this. Please contact the Institution Annodje administration for an accurate answer."
  },
  "outscope": {
    "ar": "أنا المساعد الذكي لمؤسسة النضج، وأختص بالإجابة عن الأسئلة المتعلقة بالمؤسسة وخدماتها التربوية والإدارية.",
    "fr": "Je suis l'assistant intelligent de l'Institution Annodje, et je réponds aux questions concernant l'établissement et ses services éducatifs et administratifs.",
    "en": "I am the smart assistant of Institution Annodje, and I answer questions about the school and its educational and administrative services."
  },
  "personal": {
    "ar": "حفاظاً على الخصوصية، لا يمكنني مشاركة المعلومات الشخصية. يرجى التواصل مباشرة مع الإدارة.",
    "fr": "Par respect de la confidentialité, je ne peux pas partager d'informations personnelles. Veuillez contacter directement l'administration.",
    "en": "To protect privacy, I cannot share personal information. Please contact the administration directly."
  },
  "rude": {
    "ar": "نرجو منكم احترام قواعد التواصل. يسعدني مساعدتكم في جميع الاستفسارات المتعلقة بالمؤسسة.",
    "fr": "Nous vous prions de respecter les règles de communication. Je serai ravi de vous aider pour toute question concernant l'établissement.",
    "en": "Please respect the rules of communication. I am happy to help with any questions about the school."
  }
};
  var GREETING = {"ar": "👋 مرحباً بكم في مؤسسة النضج! أنا مساعدكم الذكي، كيف يمكنني مساعدتكم؟\nيمكنكم كتابة سؤالكم بالعربية أو الدارجة أو الفرنسية.", "fr": "👋 Bienvenue à l'Institution Annodje ! Je suis votre assistant intelligent, comment puis-je vous aider ? Vous pouvez écrire votre question en arabe, en darija ou en français.", "en": "👋 Welcome to Institution Annodje! I am your smart assistant, how can I help you? You can write your question in Arabic, Darija or French."};
  var CHIPS = [
  {
    "ar": "📝 التسجيل والالتحاق بالمؤسسة",
    "fr": "📝 Inscription et admission",
    "en": "📝 Registration and admission",
    "target": "s5-0"
  },
  {
    "ar": "💰 الأثمنة وواجبات التمدرس",
    "fr": "💰 Frais et mensualités",
    "en": "💰 Fees and tuition",
    "target": "s6-0"
  },
  {
    "ar": "🚌 النقل المدرسي",
    "fr": "🚌 Transport scolaire",
    "en": "🚌 School transport",
    "target": "s7-0"
  },
  {
    "ar": "📚 المستويات الدراسية",
    "fr": "📚 Niveaux scolaires",
    "en": "📚 School levels",
    "target": "s4-0"
  },
  {
    "ar": "📄 الشهادات والوثائق",
    "fr": "📄 Certificats et documents",
    "en": "📄 Certificates and documents",
    "target": "s9-0"
  },
  {
    "ar": "🎨 الأنشطة المدرسية",
    "fr": "🎨 Activités scolaires",
    "en": "🎨 School activities",
    "target": "s13-0"
  },
  {
    "ar": "📞 التواصل مع الإدارة",
    "fr": "📞 Contacter l'administration",
    "en": "📞 Contact the administration",
    "target": "s8-0"
  },
  {
    "ar": "🏫 معلومات عن المؤسسة",
    "fr": "🏫 À propos de l'établissement",
    "en": "🏫 About the school",
    "target": "s3-0"
  }
];

  var CSS = ''
    + '#npa-launcher{position:fixed;bottom:18px;inset-inline-end:18px;z-index:1900;border:0;cursor:pointer;'
    + 'background:#1d3f66;color:#fff;border-radius:999px;padding:12px 20px;font-family:inherit;font-size:15px;font-weight:600;'
    + 'box-shadow:0 10px 26px rgba(16,42,66,.35);display:flex;align-items:center;gap:8px}'
    + '#npa-panel{position:fixed;bottom:82px;inset-inline-end:14px;z-index:1901;width:min(372px,calc(100vw - 28px));'
    + 'height:min(560px,calc(100dvh - 110px));background:#fff;border-radius:18px;overflow:hidden;'
    + 'box-shadow:0 18px 50px rgba(10,26,45,.35);display:none;flex-direction:column;font-family:inherit}'
    + '#npa-panel.open{display:flex}'
    + '.npa-head{background:#1d3f66;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + '.npa-head b{font-size:15px;font-weight:700}'
    + '.npa-close{background:transparent;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;padding:2px 6px}'
    + '.npa-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#f3f0e9}'
    + '.npa-msg{max-width:88%;display:flex;flex-direction:column;gap:6px}'
    + '.npa-msg--bot{align-self:flex-start}'
    + '.npa-msg--user{align-self:flex-end}'
    + '.npa-bubble{padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.7;white-space:pre-line}'
    + '.npa-msg--bot .npa-bubble{background:#fff;color:#1c2733;border:1px solid #e4dfd2;border-start-start-radius:4px}'
    + '.npa-msg--user .npa-bubble{background:#1d3f66;color:#fff;border-start-end-radius:4px}'
    + '.npa-acts{display:flex;flex-wrap:wrap;gap:6px}'
    + '.npa-act{display:inline-block;border:1px solid #1d3f66;color:#1d3f66;background:#fff;border-radius:999px;'
    + 'padding:6px 13px;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;font-family:inherit}'
    + '.npa-act:hover{background:#1d3f66;color:#fff}'
    + '.npa-chips{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px 4px;background:#fff;border-top:1px solid #e7e2d6}'
    + '.npa-chip{border:1px solid #d8d2c2;background:#fbfaf6;color:#1d3f66;border-radius:999px;padding:6px 12px;'
    + 'font-size:13px;cursor:pointer;font-family:inherit;font-weight:600}'
    + '.npa-chip:hover{background:#1d3f66;color:#fff;border-color:#1d3f66}'
    + '.npa-input{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e7e2d6}'
    + '.npa-input input{flex:1;min-width:0;border:1px solid #d8d2c2;border-radius:999px;padding:9px 14px;font-size:14px;font-family:inherit}'
    + '.npa-input input:focus{outline:2px solid #1d3f66;outline-offset:-1px}'
    + '.npa-send{border:0;background:#1d3f66;color:#fff;border-radius:999px;padding:0 16px;font-size:15px;cursor:pointer;font-family:inherit}'
    + '.npa-form{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid #e4dfd2;border-radius:14px;padding:12px}'
    + '.npa-form input,.npa-form select{border:1px solid #d8d2c2;border-radius:10px;padding:8px 12px;font-size:14px;font-family:inherit;width:100%;box-sizing:border-box}'
    + '@media (max-width:480px){#npa-panel{inset-inline-end:10px;width:calc(100vw - 20px);bottom:78px;height:min(72dvh,600px)}}';

  var root, launcher, panel, msgs, chipsEl, inputEl, greeted = false, open = false;

  function scrollBottom() { msgs.scrollTop = msgs.scrollHeight; }

  function addMsg(text, who) {
    var wrap = document.createElement("div");
    wrap.className = "npa-msg npa-msg--" + who;
    var b = document.createElement("div");
    b.className = "npa-bubble";
    b.textContent = text;
    wrap.appendChild(b);
    msgs.appendChild(wrap);
    scrollBottom();
    return wrap;
  }

  function addActs(wrap, list) {
    var row = document.createElement("div");
    row.className = "npa-acts";
    list.forEach(function (item) {
      var el;
      if (item.url) {
        el = document.createElement("a");
        el.href = item.url;
        el.target = "_blank";
        el.rel = "noopener";
      } else {
        el = document.createElement("button");
        el.type = "button";
      }
      el.className = "npa-act";
      el.textContent = tr(item.label);
      if (item.action === "appt") {
        el.addEventListener("click", function () {
          window.open(WA_APPT, "_blank", "noopener");
          addMsg(tr(UI.apptDone), "bot");
        });
      } else if (item.action === "map") {
        el.addEventListener("click", function () {
          var w = addMsg(tr(UI.mapYes), "bot");
          addActs(w, [{ label: UI.openMap, url: MAPS }]);
        });
      }
      row.appendChild(el);
    });
    wrap.appendChild(row);
    scrollBottom();
  }

  function answerEntry(e) {
    var w = addMsg(tr(e.a), "bot");
    var acts = [];
    (e.links || []).forEach(function (l) { acts.push(l); });
    if (acts.length) addActs(w, acts);
    if (e.offer) {
      var w2 = addMsg(tr(e.offer.q), "bot");
      addActs(w2, [{ label: UI.yes, action: e.offer.action }]);
    }
  }

  function contactActs(w) {
    addActs(w, [{ label: UI.waBtn, url: WA }, { label: UI.contactPage, url: "/contact.html" }]);
  }

  function reply(text) {
    var toks = tokens(text);
    if (!toks.length) { addMsg(tr(FB.unknown), "bot"); return; }
    var clean = " " + toks.join(" ") + " ";
    if (anyTok(RUDE, toks)) { addMsg(tr(FB.rude), "bot"); return; }
    var pii = anyPhrase(PII_ALONE, clean) || (anyTok(PII_WORD, toks) && anyTok(PII_PERSON, toks));
    if (pii) { var wp = addMsg(tr(FB.personal), "bot"); contactActs(wp); return; }
    var schoolish = anyTok(SCHOOLISH, toks);
    if (!schoolish && anyTok(OUTSCOPE, toks)) { addMsg(tr(FB.outscope), "bot"); return; }
    var res = bestEntries(text, toks, clean);
    if (res.length) {
      answerEntry(res[0].e);
      if (res.length > 1 && res[1].s === res[0].s && res[0].s < 100) answerEntry(res[1].e);
      return;
    }
    if (schoolish) { var wn = addMsg(tr(FB.noinfo), "bot"); contactActs(wn); return; }
    addMsg(tr(FB.unknown), "bot");
  }

  function renderChips() {
    chipsEl.innerHTML = "";
    CHIPS.forEach(function (chip) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "npa-chip";
      c.textContent = tr(chip);
      c.addEventListener("click", function () {
        addMsg(tr(chip), "user");
        for (var i = 0; i < KB.length; i++) {
          if (KB[i].id === chip.target) { answerEntry(KB[i]); return; }
        }
      });
      chipsEl.appendChild(c);
    });
  }

  function applyLang() {
    cur = lang();
    launcher.querySelector("span").textContent = tr(UI.title);
    launcher.setAttribute("aria-label", tr(UI.title));
    panel.querySelector(".npa-head b").textContent = tr(UI.title);
    inputEl.placeholder = tr(UI.placeholder);
    renderChips();
  }

  function setOpen(v) {
    open = v;
    panel.classList.toggle("open", open);
    if (open && !greeted) {
      greeted = true;
      addMsg(tr(GREETING), "bot");
    }
    if (open) scrollBottom();
  }

  function build() {
    cur = lang();
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);

    launcher = document.createElement("button");
    launcher.id = "npa-launcher";
    launcher.type = "button";
    launcher.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg><span></span>';
    launcher.addEventListener("click", function () { setOpen(!open); });

    panel = document.createElement("div");
    panel.id = "npa-panel";
    panel.setAttribute("role", "dialog");

    var head = document.createElement("div");
    head.className = "npa-head";
    var t = document.createElement("b");
    var close = document.createElement("button");
    close.type = "button";
    close.className = "npa-close";
    close.setAttribute("aria-label", "×");
    close.textContent = "×";
    close.addEventListener("click", function () { setOpen(false); });
    head.appendChild(t); head.appendChild(close);

    msgs = document.createElement("div");
    msgs.className = "npa-msgs";

    chipsEl = document.createElement("div");
    chipsEl.className = "npa-chips";

    var inputWrap = document.createElement("div");
    inputWrap.className = "npa-input";
    inputEl = document.createElement("input");
    inputEl.type = "text";
    var sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "npa-send";
    sendBtn.textContent = "➤";
    function doSend() {
      var v = inputEl.value.trim();
      if (!v) return;
      inputEl.value = "";
      addMsg(v, "user");
      reply(v);
    }
    sendBtn.addEventListener("click", doSend);
    inputEl.addEventListener("keydown", function (ev) { if (ev.key === "Enter") doSend(); });
    inputWrap.appendChild(inputEl); inputWrap.appendChild(sendBtn);

    panel.appendChild(head); panel.appendChild(msgs); panel.appendChild(chipsEl); panel.appendChild(inputWrap);
    root.appendChild(launcher); root.appendChild(panel);

    applyLang();

    new MutationObserver(function () {
      if (lang() !== cur) applyLang();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

    if (/[?&]bot=open\b/.test(location.search)) setOpen(true);
  }

  function init() {
    if (document.getElementById("npa-launcher")) return;
    root = document.createElement("div");
    root.id = "npa-root";
    document.body.appendChild(root);
    build();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
