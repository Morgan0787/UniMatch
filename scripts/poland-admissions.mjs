// Editorial evidence only. These historical fees must never become eligibility rules.
import pilot from '../docs/qa/poland-locations.json' with { type: 'json' };
import { formatUsd, toUsd } from '../src/lib/tuitionCurrency.js';
import rates from '../src/lib/tuitionExchangeRates.json' with { type: 'json' };
const wut = 'https://www.students.pw.edu.pl/index.php/';
const agh = 'https://www.international.agh.edu.pl/en/studies/';
const pwr = 'https://rekrutacja.pwr.edu.pl/en/for-foreigners/fee-paying-basis-of-studies-and-scholarship-holders/admission/bachelor-studies/';
const lodz = 'https://apply.p.lodz.pl/en/enrollment/enroll/';
const link = (label, href) => ({ label, href });
const pln = value => value.toLocaleString('en-US') + ' PLN';
const pwrTuition = 8900;
function fee(amount, currency, url) {
  const original = currency === 'PLN' ? pln(amount) : '€' + amount.toLocaleString('en-US');
  const usd = toUsd(amount, currency);
  return { ...link(usd == null ? original : original + ' (≈' + formatUsd(usd) + ')', url),
    amount, currency, feeYear: '2026/27', period: 'semester' };
}

const evidence = {
  'oc90-044': {
    title: 'Krakow University of Economics',
    fee: fee(6200, 'PLN', 'https://study.uek.krakow.pl/recruitment/fees_ba_programme/'),
    english: link('IELTS 5.5 (2026 admissions)', 'https://study.uek.krakow.pl/wp-content/uploads/2026/03/list-of-certificates_english-2026.pdf'),
    timing: link('Check the full-time bachelor’s schedule for 2027.', 'https://study.uek.krakow.pl/recruitment/study_recruitment_schedules_ba_programme/'),
    note: 'This full-time degree combines computing with business. The first semester is payable in full. Instalments are available for later semesters. The part-time fee is different.',
  },
  'oc90-036': {
    title: 'Poznań University of Technology',
    fee: fee(2460, 'EUR', pilot.locations.find(row => row.institutionId === 'oc90-036').sources[1]),
    laterSemesterPLN: 8800,
  },
  'oc90-032': {
    title: 'Warsaw University of Technology',
    fee: fee(5520, 'EUR', 'https://new.students.pw.edu.pl/Studies-Offer/B.Sc.-offer'),
    english: link('IELTS Academic 6.0', wut + 'Resources/Application-Glossary/English-Proficiency'),
    timing: link('Apply from early May to mid-July 2027 (provisional)', wut + 'How-to-Apply/Admission-to-B.Sc'),
    note: 'Choose Computer Science at Electronics and Information Technology (8 semesters). Computer Science and Information Systems has a different fee. Allow time for the online interview.',
  },
  'oc90-033': {
    title: 'AGH University of Krakow',
    fee: fee(3000, 'EUR', agh + 'education-offer-bachelor-studies'),
    english: link('IELTS 5.5', agh + 'recruitment/required-documents-bachelor'),
    timing: link('Applications open in June 2027. Look for the calendar in May.', agh + 'recruitment/deadlines-bachelor-studies'),
    note: 'Computer Science runs for 7 semesters. The separate Embedded Systems programme has a different price.',
  },
  'oc90-035': {
    title: 'Wrocław University of Science and Technology',
    fee: fee(pwrTuition, 'PLN', pwr),
    english: link('IELTS 5.5', pwr),
    timing: link('Check exam details in late April or early May 2027.', pwr),
    note: 'Applied Computer Science. In 2026/27 international applicants took an online mathematics and logic exam. The 2027 exam date is still pending.',
  },
  'oc90-038': {
    title: 'Lodz University of Technology',
    fee: fee(9000, 'PLN', lodz + 'fees-and-scholarships'),
    english: link('IELTS 6.0 plus an English entrance exam', lodz + 'language-requirements'),
    timing: link('Check the calendar for 2027 dates.', lodz + 'deadlines'),
    note: 'The fee category covers non-Polish citizens outside Article 324(2). Check exemptions with admissions. The advanced English exam requires at least 60% even with a language certificate.',
  },
};

