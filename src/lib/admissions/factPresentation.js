import { catalogValue } from '../catalogCopy.js';
import { formatMoney, convertCurrency, getDisplayCurrency } from '../tuitionCurrency.js';

const COPY = {
  en: {
    unknown: 'Unknown', unknownNotice: 'This condition still needs confirmation for your application.',
    unconfirmedRule: 'a condition to confirm with the university',
    published: 'Published; applicability to this intake is unconfirmed.', historical: 'Historical reference for {season}; current applicability is unconfirmed.',
    estimate: 'Estimate; not a confirmed programme requirement.', year: 'year', semester: 'semester', creditHour: 'credit hour', nineMonthYear: '9-month academic year', twelveMonths: '12 months', unknownPeriod: 'period unknown', amountUnknown: 'Amount unknown', all: 'and', any: 'or',
    grade: 'minimum {minimum} on the original {scale}-point scale', ielts: 'IELTS minimum {minimum}',
    sectionMinimum: '{section} minimum {minimum}', validity: '; valid for {years} years as of {date}', needsDate: '; test date validity also applies', scope: 'Scope', route: 'route', studentCategory: 'student category', schoolCountry: 'school country', credential: 'credential', intakeYear: 'intake year', programme: 'programme', degreeUnknown: 'Degree unknown', timezoneUnknown: 'timezone unknown',
  },
  ru: {
    unknown: 'Неизвестно', unknownNotice: 'Это условие ещё нужно подтвердить для вашего поступления.',
    unconfirmedRule: 'условие, которое нужно уточнить у университета',
    published: 'Опубликовано; применимость к этому набору не подтверждена.', historical: 'Историческая справка за сезон {season}; текущая применимость не подтверждена.',
    estimate: 'Оценка; это не подтверждённое требование программы.', year: 'год', semester: 'семестр', creditHour: 'кредитный час', nineMonthYear: 'учебный год из 9 месяцев', twelveMonths: '12 месяцев', unknownPeriod: 'период неизвестен', amountUnknown: 'Сумма неизвестна', all: 'и', any: 'или',
    grade: 'минимум {minimum} по исходной шкале из {scale} баллов', ielts: 'минимальный IELTS {minimum}',
    sectionMinimum: 'минимум {minimum} по разделу «{section}»', validity: '; действует {years} лет на дату {date}', needsDate: '; также важна дата сдачи', scope: 'Область', route: 'маршрут', studentCategory: 'категория студента', schoolCountry: 'страна обучения', credential: 'документ об образовании', intakeYear: 'год набора', programme: 'программа', degreeUnknown: 'Степень неизвестна', timezoneUnknown: 'часовой пояс неизвестен',
  },
  uz: {
    unknown: 'Noma’lum', unknownNotice: 'Bu shart arizangiz uchun hali tasdiqlanishi kerak.',
    unconfirmedRule: 'universitetdan aniqlashtirish kerak bo‘lgan shart',
    published: 'E’lon qilingan; ushbu qabul davriga tegishliligi tasdiqlanmagan.', historical: '{season} mavsumi uchun tarixiy ma’lumot; joriy qo‘llanishi tasdiqlanmagan.',
    estimate: 'Taxmin; bu dastur uchun tasdiqlangan talab emas.', year: 'yil', semester: 'semestr', creditHour: 'kredit soati', nineMonthYear: '9 oylik o‘quv yili', twelveMonths: '12 oy', unknownPeriod: 'davr noma’lum', amountUnknown: 'Summa noma’lum', all: 'va', any: 'yoki',
    grade: 'asl {scale} ballik shkalada kamida {minimum}', ielts: 'IELTS kamida {minimum}',
    sectionMinimum: '{section} bo‘limidan kamida {minimum}', validity: '; {date} sanasiga ko‘ra amal muddati {years} yil', needsDate: '; imtihon sanasi ham ahamiyatli', scope: 'Qo‘llanish sohasi', route: 'yo‘nalish', studentCategory: 'talaba toifasi', schoolCountry: 'maktab ta’limi davlati', credential: 'ta’lim hujjati', intakeYear: 'qabul yili', programme: 'dastur', degreeUnknown: 'Daraja noma’lum', timezoneUnknown: 'vaqt mintaqasi noma’lum',
  },
};

function copy(language) { return COPY[language] || COPY.en; }
function template(text, values) { return text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? '')); }
function number(value) { return Number.isFinite(value) ? String(value) : ''; }

