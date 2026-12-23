/* The booking form inside Telegram. What is typed goes back to the chat through Telegram itself; this page sends nothing anywhere. */
(() => {
  const TEXT = {
    ar: { dir: "rtl", kind: "استمارة الحجز", name: "الاسم الكامل", name_ex: "مثال: محمد العلي", phone: "رقم الهاتف", visit: "موعد المعاينة", e_visit: "اختر موعداً.", when: "متى يناسبك أن نتصل بك؟", w: { morning: "صباحاً", noon: "بعد الظهر", evening: "مساءً", any: "أي وقت" }, send: "أرسل الاستمارة",
      e_name: "اكتب اسمك الكامل.", e_phone: "اكتب الرقم مع رمز الدولة.", e_when: "اختر وقتاً.", e_send: "افتح هذه الاستمارة من زرها في محادثة تيليغرام.", note: "نستعمل بياناتك لهذا الموعد فقط." },
    en: { dir: "ltr", kind: "Booking form", name: "Full name", name_ex: "For example: Sam Carter", phone: "Phone number", visit: "Viewing time", e_visit: "Choose a time.", when: "When is it best to call you?", w: { morning: "Morning", noon: "Afternoon", evening: "Evening", any: "Any time" }, send: "Send the form",
      e_name: "Please write your full name.", e_phone: "Write the number with its country code.", e_when: "Choose a time.", e_send: "Open this form with its button in the Telegram chat.", note: "Your details are used for this viewing only." },
    fr: { dir: "ltr", kind: "Fiche de visite", name: "Nom complet", name_ex: "Par exemple : Marie Martin", phone: "Téléphone", visit: "Créneau de visite", e_visit: "Choisissez un créneau.", when: "Quand peut-on vous appeler ?", w: { morning: "Le matin", noon: "L'après-midi", evening: "Le soir", any: "À tout moment" }, send: "Envoyer la fiche",
      e_name: "Écrivez votre nom complet.", e_phone: "Écrivez le numéro avec l'indicatif du pays.", e_when: "Choisissez un moment.", e_send: "Ouvrez cette fiche avec son bouton dans Telegram.", note: "Vos données servent uniquement à cette visite." } };
  const q = new URLSearchParams(location.search), T = TEXT[q.get("l")] || TEXT.ar, $ = id => document.getElementById(id), tg = window.Telegram && window.Telegram.WebApp, ownNumber = q.get("o") === "1";
  document.documentElement.lang = TEXT[q.get("l")] ? q.get("l") : "ar"; document.documentElement.dir = T.dir; document.title = T.kind;
  $("kind").textContent = T.kind; $("home").textContent = (q.get("h") || "").slice(0, 120); $("time").textContent = (q.get("t") || "").slice(0, 60);
  $("l_name").textContent = T.name; $("name").placeholder = T.name_ex; $("l_phone").textContent = T.phone; $("l_when").textContent = T.when; $("send").textContent = T.send; $("note").textContent = T.note; $("phonebox").hidden = ownNumber;
  const pick = (box, k, v) => { const l = document.createElement("label"), i = document.createElement("input"); l.className = "pick"; i.type = "radio"; i.name = box; i.value = k; l.append(i, v); $(box).append(l); };
  for (const [k, v] of Object.entries(T.w)) pick("when", k, v);
  const times = q.getAll("s").map(x => x.split("|")).filter(x => /^\d{9,11}$/.test(x[0]) && x[1]).slice(0, 8);      // the free times, when none is booked yet
  for (const [k, v] of times) pick("visit", k, v.slice(0, 60));
  $("l_visit").textContent = T.visit; $("visitbox").hidden = !times.length;
  const latin = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0);
  const show = (id, bad) => { $("e_" + id).textContent = bad ? T["e_" + id] : ""; if (!["when", "visit", "send"].includes(id)) $(id).setAttribute("aria-invalid", !!bad); return bad; };
  $("f").oninput = e => show(e.target.name, false);
  $("f").onsubmit = e => {
    e.preventDefault();
    const name = $("name").value.trim().replace(/\s+/g, " "), phone = latin($("phone").value).replace(/[^\d+]/g, ""), when = document.querySelector("[name=when]:checked"), visit = document.querySelector("[name=visit]:checked");
    const bad = [["visit", times.length && !visit], ["name", !/^\p{L}[^\d_:/@#?؟!<>]{1,58}$/u.test(name)], ["phone", !ownNumber && !/^\+?\d{8,15}$/.test(phone)], ["when", !when]].filter(([id, b]) => show(id, b));
    if (bad.length) return ["when", "visit"].includes(bad[0][0]) ? document.querySelector(`[name=${bad[0][0]}]`).focus() : $(bad[0][0]).focus();
    if (show("send", !tg || !tg.initDataUnsafe || tg.platform === "unknown")) return;
    $("send").disabled = true;
    tg.sendData(new URLSearchParams({ ...(visit ? { visit: visit.value } : {}), when: when.value, ...(ownNumber ? {} : { phone }), name }).toString());
  };
  if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#0f1916"); tg.setBackgroundColor("#0f1916"); } catch (e) {} }
})();