// Restrict each source to its reviewed programme. A faculty can offer several CS degrees.
function reviewedCourse(institution) {
  const record = pilot.locations.find(row => row.institutionId === institution.slug);
  if (!record || institution.country !== pilot.country || !evidence[institution.slug]) return null;
  const programme = institution.programmes.find(p => p.id === record.programmeId
    && p.name === record.name && p.field === 'computer_science' && p.degree === pilot.degree
    && p.country === pilot.country && (!p.teachingLanguage || p.teachingLanguage === pilot.language));
  if (!programme) return null;
  return { institution, programme, record, entry: evidence[institution.slug] };
}

// The CS comparison requires a recurring fee and reviewed English and timing evidence.
export function polishCourse(institution) {
  const course = reviewedCourse(institution);
  return course?.entry.english && course.entry.timing ? course : null;
}

export function reviewPolishFee(institution, programme) {
  const row = pilot.locations.find(item => item.institutionId === institution.institutionId
    && item.programmeId === programme.id);
  if (!row) return null;
  const reference = evidence[row.institutionId].fee;
  const fact = programme.facts.tuition;
  const price = fact?.historical?.value ?? fact?.value;
  if (!price || price.feeYear !== reference.feeYear) return 'different_or_missing_season';
  if (price.period !== reference.period) return 'different_billing_period';
  if (price.currency !== reference.currency || price.amount !== reference.amount) return 'price_conflict';
  return 'same_price_check_applicability';
}

export function polishProfile(institution) {
  const course = reviewedCourse(institution);
  if (!course) return [];
  const { programme, entry, record } = course;
  if (entry.laterSemesterPLN) {
    const first = entry.fee.amount.toLocaleString('en-US') + ' EUR';
    const later = pln(entry.laterSemesterPLN);
    const room = pilot.housing.find(rate => rate.id === 'put-ds2-twin-2026'
      && rate.institutionId === institution.slug && rate.cityId === record.cityId);
    const rent = room && winterRent(room);
    return [{
      heading: 'What does the first year of Artificial Intelligence cost?',
      paragraphs: [
        'For fee-paying international students on the English BSc in 2026/27, the first semester cost ' + first + '. Each later semester cost ' + later + '. Budget for two payments in different currencies. Check the 2027/28 fees before applying.',
        ...(rent ? ['If you get a twin room in DS2, add ' + pln(rent.total) + ' for one bed from October through February. The 500 PLN reservation payment counts towards rent once you move in. Budget separately for the remaining months, food, travel and application fees.'] : []),
      ],
      links: [link('Check the English-taught degree', record.sources[0]), link('Compare semester fees', entry.fee.href),
        ...(rent ? [link('DS2 prices and reservation credit', room.sources[0]), link('How to apply for housing', room.sources[1])] : [])],
    }];
  }
  return [{
    heading: programme.name + ' in English',
    paragraphs: [entry.note],
    links: [link('Check the English-taught degree', record.sources[0]), entry.timing,
      ...(institution.slug === 'oc90-044' ? [link('Check tuition and fees', entry.fee.href), entry.english] : [])],
  }];
}

export function winterRent(rate) {
  if (rate.season !== '2026/27' || rate.unit !== 'bed_month' || rate.currency !== 'PLN'
    || rate.studentCategory !== 'own_student' || rate.occupants !== 2 || !rate.sources?.length) return null;
  const months = ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02'];
  const monthly = months.map(month => {
    if (!rate.rates) {
      const lastDay = new Date(Date.parse(month + '-01T00:00:00Z'));
      lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
      if (rate.effectiveFrom && rate.effectiveFrom > month + '-01') return null;
      if (rate.effectiveThrough && rate.effectiveThrough < lastDay.toISOString().slice(0, 10)) return null;
      return rate;
    }
    const matches = rate.rates.filter(r => r.from <= month && month <= r.through);
    return matches.length === 1 ? matches[0] : null;
  });
  if (monthly.some(row => !Number.isFinite(row?.amount) || row.amount <= 0
    || (row.maxAmount !== undefined && (!Number.isFinite(row.maxAmount) || row.maxAmount < row.amount)))) return null;
  const labels = monthly.map(row => row.maxAmount > row.amount
    ? row.amount.toLocaleString('en-US') + '–' + pln(row.maxAmount) : pln(row.amount));
  const factors = [...new Set(labels)].map(label => labels.filter(a => a === label).length + ' × ' + label);
  const total = monthly.reduce((sum, row) => sum + row.amount, 0);
  const ceiling = monthly.reduce((sum, row) => sum + (row.maxAmount ?? row.amount), 0);
  return { calculation: factors.join(' + '), total, ceiling };
}