function scopeValue(value, language) {
  const labels = {
    self_financed: ['Self-funded', 'За свой счёт', 'O‘z hisobidan'],
    international_fee_payer: ['International fee rate', 'Международный тариф', 'Xalqaro tarif'],
    non_eu_eea_fee_payer: ['Non-EU/EEA fee rate', 'Тариф вне ЕС и ЕЭЗ', 'YI va YIH tashqarisidagi tarif'],
    non_eu_eea_non_swiss_fee_payer: ['Fee rate outside the EU, EEA and Switzerland', 'Тариф вне ЕС, ЕЭЗ и Швейцарии', 'YI, YIH va Shveytsariya tashqarisidagi tarif'],
    certificate_complete_general_secondary: ['Certificate of complete general secondary education', 'Аттестат о полном общем среднем образовании', 'Umumiy o‘rta ta’lim to‘g‘risidagi attestat'],
    non_eu: ['Non-EU', 'Вне ЕС', 'YI tashqarisidan'],
    non_eea: ['Non-EEA', 'Вне ЕЭЗ', 'YIH tashqarisidan'],
    international_diploma: ['International diploma', 'Международный диплом', 'Xalqaro diplom'],
    applicants_requiring_english_certificate: ['English certificate required', 'Требуется сертификат английского', 'Ingliz tili sertifikati talab qilinadi'],
    direct: ['Direct entry', 'Прямое поступление', 'To‘g‘ridan-to‘g‘ri qabul'],
    foundation: ['Foundation course', 'Подготовительная программа', 'Tayyorlov dasturi'],
    international: ['International applicants', 'Иностранные абитуриенты', 'Xalqaro abituriyentlar'],
    international_freshman: ['International first-year applicants', 'Иностранные абитуриенты первого курса', 'Xalqaro birinchi kurs abituriyentlari'],
    English_stream: ['English-taught programme', 'Программа на английском языке', 'Ingliz tilidagi dastur'],
    academic_lyceum_diploma: ['Academic lyceum diploma', 'Диплом академического лицея', 'Akademik litsey diplomi'],
    professional_college_diploma: ['Professional college diploma', 'Диплом профессионального колледжа', 'Kasb-hunar kolleji diplomi'],
    secondary_school_certificate: ['Secondary school certificate', 'Аттестат о среднем образовании', 'O‘rta ta’lim attestati'],
    Uzbekistan: ['Uzbekistan', 'Узбекистан', 'O‘zbekiston'],
  };
  const index = language === 'ru' ? 1 : language === 'uz' ? 2 : 0;
  return labels[value]?.[index] || (/[_]/.test(String(value)) ? copy(language).unknown : catalogValue(String(value), language));
}

export function describePublicScope(scope, language = 'en') {
  if (!scope || typeof scope !== 'object' || Array.isArray(scope)) return '';
  const c = copy(language);
  const entries = ['route', 'studentCategory', 'schoolCountry', 'credential', 'intakeYear']
    .filter(key => scope[key] !== null && scope[key] !== undefined && scope[key] !== '')
    .map(key => `${c[key]}: ${scopeValue(scope[key], language)}`);
  return entries.length ? `${c.scope}: ${entries.join('; ')}` : '';
}

const scopeText = describePublicScope;

function renderRule(rule, language, nested = false) {
  const c = copy(language);
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return c.unknown;
  if (rule.type === 'all' || rule.type === 'any') {
    const children = Array.isArray(rule.children) ? rule.children.map(child => renderRule(child, language, true)).filter(Boolean) : [];
    const rendered = children.length ? children.join(` ${c[rule.type]} `) : c.unknown;
    const scoped = scopeText(rule.scope, language);
    const result = `${rendered}${scoped ? ` (${scoped})` : ''}`;
    return nested ? `(${result})` : result;
  }
  if (rule.type === 'grade' && Number.isFinite(rule.minimum) && ['4', '5', '100'].includes(String(rule.scale))) {
    return `${template(c.grade, { minimum: number(rule.minimum), scale: rule.scale })}${scopeText(rule.scope, language) ? ` (${scopeText(rule.scope, language)})` : ''}`;
  }
  if (rule.type === 'ielts' && Number.isFinite(rule.minimum)) {
    const sectionEntries = rule.sections && typeof rule.sections === 'object' && !Array.isArray(rule.sections)
      ? Object.entries(rule.sections).filter(([, minimum]) => Number.isFinite(minimum)) : [];
    const allSectionsEqual = sectionEntries.length === 4
      && new Set(sectionEntries.map(([section]) => section.toLowerCase())).size === 4
      && sectionEntries.every(([section, minimum]) => ['reading', 'writing', 'speaking', 'listening'].includes(section.toLowerCase()) && minimum === sectionEntries[0][1]);
    const eachSection = { en: 'each section minimum {minimum}', ru: 'каждый раздел — минимум {minimum}', uz: 'har bir bo‘limdan kamida {minimum}' };
    const sections = allSectionsEqual
      ? [template(eachSection[language] || eachSection.en, { minimum: number(sectionEntries[0][1]) })]
      : sectionEntries
        .map(([section, minimum]) => template(c.sectionMinimum, { section: ({ru:{listening:'Аудирование',reading:'Чтение',writing:'Письмо',speaking:'Говорение'},uz:{listening:'Tinglash',reading:'O‘qish',writing:'Yozish',speaking:'Gapirish'}}[language] || {})[section.toLowerCase()] || section, minimum: number(minimum) }));
    const validity = Number.isFinite(rule.validityYears) && typeof rule.referenceDate === 'string'
      ? template(c.validity, { years: number(rule.validityYears), date: rule.referenceDate }).replace(/^;\s*/, '')
      : '';
    const details = [...sections, ...(rule.requiresDate === true ? [c.needsDate.replace(/^;\s*/, '')] : []), validity].filter(Boolean);
    return `${template(c.ielts, { minimum: number(rule.minimum) })}${details.length ? `; ${details.join('; ')}` : ''}${scopeText(rule.scope, language) ? ` (${scopeText(rule.scope, language)})` : ''}`;
  }
  const scoped = scopeText(rule.scope, language);
  return `${nested && rule.type === 'unknown' ? c.unconfirmedRule : c.unknown}${scoped ? ` (${scoped})` : ''}`;
}

