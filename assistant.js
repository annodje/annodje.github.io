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
    title: { ar: "مساعد الأولياء", fr: "Assistant parents", en: "Parent assistant" },
    placeholder: { ar: "كتب سؤالك هنا...", fr: "Écrivez votre question...", en: "Type your question..." },
    greeting: {
      ar: "مرحبا بك! أنا مساعد أولياء الأمور فموقع مؤسسة النضج. سولني على المستويات، أوقات العمل، التسجيل ولا الموقع.",
      fr: "Bienvenue ! Je suis l'assistant des parents sur le site de l'Institution Annodje. Posez-moi vos questions sur les niveaux, les horaires, l'inscription ou l'adresse.",
      en: "Welcome! I'm the parent assistant on the Institution Annodje website. Ask me about levels, working hours, registration or the location."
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
      kw: ["ثمن", "مصاريف", "رسوم", "فلوس", "بشحال", "شحال", "تكلفه", "tarif", "prix", "frais", "cout", "combien", "price", "cost", "fee", "fees", "tuition", "much"],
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
        ar: "أوقات العمل:\n• الاثنين إلى الخميس: من 8:00 إلى 15:00\n• الجمعة: من 8:00 إلى 11:30\n• السبت: من 9:00 إلى 12:00",
        fr: "Horaires de travail :\n• Lundi à jeudi : 8h00 - 15h00\n• Vendredi : 8h00 - 11h30\n• Samedi : 9h00 - 12h00",
        en: "Working hours:\n• Monday to Thursday: 8:00 - 15:00\n• Friday: 8:00 - 11:30\n• Saturday: 9:00 - 12:00"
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
      kw: ["تسجيل", "سجل", "قبول", "inscription", "inscrire", "admission", "dossier", "register", "registration", "enroll", "enrol", "apply", "join"],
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
      form: true
    },
    {
      id: "greeting",
      w: 0.5,
      kw: ["سلام", "مرحبا", "اهلا", "صباح", "مساء", "salut", "bonjour", "bonsoir", "salam", "hello", "hi", "hey"],
      a: UI.greeting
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
    + '.npa-input input{flex:1;border:1px solid #d8d2c2;border-radius:999px;padding:9px 14px;font-size:14px;font-family:inherit}'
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
      } else if (item.action === "form") {
        el.addEventListener("click", function () { addForm(); });
      }
      row.appendChild(el);
    });
    wrap.appendChild(row);
    scrollBottom();
  }

  function addForm() {
    var wrap = document.createElement("div");
    wrap.className = "npa-msg npa-msg--bot";
    var f = document.createElement("div");
    f.className = "npa-form";
    var name = document.createElement("input");
    name.type = "text"; name.placeholder = tr(UI.formName);
    var level = document.createElement("select");
    var opt0 = document.createElement("option");
    opt0.value = ""; opt0.textContent = tr(UI.formLevel);
    level.appendChild(opt0);
    LEVELS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l; o.textContent = l;
      level.appendChild(o);
    });
    var phone = document.createElement("input");
    phone.type = "tel"; phone.placeholder = tr(UI.formPhone); phone.dir = "ltr";
    var send = document.createElement("button");
    send.type = "button"; send.className = "npa-act"; send.textContent = tr(UI.formSend);
    send.addEventListener("click", function () {
      if (!name.value.trim() || !phone.value.trim() || !level.value) { name.focus(); return; }
      var msg = "السلام عليكم، أنا " + name.value.trim() + ". أريد الاستفسار عن التسجيل في " + level.value + ". رقم هاتفي: " + phone.value.trim() + ".";
      window.open(WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
      send.disabled = true;
      addMsg(tr(UI.formDone), "bot");
    });
    f.appendChild(name); f.appendChild(level); f.appendChild(phone); f.appendChild(send);
    wrap.appendChild(f);
    msgs.appendChild(wrap);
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
    var e = findEntry(text);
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