function housingExamples(courses) {
  const examples = {
    'put-ds2-twin-2026': ['oc90-036', 'Poznań · DS2', 'Shared bathroom and kitchenette in the corridor. The 500 PLN reservation payment counts towards rent after check-in.', 'Apply through eAkademik'],
    'wut-riviera-twin-2026': ['oc90-032', 'Warsaw · Riviera', 'Standard twin room. Newly admitted international students can apply through ESKS. A separate reservation fee applies.', 'Check first-year applications'],
    'tul-iii-ix-twin-2026': ['oc90-038', 'Łódź · Halls III–IX', 'The October advance counts towards the October rent.', 'October advance rules'],
    'pwr-t4-t6-twin-2026': ['oc90-035', 'Wrocław · T-4 or T-6', 'These halls use a fixed rate. Other halls may charge separately for utilities.'],
    'agh-ds9-twin-2026': ['oc90-033', 'Kraków · DS9 Comfort+', 'The rate increases in January. Check-in and room transfer fees are extra.'],
    'kue-merkury-twin-2026': ['oc90-044', 'Kraków · Merkury', 'February rent may rise by up to 10%. Set aside another 700 PLN for a refundable deposit. Give at least 30 days’ notice before moving out.'],
  };
  const rows = pilot.housing.flatMap(rate => {
    const example = examples[rate.id];
    const course = courses.find(c => c.institution.slug === rate.institutionId);
    const rent = winterRent(rate);
    if (!course || !rent || !example || example[0] !== rate.institutionId || course.record.cityId !== rate.cityId) return [];
    return [{ cells: [example[1], course.entry.title,
      link(rent.calculation, rate.sources[0]), rent.total === rent.ceiling
        ? pln(rent.total) : rent.total.toLocaleString('en-US') + '–' + pln(rent.ceiling)], note: example[2],
      ...(example[3] && rate.sources[1] ? { profile: link(example[3], rate.sources[1]) } : {}) }];
  });
  if (rows.length < 2) return [];
  return [{
    heading: 'How much is a student room in Poland?',
    paragraphs: ['Compare one bed in a shared twin room from October 2026 through February 2027. These examples assume you attend the university listed and have secured a place. They exclude deposits and one-time charges.'],
    table: { layout: 'cards', emphasis: 3, columns: ['Hall', 'University', 'Months × monthly rate', 'Five months of rent'], rows },
    note: 'University housing tariffs checked 20 December 2026. These examples do not establish the teaching location or an offer of accommodation.',
  }];
}

