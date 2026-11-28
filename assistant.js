/* assistant.js — مساعد أولياء الأمور | Parents helper — Institution Annodje
   FAQ bot, no external service, no keys. Facts provided by the school only. */
(function () {
  "use strict";

  var WA = "https://wa.me/212671979707";
  var WA_APPT = "https://wa.me/212671979707?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C+%D8%A3%D8%B1%D9%8A%D8%AF+%D8%AD%D8%AC%D8%B2+%D9%85%D9%88%D8%B9%D8%AF+%D9%84%D8%B2%D9%8A%D8%A7%D8%B1%D8%A9+%D8%A7%D9%84%D9%85%D8%A4%D8%B3%D8%B3%D8%A9.";
  var MAPS = "https://maps.app.goo.gl/ngPzbbyXg7Pga2uy5";
  var REG = "/registration.html";

  var cur = "ar";
  function lang() {
    var h = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
    if (h === "fr" || h === "en" || h === "ar") return h;
    try { var s = localStorage.getItem("nudge-language"); if (s === "fr" || s === "en") return s; } catch (e) {}
    return "ar";
  }
  function tr(t) { return t[cur] !== undefined ? t[cur] : t.ar; }

  var UI = {
    title: { ar: "المساعد الذكي", fr: "Assistant intelligent", en: "Smart assistant" },
    placeholder: { ar: "كتب سؤالك هنا...", fr: "Écrivez votre question...", en: "Type your question..." },
    greeting: {
      ar: "مرحبا بك! أنا المساعد الذكي ديال موقع مؤسسة النضج. سولني على المستويات، أوقات العمل، التسجيل ولا الموقع.",
      fr: "Bienvenue ! Je suis l'assistant intelligent du site de l'Institution Annodje. Posez-moi vos questions sur les niveaux, les horaires, l'inscription ou l'adresse.",
      en: "Welcome! I'm the smart assistant of the Institution Annodje website. Ask me about levels, working hours, registration or the location."
    },
    fallback: {
      ar: "سمح ليا، ما عنديش جواب مؤكد على هاد السؤال. تقدر تسول إدارة المؤسسة مباشرة على واتساب:",
      fr: "Désolé, je n'ai pas de réponse sûre à cette question. Vous pouvez demander directement à l'administration sur WhatsApp :",
      en: "Sorry, I don't have a reliable answer for that. You can ask the school administration directly on WhatsApp:"
    },
    waBtn: { ar: "واتساب المدرسة", fr: "WhatsApp de l'école", en: "School WhatsApp" },
    yes: { ar: "نعم", fr: "Oui", en: "Yes" },
    openMap: { ar: "فتح الخريطة ↗", fr: "Ouvrir la carte ↗", en: "Open the map ↗" },
    regPage: { ar: "صفحة التسجيل", fr: "Page d'inscription", en: "Registration page" },
    apptDone: {
      ar: "تفتح واتساب برسالة جاهزة لطلب موعد الزيارة، غير صيفطها.",
      fr: "WhatsApp s'est ouvert avec un message prêt pour demander une visite, il ne reste qu'à l'envoyer.",
      en: "WhatsApp opened with a ready message requesting a visit appointment, just send it."
    },
    mapYes: {
      ar: "العنوان: ESP 2، Bd Bouakkaz، حي المحاميد، مراكش.",
      fr: "Adresse : ESP 2, Bd Bouakkaz, quartier Al Mhamid, Marrakech.",
      en: "Address: ESP 2, Bd Bouakkaz, Al Mhamid, Marrakech."
    },
    formBtn: { ar: "اطلب أن نتصل بك", fr: "Demander un rappel", en: "Request a call back" },
    formName: { ar: "الاسم الكامل", fr: "Nom complet", en: "Full name" },
    formLevel: { ar: "المستوى الدراسي", fr: "Niveau scolaire", en: "School level" },
    formPhone: { ar: "رقم الهاتف", fr: "Numéro de téléphone", en: "Phone number" },
    formSend: { ar: "إرسال عبر واتساب", fr: "Envoyer via WhatsApp", en: "Send via WhatsApp" },
    formDone: {
      ar: "تفتح واتساب برسالة فيها المعلومات ديالك، غير صيفطها وغتوصل للإدارة.",
      fr: "WhatsApp s'est ouvert avec vos informations, il ne reste qu'à envoyer le message à l'administration.",
      en: "WhatsApp opened with your details, just send the message to the administration."
    },
    chips: {
      levels: { ar: "المستويات", fr: "Niveaux", en: "Levels" },
      hours: { ar: "أوقات العمل", fr: "Horaires", en: "Hours" },
      reg: { ar: "التسجيل", fr: "Inscription", en: "Registration" },
      location: { ar: "الموقع", fr: "Adresse", en: "Location" },
      contact: { ar: "تواصل معنا", fr: "Contact", en: "Contact" }
    }
  };

  var LEVELS = ["التعليم الأولي", "التعليم الابتدائي", "التعليم الإعدادي", "التعليم الثانوي"];

  var KB = [
    {
      id: "fees",
      kw: ["ثمن", "مصاريف", "رسوم", "فلوس", "بشحال", "شحال", "تكلفه", "شهري", "شهريه", "واجب شهري", "mensualite", "mensuels", "monthly", "tarif", "prix", "frais", "cout", "combien", "price", "cost", "fee", "fees", "tuition", "much"],
      a: {
        ar: "مصاريف التسجيل: خاص تزور المؤسسة مباشرة باش تطلع عليها. ما عنديش أي ثمن نعطيك هنا.",
        fr: "Frais d'inscription : il faut visiter l'établissement sur place pour les connaître. Je n'ai aucun prix à vous donner ici.",
        en: "Registration fees: you need to visit the school in person to learn about them. I have no price to give you here."
      },
      offer: {
        q: {
          ar: "هل تريد أن نحجز لك موعدا لزيارة المؤسسة؟",
          fr: "Voulez-vous que nous réservions un rendez-vous pour visiter l'établissement ?",
          en: "Would you like us to book an appointment to visit the school?"
        },
        action: "appt"
      }
    },
    {
      id: "hours",
      kw: ["اوقات", "ساعات", "الدوام", "وقت", "متي", "horaire", "heure", "heures", "ouvert", "quand", "hour", "hours", "schedule", "open", "when"],
      a: {
        ar: "أوقات عمل الإدارة:\n• الاثنين إلى الخميس: من 8:00 إلى 15:00\n• الجمعة: من 8:00 إلى 11:30\n• السبت: من 9:00 إلى 12:00",
        fr: "Horaires de l’administration :\n• Lundi à jeudi : 8h00 - 15h00\n• Vendredi : 8h00 - 11h30\n• Samedi : 9h00 - 12h00",
        en: "Administration hours:\n• Monday to Thursday: 8:00 - 15:00\n• Friday: 8:00 - 11:30\n• Saturday: 9:00 - 12:00"
      }
    },
    {
      id: "location",
      kw: ["عنوان", "فين", "المكان", "الموقع", "خريطه", "مراكش", "adresse", "localisation", "situe", "marrakech", "ou", "address", "location", "where", "map"],
      a: {
        ar: "المؤسسة كاينة فحي المحاميد بمراكش، شارع بوعكاز (Bd Bouakkaz).",
        fr: "L'établissement se trouve au quartier Al Mhamid à Marrakech, Bd Bouakkaz.",
        en: "The school is in the Al Mhamid district of Marrakech, on Bd Bouakkaz."
      },
      offer: {
        q: {
          ar: "واش بغيتي نعطيك الموقع ديال المؤسسة؟",
          fr: "Voulez-vous que je vous donne la localisation de l'établissement ?",
          en: "Would you like me to give you the school's location?"
        },
        action: "map"
      }
    },
    {
      id: "registration",
      kw: ["تسجيل", "نسجل", "سجل", "online registration", "inscription en ligne", "قبول", "inscription", "inscrire", "admission", "dossier", "register", "registration", "enroll", "enrol", "apply", "join"],
      a: {
        ar: "باش تسجل ابنك ولا ابنتك، تقدر تعمر طلب التسجيل فصفحة التسجيل على الموقع، ولا تواصل مباشرة مع إدارة المؤسسة على واتساب.",
        fr: "Pour inscrire votre enfant, vous pouvez remplir la demande sur la page d'inscription du site, ou contacter directement l'administration sur WhatsApp.",
        en: "To register your child, you can fill in the request on the site's registration page, or contact the administration directly on WhatsApp."
      },
      links: [
        { label: UI.regPage, url: REG },
        { label: UI.waBtn, url: WA }
      ]
    },
    {
      id: "levels",
      kw: ["مستويات", "مستوي", "الاقسام", "سنوات", "ابتدائي", "اعدادي", "ثانوي", "اولي", "niveau", "niveaux", "primaire", "college", "lycee", "maternelle", "cycle", "level", "levels", "grade", "primary", "middle", "secondary", "preschool", "stage", "stages"],
      a: {
        ar: "المستويات المتوفرة فمؤسسة النضج:\n• التعليم الأولي\n• الابتدائي: من الأول إلى السادس\n• الإعدادي: من الأولى إلى الثالثة\n• الثانوي",
        fr: "Les niveaux disponibles à l'Institution Annodje :\n• Maternelle\n• Primaire : de la 1ère à la 6ème année\n• Collège : de la 1ère à la 3ème année\n• Lycée",
        en: "Available levels at Institution Annodje:\n• Preschool\n• Primary: grades 1 to 6\n• Middle school: years 1 to 3\n• Secondary school"
      }
    },
    {
      id: "activities",
      kw: ["انشطه", "نشاط", "رياضه", "خرجات", "رحلات", "نوادي", "activite", "activites", "sortie", "sorties", "club", "sport", "activity", "activities", "trip", "clubs"],
      a: {
        ar: "المؤسسة كتدير بزاف د الأنشطة. تقدر تشوفها كلها فصفحة الأنشطة:",
        fr: "L'établissement propose beaucoup d'activités. Vous pouvez toutes les découvrir sur la page des activités :",
        en: "The school runs many activities. You can see them all on the activities page:"
      },
      links: [{ label: { ar: "صفحة الأنشطة", fr: "Page des activités", en: "Activities page" }, url: "/activities.html" }]
    },
    {
      id: "certificates",
      kw: ["شهاده", "شهادات", "وثيقه", "certificat", "certificats", "attestation", "certificate", "document"],
      a: {
        ar: "لطلب شهادة مدرسية، عمر الطلب فصفحة الشهادات فالموقع:",
        fr: "Pour demander un certificat scolaire, remplissez la demande sur la page des certificats :",
        en: "To request a school certificate, fill in the request on the certificates page:"
      },
      links: [{ label: { ar: "طلب شهادة", fr: "Demander un certificat", en: "Request a certificate" }, url: "/certificates.html" }]
    },
    {
      id: "transport",
      kw: ["نقل", "توصيل", "حافله", "باص", "طاكسي", "transport", "bus", "navette", "shuttle"],
      a: {
        ar: "نعم، المؤسسة كتوفر النقل المدرسي. لأي تفاصيل، تواصل مع الإدارة على واتساب المدرسة.",
        fr: "Oui, l'établissement propose le transport scolaire. Pour plus de détails, contactez l'administration sur WhatsApp.",
        en: "Yes, the school offers school transport. For details, contact the administration on WhatsApp."
      },
      links: [{ label: UI.waBtn, url: WA }]
    },
    {
      id: "teachers",
      kw: ["استاذ", "اساتذه", "الاطر", "مدرس", "بيداغوجيا", "professeur", "enseignant", "pedagogie", "equipe", "teacher", "teachers", "pedagogy", "staff"],
      a: {
        ar: "الأساتذة ديال المؤسسة متمرسون وكيستعملو البيداغوجيا الحديثة فالتدريس.",
        fr: "Les enseignants de l'établissement sont expérimentés et utilisent la pédagogie moderne.",
        en: "The school's teachers are experienced and use modern pedagogy."
      }
    },
    {
      id: "classrooms",
      kw: ["قاعه", "قاعات", "شاشات", "شاشه", "طاوله", "طاولات", "مرافق", "تجهيزات", "salle", "salles", "ecran", "ecrans", "table", "equipement", "classroom", "classrooms", "screen", "screens", "desk", "desks", "facilities"],
      a: {
        ar: "الأقسام مجهزة بشاشات، وفي الإعدادي كل تلميذ عندو طاولة فردية.",
        fr: "Les salles de classe sont équipées d'écrans, et au collège chaque élève dispose d'une table individuelle.",
        en: "Classrooms are equipped with screens, and in middle school each pupil has an individual desk."
      }
    },
    {
      id: "educators",
      kw: ["مربي", "مربيه", "مربيات", "معلمه", "معلمات", "educatrice", "educatrices", "educator", "educators"],
      a: {
        ar: "فالتعليم الأولي، كاينين مربيات مؤهلات وعندهن تجربة كبيرة.",
        fr: "En maternelle, il y a des éducatrices bien formées et très expérimentées.",
        en: "In preschool, there are well-trained, very experienced educators."
      }
    },
    {
      id: "contact",
      kw: ["تواصل", "اتصال", "هاتف", "بريد", "ايميل", "واتساب", "contact", "telephone", "email", "mail", "whatsapp", "appeler", "phone", "call", "reach"],
      a: {
        ar: "تقدر تواصل مع المؤسسة:\n• واتساب: 0671979707\n• هاتف ثابت: 0524373030\n• البريد الإلكتروني: annodje.ml@gmail.com",
        fr: "Vous pouvez contacter l'établissement :\n• WhatsApp : 0671979707\n• Fixe : 0524373030\n• E-mail : annodje.ml@gmail.com",
        en: "You can contact the school:\n• WhatsApp: 0671979707\n• Landline: 0524373030\n• Email: annodje.ml@gmail.com"
      },
      links: [{ label: UI.waBtn, url: WA }],
      form: false
    }
  ];

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  }
  function tokens(s) { return norm(s).split(/[^a-z0-9\u0621-\u064a]+/).filter(Boolean); }
  function kwMatch(kw, toks) {
    var k = norm(kw), ar = /[\u0621-\u064a]/.test(k), i, t;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (ar) { if (k.length >= 3 ? t.indexOf(k) > -1 : t === k) return true; }
      else { if (k.length >= 4 ? t.indexOf(k) === 0 : t === k) return true; }
    }
    return false;
  }
  function findEntry(text) {
    var toks = tokens(text), best = null, bs = 0, i, j, s, e;
    for (i = 0; i < KB.length; i++) {
      e = KB[i]; s = 0;
      for (j = 0; j < e.kw.length; j++) if (kwMatch(e.kw[j], toks)) s += (e.w || 1);
      if (s > bs) { bs = s; best = e; }
    }
    return best;
  }

  // Local everyday replies. No messages are sent or saved by this helper.
  var SMALLTALK = [
    { phrases: ["السلام عليكم", "سلام عليكم", "السلام", "salam alaykom", "salam alaykoum", "salam", "slm"], a: {
      ar: "وعليكم السلام، معك المساعد الذكي، فاش نقدر نعاونك؟",
      fr: "Wa alaykoum salam ! Je suis l'assistant intelligent. Comment puis-je vous aider ?",
      en: "Wa alaykoum salam! I'm the smart assistant. How can I help?" } },
    { phrases: ["كيف داير", "كيف دايرين", "كيدير", "كيداير", "كيف حالك", "كيفك", "لاباس", "لاباس عليك", "comment ca va", "ca va", "vous allez bien", "comment allez vous", "how are you", "how are you doing"], a: {
      ar: "شكرا على سؤالك! أنا هنا باش نعاونك. شنو بغيتي تعرف على المؤسسة؟",
      fr: "Merci de demander ! Je suis là pour vous aider. Que souhaitez-vous savoir sur l'établissement ?",
      en: "Thanks for asking! I'm here to help. What would you like to know about the school?" } },
    { phrases: ["شكرا", "شكرا بزاف", "شكرا لك", "شكرا ليك", "شكرا جزيلا", "بارك الله فيك", "الله يحفظك", "جزاك الله خيرا", "merci", "merci beaucoup", "merci bien", "thanks", "thank you", "thanks a lot", "thank you so much"], a: {
      ar: "العفو، مرحبا بك! إلا عندك شي سؤال آخر على المؤسسة أنا هنا.",
      fr: "Avec plaisir ! Je suis là si vous avez une autre question sur l'établissement.",
      en: "You're welcome! I'm here if you have another question about the school." } },
    { phrases: ["مع السلامه", "مع السلامة", "بسلامه", "بسلامة", "الى اللقاء", "وداعا", "الله يعاونك", "au revoir", "a bientot", "bonne journee", "bonne soiree", "goodbye", "bye", "see you", "have a nice day"], a: {
      ar: "بالسلامة، نهارك مبروك! مرحبا بك فأي وقت.",
      fr: "Au revoir et bonne journée ! À bientôt.",
      en: "Goodbye and have a lovely day! You're welcome back anytime." } },
    { phrases: ["شكون نتا", "شكون انت", "من انت", "شنو سميتك", "qui es tu", "qui etes vous", "tu es qui", "who are you", "what is your name", "what s your name"], a: {
      ar: "أنا المساعد الذكي ديال موقع مؤسسة النضج. نقدر نعاونك بالمعلومات المتوفرة على المؤسسة، ونوجهك للإدارة إلا ما لقيتش جواب مؤكد.",
      fr: "Je suis l'assistant intelligent du site de l'Institution Annodje. Je réponds à partir des informations disponibles sur l'établissement et vous dirige vers l'administration si besoin.",
      en: "I'm the smart assistant on the Institution Annodje website. I use the available school information and direct you to the administration when I don't have a reliable answer." } },
    { phrases: ["مرحبا", "اهلا", "اهلا وسهلا", "سلام", "bonjour", "bonsoir", "salut", "hello", "hi", "hey"], a: {
      ar: "مرحبا بك! معك المساعد الذكي، فاش نقدر نعاونك؟",
      fr: "Bonjour ! Je suis l'assistant intelligent. Comment puis-je vous aider ?",
      en: "Hello! I'm the smart assistant. How can I help?" } },
    { phrases: ["صباح الخير", "صباح النور", "good morning"], a: {
      ar: "صباح النور! فاش نقدر نعاونك اليوم؟", fr: "Bonjour ! Comment puis-je vous aider aujourd'hui ?", en: "Good morning! How can I help today?" } },
    { phrases: ["مساء الخير", "مساء النور", "good evening"], a: {
      ar: "مساء النور! فاش نقدر نعاونك؟", fr: "Bonsoir ! Comment puis-je vous aider ?", en: "Good evening! How can I help?" } },
    { phrases: ["واخا", "حاضر", "مزيان", "تمام", "حسنا", "ok", "okay", "d accord", "tres bien", "parfait", "got it", "all right"], a: {
      ar: "واخا! إلا بغيتي شي معلومة أخرى على المؤسسة، سولني.", fr: "D'accord ! N'hésitez pas à poser une autre question sur l'établissement.", en: "All right! You can ask me another question about the school anytime." } }
  ];
  function chatText(text) { return tokens(text).join(" "); }
  function smallTalk(text) {
    var clean = chatText(text);
    for (var i = 0; i < SMALLTALK.length; i++) {
      for (var j = 0; j < SMALLTALK[i].phrases.length; j++) {
        if (clean === chatText(SMALLTALK[i].phrases[j])) return SMALLTALK[i];
      }
    }
    return null;
  }

  var PARENT_FAQ = [
  {
    "id": "documents",
    "kw": [
      "وثائق",
      "وثيقه",
      "documents",
      "الوثايق",
      "وراق",
      "اوراق",
      "وثيقه للتسجيل",
      "documents inscription",
      "documents pour",
      "pieces",
      "papiers",
      "registration documents",
      "documents needed",
      "enrolment documents",
      "documents do",
      "paperwork"
    ],
    "q": {
      "ar": "شنو الوثائق المطلوبة للتسجيل؟",
      "fr": "Quels documents faut-il pour l'inscription ?",
      "en": "What documents are needed for registration?"
    },
    "a": {
      "ar": "ما عنديش لائحة مؤكدة ديال وثائق التسجيل. تواصل مع الإدارة على واتساب أو زور المؤسسة باش تاخذ اللائحة الصحيحة.",
      "fr": "Je n'ai pas de liste confirmée des documents d'inscription. Contactez l'administration sur WhatsApp ou visitez l'établissement pour obtenir la bonne liste.",
      "en": "I don't have a confirmed list of registration documents. Contact the administration on WhatsApp or visit the school for the correct list."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "year-start",
    "kw": [
      "كيبدا العام",
      "يبدا العام",
      "كتبدا الدراسه",
      "دخول مدرسي",
      "الدخول المدرسي",
      "بدايه الدراسه",
      "تبدا القرايه",
      "كتبدا القرايه",
      "تبدا الدراسه",
      "rentree",
      "debut des cours",
      "school year start",
      "term start",
      "school start",
      "classes start"
    ],
    "q": {
      "ar": "فوقاش كيبدا العام الدراسي؟",
      "fr": "Quand a lieu la rentrée ?",
      "en": "When does the school year start?"
    },
    "a": {
      "ar": "تاريخ الدخول المدرسي ما عنديش مؤكد. سول الإدارة على واتساب على التاريخ الخاص بالمستوى ديال ولدك أو بنتك.",
      "fr": "Je n'ai pas de date de rentrée confirmée. Demandez à l'administration sur WhatsApp la date pour le niveau de votre enfant.",
      "en": "I don't have a confirmed start date. Ask the administration on WhatsApp for the date for your child's level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "uniform",
    "kw": [
      "زي",
      "وزره",
      "وزرات",
      "مئزر",
      "uniforme",
      "tenue",
      "blouse",
      "uniform",
      "dress code"
    ],
    "q": {
      "ar": "واش كاين زي مدرسي؟",
      "fr": "Y a-t-il un uniforme ?",
      "en": "Is there a school uniform?"
    },
    "a": {
      "ar": "الوزرة المدرسية فيها شعار المؤسسة.",
      "fr": "La blouse scolaire porte le logo de l'établissement.",
      "en": "The school smock carries the school's logo."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "homework",
    "kw": [
      "واجبات منزليه",
      "فروض منزليه",
      "متابعه",
      "تتبع",
      "واجبات",
      "devoirs",
      "suivi scolaire",
      "suivi des",
      "homework",
      "follow up",
      "progress"
    ],
    "q": {
      "ar": "كيفاش كتكون الواجبات والمتابعة؟",
      "fr": "Comment se passent les devoirs et le suivi ?",
      "en": "How are homework and progress followed up?"
    },
    "a": {
      "ar": "ما عنديش تفاصيل مؤكدة على تنظيم الواجبات وتتبع التلاميذ. سول الإدارة على طريقة المتابعة والتواصل الخاصة بالمستوى اللي كيعنيك.",
      "fr": "Je n'ai pas de détails confirmés sur les devoirs et le suivi des élèves. Demandez à l'administration les modalités pour le niveau concerné.",
      "en": "I don't have confirmed details about homework or pupil progress updates. Ask the administration how follow-up works for the relevant level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "parent-teacher",
    "kw": [
      "نتواصل مع الاستاذ",
      "نتواصل مع الأستاذ",
      "تواصل مع الاستاذ",
      "لقاء مع الاستاذ",
      "نتواصل مع الاساتذه",
      "نهضر مع الاستاذ",
      "التواصل مع الاساتذه",
      "لقاء الاساتذه",
      "اجتماع الاباء",
      "reunion parents",
      "contacter un enseignant",
      "contacter les enseignants",
      "parler au professeur",
      "parent teacher",
      "contact a teacher",
      "contact the teacher",
      "talk to a teacher",
      "meet the teacher"
    ],
    "q": {
      "ar": "كيفاش نتواصل مع الأستاذ؟",
      "fr": "Comment contacter un enseignant ?",
      "en": "How can I contact a teacher?"
    },
    "a": {
      "ar": "باش تعرف طريقة التواصل مع الأستاذ أو تطلب لقاء، تواصل مع إدارة المؤسسة على واتساب. ما عنديش مواعيد مؤكدة للقاءات.",
      "fr": "Contactez l'administration sur WhatsApp pour connaître la procédure ou demander un rendez-vous avec un enseignant. Je n'ai pas d'horaires de réunion confirmés.",
      "en": "Contact the administration on WhatsApp to ask how to contact a teacher or request a meeting. I don't have confirmed meeting times."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "transport-details",
    "kw": [
      "نقل",
      "حافله",
      "توصيل",
      "transport",
      "bus",
      "navette",
      "shuttle"
    ],
    "q": {
      "ar": "واش كاين النقل، وشنو المسارات ديالو؟",
      "fr": "Y a-t-il un transport scolaire et quels sont les trajets ?",
      "en": "Is there school transport, and what routes does it cover?"
    },
    "a": {
      "ar": "نعم، المؤسسة كتوفر النقل المدرسي. المسارات، مناطق التغطية، المواعيد والشروط خاصك تتأكد منها مباشرة مع الإدارة على واتساب.",
      "fr": "Oui, l'établissement propose le transport scolaire. Vérifiez directement avec l'administration sur WhatsApp les trajets, les zones desservies, les horaires et les conditions.",
      "en": "Yes, the school offers school transport. Confirm routes, coverage areas, times and conditions directly with the administration on WhatsApp."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "safety",
    "kw": [
      "سلامه",
      "امن",
      "حراسه",
      "مراقبه",
      "خروج التلاميذ",
      "securite",
      "surveillance",
      "safety",
      "security",
      "pickup",
      "pick up",
      "collect my child"
    ],
    "q": {
      "ar": "كيفاش كتنظم السلامة وخروج التلاميذ؟",
      "fr": "Quelles sont les règles de sécurité et de sortie ?",
      "en": "What are the safety and child collection rules?"
    },
    "a": {
      "ar": "ما عنديش تفاصيل مؤكدة على إجراءات السلامة وتسليم التلاميذ عند الخروج. الإدارة تقدر توضح ليك الإجراءات والأشخاص المسموح ليهم ياخذو الطفل؛ تواصل معها على واتساب.",
      "fr": "Je n'ai pas de détails confirmés sur la sécurité et la sortie des élèves. Demandez à l'administration sur WhatsApp les procédures et les règles concernant les personnes autorisées à récupérer un enfant.",
      "en": "I don't have confirmed safety or child collection procedures. Ask the administration on WhatsApp about the procedures and who may collect a child."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "languages",
    "kw": [
      "لغات",
      "لغه",
      "فرنسيه",
      "انجليزيه",
      "langues",
      "langue enseignee",
      "languages",
      "language taught",
      "teach english",
      "teach french"
    ],
    "q": {
      "ar": "شنو اللغات اللي كتقريو؟",
      "fr": "Quelles langues sont enseignées ?",
      "en": "Which languages are taught?"
    },
    "a": {
      "ar": "ما عنديش لائحة مؤكدة ديال اللغات اللي كتتقرا فكل مستوى. تواصل مع الإدارة على واتساب باش تتأكد من اللغات والبرنامج ديال المستوى اللي كيعنيك.",
      "fr": "Je n'ai pas de liste confirmée des langues enseignées par niveau. Contactez l'administration sur WhatsApp pour vérifier les langues et le programme du niveau concerné.",
      "en": "I don't have a confirmed list of languages taught at each level. Contact the administration on WhatsApp to check the languages and programme for the relevant level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "meals",
    "kw": [
      "مطعم",
      "وجبات",
      "غداء",
      "ماكله",
      "cantine",
      "repas",
      "dejeuner",
      "canteen",
      "lunch",
      "meals"
    ],
    "q": {
      "ar": "واش كاين مطعم أو وجبات؟",
      "fr": "Y a-t-il une cantine ou des repas ?",
      "en": "Is there a canteen or meal service?"
    },
    "a": {
      "ar": "ما عنديش تأكيد على خدمة المطعم أو الوجبات. تأكد من الإدارة على واتساب قبل ما تعتمد عليها.",
      "fr": "Je n'ai pas de confirmation concernant une cantine ou des repas. Vérifiez auprès de l'administration sur WhatsApp avant de vous organiser.",
      "en": "I don't have confirmation of a canteen or meal service. Check with the administration on WhatsApp before making plans."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "age-places",
    "kw": [
      "سن القبول",
      "عمر القبول",
      "شحال من عام",
      "باقي بلايص",
      "مقاعد",
      "places disponibles",
      "age admission",
      "quel age",
      "admission age",
      "how old",
      "places available",
      "available places"
    ],
    "q": {
      "ar": "شنو سن القبول، وواش باقي بلايص؟",
      "fr": "Quel est l'âge d'admission et reste-t-il des places ?",
      "en": "What is the admission age, and are places available?"
    },
    "a": {
      "ar": "سن القبول والمقاعد المتاحة خاصهم تأكيد من الإدارة حسب المستوى. تواصل معها على واتساب أو زور المؤسسة؛ ما نقدرش نأكد ليك القبول من هنا.",
      "fr": "L'âge d'admission et les places disponibles doivent être confirmés par l'administration selon le niveau. Contactez-la sur WhatsApp ou visitez l'établissement. Je ne peux pas confirmer une admission ici.",
      "en": "The administration must confirm admission ages and available places for each level. Contact them on WhatsApp or visit the school. I can't confirm admission here."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  }
];
  PARENT_FAQ = [
  {
    "id": "enrolment-open",
    "kw": [
      "التسجيل باقي",
      "مازال التسجيل",
      "باقي التسجيل",
      "التسجيل مفتوح",
      "inscriptions ouvertes",
      "inscription ouverte",
      "still open",
      "registration open"
    ],
    "q": {
      "ar": "واش باقي التسجيل مفتوح؟",
      "fr": "Les inscriptions sont-elles encore ouvertes ?",
      "en": "Is registration still open?"
    },
    "a": {
      "ar": "واش التسجيل باقي مفتوح والمقاعد المتاحة خاصهم تأكيد من الإدارة. تواصل مع المؤسسة على واتساب أو زورها، وتقدر تلقى طلب التسجيل فصفحة التسجيل.",
      "fr": "L'ouverture des inscriptions et les places disponibles doivent être confirmées par l'administration. Contactez-la sur WhatsApp ou visitez l'établissement. La demande est disponible sur la page d'inscription.",
      "en": "The administration must confirm whether registration is open and places are available. Contact them on WhatsApp or visit the school. The request form is on the registration page."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "subjects",
    "kw": [
      "مواد",
      "مقررات",
      "programme scolaire",
      "matieres",
      "subjects",
      "curriculum"
    ],
    "q": {
      "ar": "شنو المواد اللي كتقراو؟",
      "fr": "Quelles matières sont enseignées ?",
      "en": "Which subjects are taught?"
    },
    "a": {
      "ar": "لائحة المواد والبرنامج حسب المستوى ما عنديش مؤكدة. تواصل مع الإدارة على واتساب.",
      "fr": "Je n'ai pas de liste confirmée des matières et du programme par niveau. Contactez l'administration sur WhatsApp.",
      "en": "I don't have a confirmed list of subjects and programmes by level. Contact the administration on WhatsApp."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "timetable",
    "kw": [
      "استعمال الزمن",
      "حصص",
      "توقيت الدراسه",
      "توقيت القرايه",
      "جدول",
      "emploi du temps",
      "horaires des cours",
      "timetable",
      "class schedule",
      "lesson schedule"
    ],
    "q": {
      "ar": "شنو هو استعمال الزمن؟",
      "fr": "Quel est l'emploi du temps ?",
      "en": "What is the class timetable?"
    },
    "a": {
      "ar": "استعمال الزمن المفصل حسب المستوى والحصص خاصك تطلبو من الإدارة. التوقيت العام: الاثنين للخميس 8:00-15:00، الجمعة 8:00-11:30، بلا حصص نهار السبت.",
      "fr": "Demandez à l'administration l'emploi du temps détaillé par niveau. Horaires généraux : lundi à jeudi 8h00-15h00, vendredi 8h00-11h30, sans cours le samedi.",
      "en": "Ask the administration for the detailed timetable by level. General class hours: Monday to Thursday 8:00-15:00, Friday 8:00-11:30, with no Saturday classes."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "support",
    "kw": [
      "دعم",
      "تقويه",
      "ساعات اضافيه",
      "soutien",
      "rattrapage",
      "tutoring",
      "extra lessons",
      "learning support"
    ],
    "q": {
      "ar": "واش كاين الدعم؟",
      "fr": "Y a-t-il du soutien scolaire ?",
      "en": "Is tutoring available?"
    },
    "a": {
      "ar": "ما عنديش تأكيد على حصص الدعم أو التقوية وشروطها. سول الإدارة على واتساب حسب المستوى.",
      "fr": "Je n'ai pas de confirmation sur les cours de soutien ni leurs conditions. Demandez à l'administration sur WhatsApp selon le niveau.",
      "en": "I don't have confirmed information on tutoring or extra lessons and their conditions. Ask the administration on WhatsApp for the relevant level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "remote",
    "kw": [
      "عن بعد",
      "en ligne cours",
      "cours a distance",
      "enseignement a distance",
      "distance learning",
      "remote learning",
      "online classes"
    ],
    "q": {
      "ar": "واش كاينة الدراسة عن بعد؟",
      "fr": "Proposez-vous des cours à distance ?",
      "en": "Is distance learning available?"
    },
    "a": {
      "ar": "ما عنديش تأكيد على الدراسة عن بعد. تواصل مع الإدارة على واتساب باش تتأكد.",
      "fr": "Je n'ai pas de confirmation sur les cours à distance. Vérifiez auprès de l'administration sur WhatsApp.",
      "en": "I don't have confirmation of distance learning. Check with the administration on WhatsApp."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "class-size",
    "kw": [
      "عدد التلاميذ",
      "تلميذ فالقسم",
      "تلميذ في القسم",
      "effectif",
      "taille des classes",
      "class size",
      "pupils per class",
      "students per class"
    ],
    "q": {
      "ar": "شحال من تلميذ فالقسم؟",
      "fr": "Combien d'élèves y a-t-il par classe ?",
      "en": "How many pupils are in each class?"
    },
    "a": {
      "ar": "ما عنديش عدد مؤكد ديال التلاميذ فكل قسم. الإدارة تقدر تأكد ليك حسب المستوى.",
      "fr": "Je n'ai pas d'effectif confirmé par classe. L'administration peut vous renseigner selon le niveau.",
      "en": "I don't have confirmed class sizes. The administration can confirm for the relevant level."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "director",
    "kw": [
      "مدير",
      "مديره",
      "directeur",
      "directrice",
      "director",
      "headteacher",
      "principal"
    ],
    "q": {
      "ar": "كيفاش نتواصل مع المدير؟",
      "fr": "Comment contacter la direction ?",
      "en": "How can I contact the director?"
    },
    "a": {
      "ar": "تواصل مع إدارة المؤسسة على واتساب وطلب طريقة التواصل مع المدير أو موعد لقاء، بلا ما نأكد موعد من هنا.",
      "fr": "Contactez l'administration sur WhatsApp pour demander à joindre la direction ou solliciter un rendez-vous. Je ne peux pas confirmer de rendez-vous ici.",
      "en": "Contact the administration on WhatsApp to ask how to reach the director or request a meeting. I can't confirm an appointment here."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "complaints",
    "kw": [
      "شكايه",
      "شكاوي",
      "شكايات",
      "شكاوه",
      "reclamation",
      "plainte",
      "complaint"
    ],
    "q": {
      "ar": "كيفاش ندير شكاية؟",
      "fr": "Comment déposer une réclamation ?",
      "en": "How can I make a complaint?"
    },
    "a": {
      "ar": "تواصل مع الإدارة مباشرة على واتساب بخصوص الشكاية. ما تكتبش أسماء التلاميذ ولا معلوماتهم الشخصية فهاد الشات.",
      "fr": "Contactez directement l'administration sur WhatsApp pour votre réclamation. Ne saisissez pas de noms ni de renseignements personnels sur les élèves dans ce chat.",
      "en": "Contact the administration directly on WhatsApp about your complaint. Do not enter pupils' names or personal details in this chat."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "insurance",
    "kw": [
      "تامين",
      "assurance",
      "insurance"
    ],
    "q": {
      "ar": "واش كاين التأمين المدرسي؟",
      "fr": "Quelles sont les conditions de l'assurance scolaire ?",
      "en": "What school insurance is provided?"
    },
    "a": {
      "ar": "تفاصيل التأمين المدرسي والتغطية والشروط ما عنديش مؤكدة. تأكد مباشرة مع الإدارة.",
      "fr": "Je n'ai pas de détails confirmés sur l'assurance scolaire, sa couverture ou ses conditions. Vérifiez directement auprès de l'administration.",
      "en": "I don't have confirmed school insurance, coverage or policy details. Check directly with the administration."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "grades",
    "kw": [
      "نقط",
      "نقطه",
      "نقطي",
      "نتائج",
      "نتيجه",
      "bulletin",
      "notes",
      "resultats",
      "grades",
      "marks",
      "results"
    ],
    "q": {
      "ar": "كيفاش نشوف النقط والنتائج؟",
      "fr": "Comment consulter les notes et les résultats ?",
      "en": "How can I see grades and results?"
    },
    "a": {
      "ar": "النقط والنتائج معلومات خاصة. تواصل مع الإدارة باش تعرف طريقة الاطلاع عليها. ما عنديش وصول لملفات التلاميذ، وما تكتبش بياناتهم هنا.",
      "fr": "Les notes et résultats sont privés. Demandez à l'administration comment les consulter. Je n'ai pas accès aux dossiers des élèves. Ne saisissez pas leurs données ici.",
      "en": "Grades and results are private. Ask the administration how to access them. I can't access pupil records, and you should not enter their details here."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "absence",
    "kw": [
      "غياب",
      "تبرير",
      "absence",
      "justificatif",
      "absence justification",
      "absent"
    ],
    "q": {
      "ar": "كيفاش نبرر الغياب؟",
      "fr": "Comment justifier une absence ?",
      "en": "How do I justify an absence?"
    },
    "a": {
      "ar": "تواصل مع الإدارة على واتساب باش تعرف طريقة تبرير الغياب والوثائق المطلوبة. ما ترسلش معلومات صحية أو وثائق شخصية فهاد الشات.",
      "fr": "Demandez à l'administration sur WhatsApp la procédure et les justificatifs nécessaires. N'envoyez pas de données de santé ni de documents personnels dans ce chat.",
      "en": "Ask the administration on WhatsApp about the procedure and required documents. Do not send health details or personal documents in this chat."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "exam-dates",
    "kw": [
      "امتحان",
      "امتحانات",
      "فروض",
      "examens",
      "examen",
      "exam dates",
      "exam schedule",
      "tests"
    ],
    "q": {
      "ar": "فوقاش الامتحانات؟",
      "fr": "Quelles sont les dates des examens ?",
      "en": "When are the exams?"
    },
    "a": {
      "ar": "مواعيد الامتحانات والفروض ما عنديش مؤكدة. طلب الرزنامة الخاصة بالمستوى من الإدارة.",
      "fr": "Je n'ai pas de dates d'examens ou de contrôles confirmées. Demandez à l'administration le calendrier du niveau concerné.",
      "en": "I don't have confirmed exam or assessment dates. Ask the administration for the relevant level's calendar."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "holidays",
    "kw": [
      "عطل",
      "عطله",
      "vacances",
      "holiday",
      "holidays",
      "school break"
    ],
    "q": {
      "ar": "شنو مواعيد العطل؟",
      "fr": "Quelles sont les dates des vacances ?",
      "en": "When are the school holidays?"
    },
    "a": {
      "ar": "ما عنديش رزنامة مؤكدة ديال العطل المدرسية. تأكد من الإدارة على واتساب.",
      "fr": "Je n'ai pas de calendrier confirmé des vacances scolaires. Vérifiez auprès de l'administration sur WhatsApp.",
      "en": "I don't have a confirmed school holiday calendar. Check with the administration on WhatsApp."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "password",
    "kw": [
      "كلمه السر",
      "كلمة السر",
      "نسيت الرمز",
      "mot de passe",
      "password",
      "login recovery"
    ],
    "q": {
      "ar": "نسيت كلمة السر، شنو ندير؟",
      "fr": "Comment récupérer un mot de passe ?",
      "en": "How do I recover my password?"
    },
    "a": {
      "ar": "ما نقدرش نرجع أو نبدل كلمة السر من هنا. تواصل مع الإدارة باش توجهك للطريقة الرسمية. ما تكتب لا كلمة السر لا كود التحقق فهاد الشات.",
      "fr": "Je ne peux pas récupérer ni changer un mot de passe ici. Contactez l'administration pour la procédure officielle. Ne saisissez ni mot de passe ni code de vérification dans ce chat.",
      "en": "I can't recover or change a password here. Contact the administration for the official process. Do not enter passwords or verification codes in this chat."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "discounts",
    "kw": [
      "منحه",
      "منح",
      "تخفيض",
      "تخفيضات",
      "bourse",
      "reduction",
      "remise",
      "scholarship",
      "discount"
    ],
    "q": {
      "ar": "واش كاينين منح أو تخفيضات؟",
      "fr": "Y a-t-il des bourses ou des réductions ?",
      "en": "Are scholarships or discounts available?"
    },
    "a": {
      "ar": "المنح والتخفيضات ما عنديش عليها تأكيد. زور المؤسسة باش تسول على المصاريف وأي شروط ممكنة، بلا ما نأكد ليك عرض أو ثمن.",
      "fr": "Je n'ai pas de confirmation de bourses ou de réductions. Visitez l'établissement pour vous renseigner sur les frais et les conditions éventuelles. Je ne peux confirmer aucune offre ni aucun prix.",
      "en": "I don't have confirmation of scholarships or discounts. Visit the school to ask about fees and any applicable conditions. I can't confirm an offer or price."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "jobs",
    "kw": [
      "وظيفه",
      "وظائف",
      "خدمه",
      "توظيف",
      "emploi",
      "recrutement",
      "candidature",
      "jobs",
      "job",
      "vacancy",
      "vacancies"
    ],
    "q": {
      "ar": "واش كاين توظيف؟",
      "fr": "Y a-t-il des offres d'emploi ?",
      "en": "Are there any job vacancies?"
    },
    "a": {
      "ar": "ما عنديش عروض عمل مؤكدة. تواصل مع الإدارة باش تعرف طريقة الترشح. ما ترسلش السيرة الذاتية أو البيانات الشخصية فهاد الشات.",
      "fr": "Je n'ai pas d'offres d'emploi confirmées. Contactez l'administration pour connaître la procédure de candidature. N'envoyez pas de CV ni de données personnelles dans ce chat.",
      "en": "I don't have confirmed job vacancies. Contact the administration about applications. Do not send a CV or personal details in this chat."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "appointment",
    "kw": [
      "موعد",
      "زياره",
      "نزور",
      "rendez vous",
      "visite",
      "appointment",
      "visit school",
      "visit the school"
    ],
    "q": {
      "ar": "بغيت موعد لزيارة المؤسسة.",
      "fr": "Comment demander un rendez-vous ?",
      "en": "How can I request an appointment?"
    },
    "a": {
      "ar": "تواصل مع الإدارة على واتساب لطلب موعد زيارة. هاد الشات ما كيحجزش وما كيأكدش الموعد.",
      "fr": "Contactez l'administration sur WhatsApp pour demander une visite. Ce chat ne réserve ni ne confirme de rendez-vous.",
      "en": "Contact the administration on WhatsApp to request a visit. This chat does not book or confirm appointments."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  },
  {
    "id": "suggestions",
    "kw": [
      "اقتراح",
      "اقتراحات",
      "suggestion",
      "suggestions",
      "feedback"
    ],
    "q": {
      "ar": "فين نصيفط اقتراح؟",
      "fr": "Comment envoyer une suggestion ?",
      "en": "How can I send a suggestion?"
    },
    "a": {
      "ar": "مرحبا باقتراحك. صيفطو مباشرة للإدارة على واتساب، وبلا معلومات شخصية فهاد الشات.",
      "fr": "Vos suggestions sont les bienvenues. Envoyez-les directement à l'administration sur WhatsApp, sans saisir de données personnelles ici.",
      "en": "Suggestions are welcome. Send yours directly to the administration on WhatsApp, without entering personal information here."
    },
    "links": [
      {
        "label": UI.waBtn,
        "url": WA
      }
    ]
  }
].concat(PARENT_FAQ);
  PARENT_FAQ.unshift({"id": "class-hours", "kw": ["توقيت الدراسه", "توقيت القرايه", "اوقات الدراسه", "اوقات القرايه", "ساعات الدراسه", "ساعات القرايه", "توقيت التلاميذ", "القرايه السبت", "الدراسه السبت", "كتقراو السبت", "horaires des cours", "horaires scolaires", "cours le samedi", "classe le samedi", "school hours", "class hours", "lesson hours", "classes on saturday", "school on saturday", "class schedule"], "q": {"ar": "شنو توقيت الدراسة؟", "fr": "Quels sont les horaires des cours ?", "en": "What are the school hours?"}, "a": {"ar": "توقيت دراسة التلاميذ:\n• الاثنين إلى الخميس: من 8:00 إلى 15:00\n• الجمعة: من 8:00 إلى 11:30\nما كايناش حصص للتلاميذ نهار السبت. هادي أوقات الدراسة العامة، ماشي استعمال الزمن المفصل حسب المستوى. الإدارة كتبقى محلولة السبت من 9:00 إلى 12:00.", "fr": "Horaires des cours :\n• Lundi à jeudi : 8h00 - 15h00\n• Vendredi : 8h00 - 11h30\nIl n'y a pas de cours le samedi. Ce sont les horaires généraux, pas l'emploi du temps détaillé par niveau. L'administration reste ouverte le samedi de 9h00 à 12h00.", "en": "Pupils' class hours:\n• Monday to Thursday: 8:00 - 15:00\n• Friday: 8:00 - 11:30\nThere are no classes on Saturday. These are general school hours, not detailed timetables by level. The administration remains open on Saturday from 9:00 to 12:00."}});

  function parentFAQ(text) {
    var toks = tokens(text), clean = " " + toks.join(" ") + " ";
    for (var i = 0; i < PARENT_FAQ.length; i++) {
      var e = PARENT_FAQ[i];
      if (Object.keys(e.q).some(function (l) { return chatText(e.q[l]) === chatText(text); })) return e;
      for (var j = 0; j < e.kw.length; j++) {
        var k = chatText(e.kw[j]);
        if (k.indexOf(" ") >= 0 ? clean.indexOf(" " + k + " ") >= 0 : kwMatch(k, toks)) return e;
      }
    }
    return null;
  }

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
    if (e.form) acts.push({ label: UI.formBtn, action: "form" });
    if (acts.length) addActs(w, acts);
    if (e.offer) {
      var w2 = addMsg(tr(e.offer.q), "bot");
      addActs(w2, [{ label: UI.yes, action: e.offer.action }]);
    }
  }

  function reply(text) {
    var base = findEntry(text);
    var e = smallTalk(text) || parentFAQ(text) || base;
    if (!e) {
      var w = addMsg(tr(UI.fallback), "bot");
      addActs(w, [{ label: UI.waBtn, url: WA }]);
    } else {
      answerEntry(e);
    }
  }

  function renderChips() {
    chipsEl.innerHTML = "";
    ["levels", "hours", "reg", "location", "contact"].forEach(function (k) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "npa-chip";
      c.textContent = tr(UI.chips[k]);
      c.addEventListener("click", function () {
        addMsg(tr(UI.chips[k]), "user");
        reply(tr(UI.chips[k]));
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
      addMsg(tr(UI.greeting), "bot");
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