export function normalizeIntakeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/([A-Za-z])(\d+(?:st|nd|rd|th)?(?:September|October|November|December|January|February|March|April|May|June|July|August))/g, '$1 $2')
    .replace(/(\d)(September|October|November|December|January|February|March|April|May|June|July|August|Spring|Autumn|Fall|Winter|Summer)/g, '$1 $2')
    .replace(/([A-Za-z])(20\d{2}\b)/g, '$1 $2')
    .replace(/;(?=\S)/g, '; ')
    .replace(/,(?=[A-Za-z])/g, ', ')
    .replace(/\b(eachband|minimum|overall|confirm|IELTS|TOEFL|PTE|DET|EUR|USD|GBP|PLN|KRW|ECTS|Cambridge|Trinity|ISE|Paper|computer|Grade|band|at|by|gives|listed|from|and|for)(\d)/g, '$1 $2')
    .replace(/\b(minimum)(B2|B1|C1|C2|A2)\b/g, '$1 $2')
    .replace(/([a-z])([A-Z][a-z]+\d+)\b/g, '$1 $2')
    .replace(/(\d)(years?|months?|weeks?|days?|ECTS)\b/gi, '$1 $2')
    .replace(/\beachband\b/gi, 'each band')
    .replace(/\bTrinityISEII\b/g, 'Trinity ISE II')
    .replace(/\.{2}(?=\s+[A-Z])/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

// Mark only completed local calendar days. An undated annual round is not a dated deadline.
export function pastCalendarDay(date, timezone, now = new Date()) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const day = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) return false;
  try {
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: timezone || 'Etc/GMT+12', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(now);
    return date < today;
  } catch { return false; }
}