export function polishPlanning(institutions) {
  const reviewed = institutions.map(reviewedCourse).filter(Boolean);
  const courses = institutions.map(polishCourse).filter(Boolean);
  if (!courses.length) return housingExamples(reviewed);
  const locations = courses.filter(({ record }) => record.cityStatus === 'verified'
    && record.evidenceLevel === 'programme');
  const sections = [];
  if (locations.length) sections.push({
    heading: 'Where can I study computer science in English?',
    paragraphs: ['Check the faculty as well as the city. Two degrees with similar names can have different fees, entry tests and application dates.'],
    table: { layout: 'cards', columns: ['City', 'Degree taught in English', 'University'],
      rows: locations.map(({ record, entry, programme, institution }) => ({
        cells: [record.city, link(programme.name, record.sources[0]), entry.title],
        profile: link('View fees and requirements', '/universities/' + institution.slug),
      })) },
  });
  sections.push(...housingExamples(reviewed));
  const pwr = locations.find(({ institution }) => institution.slug === 'oc90-035');
  const rate = pilot.housing.find(row => row.id === 'pwr-t4-t6-twin-2026');
  if (pwr && rate && rate.institutionId === pwr.institution.slug && rate.cityId === pwr.record.cityId
    && rate.season === '2026/27' && rate.unit === 'bed_month' && rate.currency === 'PLN'
    && rate.studentCategory === 'own_student' && rate.occupants === 2 && rate.amount > 0) {
    const rent = rate.amount * 5;
    sections.push({
      id: 'wroclaw-budget',
      semester: { tuition: pwrTuition, monthlyRent: rate.amount, months: 5 },
      heading: 'What would one semester in Wrocław cost?',
      paragraphs: ['For a fee-paying student from outside the EU, start with the Applied Computer Science fee and add housing separately. This example assumes a place in a shared room at Wrocław Tech for five full months.'],
      table: { layout: 'cards', columns: ['2026/27', 'Tuition per semester', 'One bed per month', 'Housing for five months', 'Tuition + housing only'], emphasis: 4,
        rows: [{ cells: [rate.season + ' · ' + rate.residences.join(' or ') + ' · twin room', pwr.entry.fee,
          link(pln(rate.amount), rate.sources[0]), pln(rent), pln(pwrTuition + rent)],
        note: 'Add food, transport, insurance and any one-time fees. Room availability and 2027/28 prices are unconfirmed. USD estimate at ECB rates on ' + rates.date + '.' }] },
      links: [link('Check how the university charges for a bed', rate.sources[1])],
    });
  }
  sections.push({
    heading: 'When should I apply to universities in Poland?',
    paragraphs: ['Each university sets its own dates. For October 2027, track the application opening, the last day to submit documents and any entrance exam separately.'],
    items: courses.map(({ entry }) => entry.title + ' — ' + entry.timing.label),
    links: courses.map(({ entry }) => link(entry.title + ' admissions', entry.timing.href)),
    note: 'Dates are provisional. A date for publishing exam details is different from the exam itself.',
  });
  return sections;
}

export function polishAdmissions(selected) {
  const rows = selected.flatMap(({ institution, programme }) => {
    const course = polishCourse(institution);
    if (course?.programme.id !== programme.id) return [];
    const { entry, record } = course;
    return [{ cells: [entry.title, link(programme.name, record.sources[0]), entry.fee, entry.english, entry.timing],
      profile: link('View university profile', '/universities/' + institution.slug), note: entry.note }];
  });
  if (!rows.length) return [];
  return [{
    heading: 'Planning for October 2027',
    paragraphs: ['Each price covers one semester in 2026/27 for a fee-paying international student. Your fee category can vary by university. Confirm exemptions, the 2027/28 rate and accepted English tests before budgeting.'],
    table: { layout: 'cards', columns: ['University', 'Degree taught in English', '2026/27 per semester', 'English test', 'Next step'], emphasis: 2, rows },
    note: 'Admissions pages checked 19–20 December 2026. USD estimates use ECB rates from ' + rates.date + '. An expected publication date is not an application deadline.',
  }, {
    heading: 'Applying with a school certificate from Uzbekistan',
    paragraphs: ['For a standard Uzbek secondary school certificate, start by requesting an individual recognition statement from NAWA. If you hold an IB diploma or already have a recognition decision, check the exemptions first. Your school qualification determines this step, even if you live elsewhere.'],
    links: [
      link('NAWA guide to Uzbek qualifications (Polish, page 4)', 'https://www.nawa.gov.pl/images/OPRACOWANIA-2025/Uzbekistan_1.pdf#page=4'),
      link('Request a statement or check exemptions', 'https://nawa.gov.pl/en/recognition/how-to-obtain-a-recognition-statement/secondary-school-certificate/'),
      link('Check the AGH mathematics exam and exemptions', agh + 'recruitment/recruitment-rules-bachelor'),
      link('Check which entrance exams apply in Łódź', lodz + 'exams'),
    ],
  }];
}
