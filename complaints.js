/* complaints.js — نموذج الشكايات والاقتراحات | Complaints & suggestions form — Institution Annodje
   Emails the message through FormSubmit.co, same route as the other forms. Nothing is stored by this site. */
(function () {
  var T = {
    ar: { sending: "جارٍ إرسال رسالتك…", sent: "تم إرسال رسالتك إلى المؤسسة ✓ إذا لم يصلك رد، تواصل معنا على واتساب: 0671979707", fail: "تعذر الإرسال. جرّب من جديد أو راسلنا على واتساب: 0671979707", types: { complaint: "شكاية", suggestion: "اقتراح" } },
    fr: { sending: "Envoi de votre message…", sent: "Votre message a été envoyé à l'établissement ✓ Si vous ne recevez pas de réponse, contactez-nous sur WhatsApp : 0671979707", fail: "L'envoi a échoué. Réessayez ou écrivez-nous sur WhatsApp : 0671979707", types: { complaint: "شكاية", suggestion: "اقتراح" } },
    en: { sending: "Sending your message…", sent: "Your message was sent to the school ✓ If you get no reply, contact us on WhatsApp: 0671979707", fail: "Sending failed. Try again or message us on WhatsApp: 0671979707", types: { complaint: "شكاية", suggestion: "اقتراح" } }
  };
  var f = document.getElementById("complaint-form");
  if (!f) return;
  var statusEl = document.getElementById("complaint-status");
  function lang() { var l = (window.I18N && window.I18N.lang && window.I18N.lang()) || "ar"; return T[l] ? l : "ar"; }
  f.addEventListener("submit", function (event) {
    event.preventDefault();
    var t = T[lang()];
    var btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    statusEl.textContent = t.sending;
    var fd = new FormData();
    var typeText = t.types[f.elements.type.value] || f.elements.type.value;
    fd.append("_subject", typeText + " من الموقع - مؤسسة النضج");
    fd.append("_template", "table");
    fd.append("_captcha", "false");
    fd.append("نوع الرسالة", typeText);
    fd.append("الاسم", f.elements.name.value.trim() || "—");
    fd.append("الهاتف", f.elements.phone.value.trim() || "—");
    var lv = f.elements.level;
    fd.append("المستوى الدراسي", lv.value ? lv.options[lv.selectedIndex].text.trim() : "—");
    fd.append("الرسالة", f.elements.message.value.trim());
    fetch("https://formsubmit.co/annodje.ml@gmail.com", { method: "POST", body: fd, mode: "no-cors" })
      .then(function () { statusEl.textContent = t.sent; f.reset(); })
      .catch(function () { statusEl.textContent = t.fail; })
      .then(function () { btn.disabled = false; });
  });
})();
