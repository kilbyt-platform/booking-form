/* The booking form inside Telegram. What is typed goes back to the chat through Telegram itself; this page sends nothing anywhere.
   In the address: l language, h home, p price, r broker, s free times (seconds, with commas), b the time booked already, z hours from UTC, c country, o=1 when the number is known,
   t the colour of the agency, k the key of the customer when the page was opened from WhatsApp, Messenger or Instagram: then the answers go to the server this page came from. */
(() => {
  const TEXT = {
    ar: { dir: "rtl", tag: "ar-u-nu-latn", kind: "حجز معاينة", visit: "متى تحب أن تراها؟", tomorrow: "غداً", who: "بياناتك", name: "الاسم الكامل", phone: "رقم الهاتف", email: "البريد الإلكتروني (اختياري)", when: "أفضل وقت نتصل بك", w: { morning: "صباحاً", noon: "الظهر", evening: "مساءً", any: "أي وقت" }, send: "أكّد الحجز", sum: "مع {r}، {t}",
      e_visit: "اختر الساعة التي تناسبك.", e_name: "اكتب اسمك الكامل.", e_phone: "رقم الهاتف غير مكتمل.", e_email: "تحقّق من البريد الإلكتروني، أو اتركه فارغاً.", e_when: "اختر وقت الاتصال.", got: "وصلتنا استمارتك.", back: "يمكنك الآن العودة إلى المحادثة.", e_over: "انتهت صلاحية هذه الاستمارة. اطلب واحدة جديدة في المحادثة.", e_net: "لم تُرسل. تحقّق من الاتصال وأعد المحاولة.", e_send: "افتح هذه الاستمارة من زرها في محادثة تيليغرام." },
    en: { dir: "ltr", tag: "en-GB", kind: "Book a viewing", visit: "When would you like to see it?", tomorrow: "Tomorrow", who: "Your details", name: "Full name", phone: "Phone", email: "Email (optional)", when: "Best time to call you", w: { morning: "Morning", noon: "Afternoon", evening: "Evening", any: "Any" }, send: "Confirm viewing", sum: "With {r}, {t}",
      e_visit: "Choose the hour that suits you.", e_name: "Please write your full name.", e_phone: "This phone number is not complete.", e_email: "Check the email address, or leave it empty.", e_when: "Choose when to call you.", got: "We have your form.", back: "You can go back to the chat now.", e_over: "This form is no longer valid. Ask for a new one in the chat.", e_net: "It was not sent. Check your connection and try again.", e_send: "Open this form with its button in the Telegram chat." },
    fr: { dir: "ltr", tag: "fr-FR", kind: "Réserver une visite", visit: "Quand souhaitez-vous le voir ?", tomorrow: "Demain", who: "Vos coordonnées", name: "Nom complet", phone: "Téléphone", email: "E-mail (facultatif)", when: "Quand vous appeler ?", w: { morning: "Matin", noon: "Après-midi", evening: "Soir", any: "Peu importe" }, send: "Confirmer la visite", sum: "Avec {r}, {t}",
      e_visit: "Choisissez l'heure qui vous convient.", e_name: "Écrivez votre nom complet.", e_phone: "Ce numéro n'est pas complet.", e_email: "Vérifiez l'adresse e-mail, ou laissez vide.", e_when: "Choisissez quand vous appeler.", got: "Nous avons reçu votre fiche.", back: "Vous pouvez revenir à la conversation.", e_over: "Cette fiche n'est plus valable. Demandez-en une nouvelle dans la conversation.", e_net: "Envoi impossible. Vérifiez la connexion et réessayez.", e_send: "Ouvrez cette fiche avec son bouton dans Telegram." } };
  const CODES = { AE: 971, SA: 966, QA: 974, KW: 965, BH: 973, OM: 968, EG: 20, JO: 962, LB: 961, IQ: 964, SY: 963, PS: 970, YE: 967, SD: 249, LY: 218, TN: 216, DZ: 213, MA: 212, TR: 90, IR: 98, IN: 91, PK: 92, BD: 880, LK: 94, PH: 63, CN: 86, RU: 7, UA: 380, GB: 44, IE: 353, FR: 33, DE: 49, IT: 39, ES: 34, PT: 351, NL: 31, BE: 32, CH: 41, AT: 43, SE: 46, NO: 47, DK: 45, PL: 48, GR: 30, US: 1, CA: 1, AU: 61, ZA: 27, NG: 234, KE: 254 };
  const q = new URLSearchParams(location.search), lang = TEXT[q.get("l")] ? q.get("l") : "ar", T = TEXT[lang], $ = id => document.getElementById(id), root = document.documentElement;
  const tg = window.Telegram && window.Telegram.WebApp, inside = !!(tg && tg.initDataUnsafe && tg.platform && tg.platform !== "unknown"), main = inside && tg.MainButton, ownNumber = q.get("o") === "1", key = /^[\w-]{22}$/.test(q.get("k") || "") ? q.get("k") : "";
  const part = (k, n) => (q.get(k) || "").slice(0, n), el = (tag, cls, ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
  root.lang = lang; root.dir = T.dir; document.title = T.kind; if ((tg && tg.colorScheme) === "dark") root.dataset.look = "night";
  if (["cobalt", "graphite", "copper"].includes(q.get("t"))) root.dataset.colour = q.get("t");
  $("kind").textContent = T.kind; $("home").textContent = part("h", 120); $("price").textContent = part("p", 60); $("phonebox").hidden = ownNumber;
  for (const k of ["visit", "who", "name", "phone", "email", "when"]) $("l_" + k).textContent = T[k];
  $("send").textContent = T.send;

  /* the times: a strip of days, the hours of the chosen day under it. They are shown as they are where the home is */
  const zone = (Number(q.get("z")) || 0) * 3600, at = s => new Date((s + zone) * 1000), fmt = o => new Intl.DateTimeFormat(T.tag, { timeZone: "UTC", ...o }), booked = Number(q.get("b")) || 0;
  const times = [...new Set([booked, ...part("s", 900).split(",").map(Number)])].filter(x => x > 1e9 && x < 1e11).sort((a, b) => a - b), dayOf = s => at(s).toISOString().slice(0, 10), days = [...new Set(times.map(dayOf))];
  const dayFmt = fmt({ weekday: "long" }), monthFmt = fmt({ month: "long" }), fullFmt = fmt({ weekday: "long", day: "numeric", month: "long" }), clock = s => at(s).toISOString().slice(11, 16), tomorrow = dayOf(Date.now() / 1000 + 86400);
  let visit = booked;
  const radio = (name, value, on, change) => { const i = document.createElement("input"); i.type = "radio"; i.name = name; i.value = value; i.checked = on; i.onchange = change; return i; };
  const tick = () => { try { tg.HapticFeedback.selectionChanged(); } catch (e) {} };
  const summary = () => { const w = visit ? `${fullFmt.format(at(visit))}، ${clock(visit)}`.replace("،", lang === "ar" ? "،" : ",") : ""; $("sum").textContent = w ? part("r", 40) ? T.sum.replace("{r}", part("r", 40)).replace("{t}", w) : w : ""; };
  const hours = day => { $("hours").replaceChildren(...times.filter(s => dayOf(s) === day).map(s => el("label", "hour", radio("visit", s, s === visit, () => { visit = s; tick(); say("visit"); summary(); }), clock(s)))); };
  days.forEach((d, i) => { const s = times.find(x => dayOf(x) === d), on = booked ? d === dayOf(booked) : i === 0; $("days").append(el("label", "day", radio("day", d, on, () => { if (!visit || dayOf(visit) !== d) visit = 0; tick(); hours(d); summary(); }), d === tomorrow ? T.tomorrow : dayFmt.format(at(s)), el("b", "", String(at(s).getUTCDate())), monthFmt.format(at(s)))); });
  $("visitbox").hidden = !times.length; if (days.length) hours(booked ? dayOf(booked) : days[0]);

  /* who they are */
  const names = (() => { try { return new Intl.DisplayNames([lang], { type: "region" }); } catch (e) { return { of: x => x }; } })(), home = CODES[q.get("c")] ? q.get("c") : "AE";
  for (const c of [home, ...Object.keys(CODES).filter(x => x !== home)]) $("country").append(new Option(`${names.of(c)}  +${CODES[c]}`, c));
  const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
  ($("country").onchange = () => { $("code").textContent = `${flag($("country").value)} +${CODES[$("country").value]}`; })();
  $("country").setAttribute("aria-label", T.phone);
  for (const [k, v] of Object.entries(T.w)) $("when").append(el("label", "seg", radio("when", k, k === "any", () => { tick(); say("when"); }), v));
  const latin = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0);
  const number = () => { let n = latin($("phone").value).replace(/[^\d+]/g, ""); if (n.startsWith("00")) n = "+" + n.slice(2); return n.startsWith("+") ? n : "+" + CODES[$("country").value] + n.replace(/^0+/, ""); };
  function say(id, why = "") { $("e_" + id).textContent = why; }
  $("f").oninput = e => { const r = e.target.closest(".row"); if (r) { r.classList.remove("wrong"); say("who"); } };
  const send = () => {
    const name = $("name").value.trim().replace(/\s+/g, " "), email = latin($("email").value.trim()), phone = number(), when = document.querySelector("[name=when]:checked");
    const wrong = [["name", !/^\p{L}[^\d_:/@#?؟!<>]{1,58}$/u.test(name)], ["phone", !ownNumber && !/^\+\d{9,15}$/.test(phone)], ["email", email && !/^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/.test(email)]].filter(x => x[1]).map(x => x[0]);
    for (const k of ["name", "phone", "email"]) $(k).closest(".row").classList.toggle("wrong", wrong.includes(k));
    say("who", wrong.length ? wrong.map(k => T["e_" + k]).join(" ") : ""); say("visit", times.length && !visit ? T.e_visit : ""); say("when", when ? "" : T.e_when); say("send");
    const first = times.length && !visit ? "l_visit" : wrong.length ? wrong[0] : when ? "" : "l_when";
    if (first) { try { tg.HapticFeedback.notificationOccurred("error"); } catch (e) {} if (wrong[0] === first) $(first).focus(); $(first).scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    if (!inside && !key) return say("send", T.e_send);
    $("send").disabled = true;
    const answers = new URLSearchParams({ ...(visit ? { visit } : {}), when: when.value, ...(ownNumber ? {} : { phone }), ...(email ? { email } : {}), name }).toString();
    if (!key) return tg.sendData(answers);
    fetch("h/" + key, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ do: "form", value: answers }) })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(got => { const said = (got.said || []).join("\n\n") || T.got; $("f").replaceChildren(...said.split("\n").map((x, i) => el(i ? "p" : "h2", "", x)), el("p", "back", T.back)); $("f").classList.add("done"); scrollTo(0, 0); })
      .catch(code => { $("send").disabled = false; say("send", code === 400 || code === 404 ? T.e_over : T.e_net); });
  };
  $("f").onsubmit = e => { e.preventDefault(); send(); };
  if (tg) {
    tg.ready(); tg.expand();
    const night = root.dataset.look === "night", ink = k => getComputedStyle(root).getPropertyValue(k).trim();
    try { tg.setHeaderColor(ink("--deep")); tg.setBackgroundColor(night ? "#1c1c1f" : "#ffffff"); } catch (e) {}
    if (main && main.setParams) { try { main.setParams({ text: T.send, color: ink("--act"), text_color: ink("--act-ink") === "#fff" ? "#ffffff" : ink("--act-ink"), is_visible: true, is_active: true }); main.onClick(send); $("send").hidden = true; } catch (e) {} }
  }
  summary();
})();