function renderValue(value, kind, language, originalTuition, now) {
  const c = copy(language);
  if (value === null || value === undefined) return c.unknown;
  if (kind === 'programme') return typeof value === 'string' ? value : c.unknown;
  if (kind === 'location') return typeof value.country === 'string' ? [value.campus, catalogValue(value.country, language)].filter(Boolean).join(' · ') : c.unknown;
  if (kind === 'intake') return typeof value.text === 'string' ? normalizeIntakeText(value.text) : c.unknown;
  if (kind === 'rule') return renderRule(value, language);
  if (kind === 'degree') {
    if (typeof value === 'string') return catalogValue(value, language);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return c.degreeUnknown;
    if (typeof value.award === 'string' && value.award.trim()) return value.award;
    return typeof value.level === 'string' && value.level.trim() ? catalogValue(value.level, language) : c.degreeUnknown;
  }
  if (kind === 'tuition') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return c.unknown;
    const currency = getDisplayCurrency();
    const converted = convertCurrency(value.amount, value.currency, currency);
    const amount = converted == null ? c.amountUnknown : formatMoney(converted, currency, language);
    const periodNames = { year: c.year, semester: c.semester, credit_hour: c.creditHour, academic_year_9_months: c.nineMonthYear, '12_months': c.twelveMonths };
    const period = periodNames[value.period] || c.unknownPeriod;
    const feeYear = typeof value.feeYear === 'string' && value.feeYear ? ` (${value.feeYear})` : '';
    const cleanLabel = typeof value.label === 'string' ? normalizeIntakeText(value.label)
      .replace(/\s*Original fee line:.*$/i, '')
      .split(';').map(part => part.trim())
      .filter(part => part && !/^(tuition|degree|inferred_from_annual_course_fee_context)$/i.test(part))
      .join('; ')
      .replace(/^Estimate:\s*€[\d,.]+\/year if paid in one instalment\b/i, 'Single annual instalment') : '';
    const original = Number.isFinite(value.amount) && typeof value.currency === 'string' && /^[A-Z]{3}$/.test(value.currency)
      ? `${new Intl.NumberFormat(language, { maximumFractionDigits: 20 }).format(value.amount)} ${value.currency}` : '';
    const label = cleanLabel ? ` · ${cleanLabel}` : '';
    if (originalTuition && original && converted != null) return `${original} / ${period}${feeYear}${label}`;
    return `${amount} / ${period}${original && (value.currency !== currency || !Number.isInteger(value.amount)) ? ` (${original})` : ''}${feeYear}${label}`;
  }
  if (kind === 'deadline') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return c.unknown;
    const marker = (date, zone) => pastCalendarDay(date, zone, now)
      ? ' · ' + ({ en: 'Date passed', ru: 'Дата прошла', uz: 'Sana o‘tdi' }[language] || 'Date passed') : '';
    const renderEntry = entry => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return '';
      const date = typeof entry.date === 'string' ? entry.date
        : typeof entry.monthDay === 'string' ? entry.monthDay : c.unknown;
      const time = typeof entry.time === 'string' ? ` ${entry.time}` : '';
      const timezone = ` (${typeof entry.timezone === 'string' ? entry.timezone : c.timezoneUnknown})`;
      const label = normalizeIntakeText(entry.label);
      return `${label ? label + ': ' : ''}${date}${time}${timezone}${marker(entry.date, entry.timezone || value.timezone)}`;
    };
    const entries = Array.isArray(value.entries) ? value.entries.map(renderEntry).filter(Boolean) : [];
    if (entries.length) return entries.join('; ');
    if (typeof value.date !== 'string') return c.unknown;
    return `${value.date} (${typeof value.timezone === 'string' ? value.timezone : c.timezoneUnknown})${marker(value.date, value.timezone)}`;
  }
  if (typeof value === 'string') return catalogValue(normalizeIntakeText(value), language);
  if (typeof value === 'number') return catalogValue(String(value), language);
  return c.unknown;
}

/**
 * Prepare a public catalogue fact for display without implying eligibility.
 * Historical values are read only from historical.value.
 * @param {any} fact
 * @param {string} language
 * @param {string} kind
 * @param {{includeScope?: boolean, originalTuition?: boolean, now?: Date}} options
 * @returns {{value: string, notice: string, sourceIds: string[]}}
 */
export function describePublicFact(fact, language = 'en', kind = 'text', { includeScope = false, originalTuition = false, now = undefined } = {}) {
  const c = copy(language);
  if (!fact || typeof fact !== 'object' || Array.isArray(fact)) {
    return { value: c.unknown, notice: c.unknownNotice, sourceIds: [] };
  }
  const sourceIds = [...new Set([
    ...(Array.isArray(fact.sourceIds) ? fact.sourceIds : []),
    ...(Array.isArray(fact.historical?.sourceIds) ? fact.historical.sourceIds : []),
  ].filter(id => typeof id === 'string'))];
  const displayValue = value => {
    const rendered = renderValue(value, kind, language, originalTuition, now);
    const category = !includeScope && fact.scope?.studentCategory;
    return kind === 'tuition' && value && category ? `${rendered} · ${scopeValue(category, language)}` : rendered;
  };

  if (fact.status === 'historical_reference') {
    const historical = fact.historical;
    const season = typeof historical?.referenceSeason === 'string' ? historical.referenceSeason : '';
    const scope = includeScope ? scopeText(fact.scope, language) : '';
    return { value: displayValue(historical?.value), notice: [template(c.historical, { season }), scope].filter(Boolean).join(' '), sourceIds };
  }
  if (fact.status === 'unknown' || fact.value == null) {
    const scope = includeScope ? scopeText(fact.scope, language) : '';
    return { value: c.unknown, notice: [c.unknownNotice, scope].filter(Boolean).join(' '), sourceIds };
  }
  const notice = fact.status === 'estimate' ? c.estimate
    : fact.status === 'published_unconfirmed' || fact.applicability === 'unconfirmed' ? c.published : '';
  const scope = includeScope ? scopeText(fact.scope, language) : '';
  return { value: displayValue(fact.value), notice: [notice, scope].filter(Boolean).join(' '), sourceIds };
}

// An exam threshold is a reference, never a complete admission rule.
export function languageReference(requirement, threshold) {
  const rule = requirement?.status === 'historical_reference' ? requirement.historical?.value : requirement?.value;
  if (rule != null && rule.type !== 'unknown' && requirement.status !== 'unknown') return requirement;
  const value = threshold?.status === 'historical_reference' ? threshold.historical?.value : threshold?.value;
  return value?.type === 'ielts' && Number.isFinite(value.minimum) ? threshold : requirement;
}
