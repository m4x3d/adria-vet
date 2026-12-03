// Pet travel planner: Montenegro -> EU, non-commercial (rules as of 2026: Montenegro listed, no titre test).
// ponytail: dates are local calendar days; no time zones needed for a day-level plan.

const DAY = 864e5;
const TAPEWORM = new Set(['FI', 'IE', 'MT', 'NO', 'XI']); // XI = Northern Ireland

const addDays = (d, n) => new Date(d.getTime() + n * DAY);

/** in: { birth, chip, vacc, entry: Date|null, species: 'dog'|'cat', dest: 'DE'|... } */
function plan({ birth, chip, vacc, entry, species, dest }) {
  const out = { warnings: [] };
  if (vacc) {
    out.validFrom = addDays(vacc, 21);
    if (birth && vacc < addDays(birth, 84)) out.warnings.push('young');
    if (chip && chip > vacc) out.warnings.push('chipAfter');
  }
  if (birth) out.minAge = addDays(birth, 84 + 21); // 12 weeks + 21 days
  if (entry) {
    out.certFrom = addDays(entry, -10);
    if (out.validFrom && out.certFrom < out.validFrom) out.certFrom = out.validFrom;
    out.certTo = entry;
    if (out.validFrom && entry < out.validFrom) out.warnings.push('tooEarly');
    if (species === 'dog' && TAPEWORM.has(dest)) {
      out.wormFrom = addDays(entry, -5); // 120 h before entry
      out.wormTo = addDays(entry, -1);   // 24 h before entry
    }
  }
  return out;
}

// ---- browser wiring (skipped under node) ----
if (typeof document !== 'undefined') {
  const T = {
    en: {
      validFrom: 'Vaccine valid for travel from', minAge: 'Earliest possible travel (age)', cert: 'Certificate appointment',
      worm: 'Tapeworm treatment (dog)', none: 'Enter the dates on the left to see your plan.',
      young: 'The rabies vaccine was given before 12 weeks of age – it does not count for travel. Please ask us.',
      chipAfter: 'The microchip was implanted after the vaccination – the vaccine must be repeated after chipping.',
      tooEarly: 'Your travel date is before the vaccine becomes valid. Please choose a later date.',
      between: 'between', and: 'and',
    },
    cnr: {
      validFrom: 'Vakcina važi za putovanje od', minAge: 'Najranije putovanje (uzrast)', cert: 'Termin za sertifikat',
      worm: 'Tretman protiv pantljičare (pas)', none: 'Unesite datume lijevo da vidite plan.',
      young: 'Vakcina protiv bjesnila data je prije 12. sedmice – ne važi za putovanje. Javite nam se.',
      chipAfter: 'Mikročip je ugrađen poslije vakcinacije – vakcinu treba ponoviti nakon čipovanja.',
      tooEarly: 'Datum putovanja je prije nego što vakcina počinje da važi. Izaberite kasniji datum.',
      between: 'između', and: 'i',
    },
    de: {
      validFrom: 'Impfung gültig für die Reise ab', minAge: 'Frühestmögliche Reise (Alter)', cert: 'Termin für das Gesundheitszeugnis',
      worm: 'Bandwurmbehandlung (Hund)', none: 'Tragen Sie links die Daten ein, um Ihren Plan zu sehen.',
      young: 'Die Tollwutimpfung wurde vor der 12. Lebenswoche gegeben – sie zählt nicht für die Reise. Bitte sprechen Sie uns an.',
      chipAfter: 'Der Mikrochip wurde nach der Impfung gesetzt – die Impfung muss nach dem Chippen wiederholt werden.',
      tooEarly: 'Ihr Reisedatum liegt vor dem Gültigkeitsbeginn der Impfung. Bitte wählen Sie ein späteres Datum.',
      between: 'zwischen', and: 'und',
    },
    ru: {
      validFrom: 'Прививка действительна для поездки с', minAge: 'Самая ранняя поездка (возраст)', cert: 'Приём для оформления сертификата',
      worm: 'Обработка от ленточных глистов (собака)', none: 'Введите даты слева, чтобы увидеть план.',
      young: 'Прививка от бешенства сделана до 12 недель – для поездки она не засчитывается. Пожалуйста, обратитесь к нам.',
      chipAfter: 'Микрочип установлен после прививки – прививку нужно повторить после чипирования.',
      tooEarly: 'Дата поездки раньше, чем прививка начинает действовать. Выберите более позднюю дату.',
      between: 'между', and: 'и',
    },
    tr: {
      validFrom: 'Aşının seyahat için geçerli olduğu tarih', minAge: 'En erken seyahat (yaş)', cert: 'Sertifika randevusu',
      worm: 'Tenya tedavisi (köpek)', none: 'Planınızı görmek için soldaki tarihleri girin.',
      young: 'Kuduz aşısı 12 haftalıktan önce yapılmış – seyahat için geçerli değil. Lütfen bize danışın.',
      chipAfter: 'Mikroçip aşıdan sonra takılmış – aşı çipten sonra tekrarlanmalı.',
      tooEarly: 'Seyahat tarihiniz aşının geçerli olduğu tarihten önce. Lütfen daha geç bir tarih seçin.',
      between: '', and: 'ile', after: 'arasında',
    },
  };
  const lang = document.documentElement.lang;
  const t = T[lang] || T.en;
  const f = document.getElementById('travel-form');
  const box = document.getElementById('plan-out');
  const fmt = (d) => d.toLocaleDateString({ cnr: 'sr-Latn-ME', de: 'de-DE', ru: 'ru-RU', tr: 'tr-TR' }[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const range = (a, b) => `${t.between} ${fmt(a)} ${t.and} ${fmt(b)} ${t.after || ''}`.trim();
  const val = (n) => { const v = f.elements[n]?.value; return v ? new Date(v + 'T12:00') : null; };

  const render = () => {
    const p = plan({ birth: val('birth'), chip: val('chip'), vacc: val('vacc'), entry: val('entry'),
      species: f.elements.species.value, dest: f.elements.dest.value });
    const rows = [];
    if (p.validFrom) rows.push([t.validFrom, fmt(p.validFrom)]);
    if (p.minAge) rows.push([t.minAge, fmt(p.minAge)]);
    if (p.certFrom) rows.push([t.cert, range(p.certFrom, p.certTo)]);
    if (p.wormFrom) rows.push([t.worm, range(p.wormFrom, p.wormTo)]);
    box.replaceChildren();
    for (const w of p.warnings) box.insertAdjacentHTML('beforeend', `<p class="warn">⚠ ${t[w]}</p>`);
    if (!rows.length) { box.insertAdjacentHTML('beforeend', `<p>${t.none}</p>`); return; }
    const dl = document.createElement('dl');
    for (const [k, v] of rows) dl.insertAdjacentHTML('beforeend', `<div><dt>${k}</dt><dd>${v}</dd></div>`);
    box.append(dl);
  };

  // keep what people typed if they reload or come back
  const KEY = 'adriavet-travel-form';
  try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(KEY) || '{}'))) { const el = f.elements[k]; if (el) el.value = v; } } catch {}
  f.addEventListener('input', () => { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(new FormData(f)))); render(); });
  document.getElementById('print-btn').addEventListener('click', () => window.print());
  const who = () => { document.getElementById('auth-block').hidden = f.elements.traveller.value !== 'other'; };
  f.addEventListener('change', who); who();
  render();
}

if (typeof module !== 'undefined') module.exports = { plan, addDays }; // for travel.test.mjs
