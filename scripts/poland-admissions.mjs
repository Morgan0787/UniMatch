// Editorial evidence only. These historical fees must never become eligibility rules.
import pilot from '../docs/qa/poland-locations.json' with { type: 'json' };
import rates from '../src/lib/tuitionExchangeRates.json' with { type: 'json' };
const wut = 'https://www.students.pw.edu.pl/index.php/';
const agh = 'https://www.international.agh.edu.pl/en/studies/';
const pwr = 'https://rekrutacja.pwr.edu.pl/en/for-foreigners/fee-paying-basis-of-studies-and-scholarship-holders/admission/bachelor-studies/';
const lodz = 'https://apply.p.lodz.pl/en/enrollment/enroll/';
const link = (label, href) => ({ label, href });
const pln = value => value.toLocaleString('en-US') + ' PLN';
const pwrTuition = 8900;
function fee(amount, currency, url, period = 'semester') {
  const original = currency === 'PLN' ? pln(amount) : '€' + amount.toLocaleString('en-US');
  return { ...link(original, url),
    amount, currency, feeYear: '2026/27', period };
}

const source = (id, index) => pilot.locations.find(row => row.institutionId === id)?.sources[index];
const evidence = {
  'oc90-037': {
    title: 'Gdańsk University of Technology',
    fee: fee(10000, 'PLN', source('oc90-037', 1)),
    intro: 'Data Engineering is a seven-semester BSc taught in English. Admissions considers mathematics and either physics or informatics. The programme has one intake each year, in October.',
    question: 'Why do two Gdańsk Tech pages show different fees?',
    explain: price => 'The 2026/27 fee table lists ' + pln(price) + ' per semester for non-EU applicants. The degree page lists 9,000 PLN without a year. Use the dated rate for planning and check the amount and payment deadline in your offer letter. EU applicants follow different fee rules.',
    actions: ['Degree and selection subjects', '2026/27 fees by citizenship', 'Check the October admission calendar'],
  },
  'oc90-031': {
    title: 'University of Warsaw',
    fee: fee(4000, 'EUR', source('oc90-031', 1), 'year'),
    intro: 'Business and Management is taught in English. At the University of Warsaw your payment schedule can change the total cost of a year.',
    question: 'How much extra do instalments cost?',
    explain: price => 'For 2026/27 one payment cost €' + price.toLocaleString('en-US') + '. Two payments of €2,200 came to €4,400. Four payments of €1,200 came to €4,800. Paying in full saved up to €800. The 2027/28 estimate assumes a single payment.',
    actions: ['Business and Management admissions', 'Compare payment schedules', 'Check the application calendar'],
  },
  'oc90-034': {
    title: 'Jagiellonian University',
    fee: fee(3000, 'PLN', source('oc90-034', 0)),
    intro: 'The Mathematics and Computer Science Advanced Track starts in English. From year two, some classes are in Polish. Students without Polish citizenship take a compulsory Polish course in year one.',
    question: 'What should I prepare for the Advanced Track?',
    explain: price => 'Prepare for an interview in English and check whether you qualify for an exemption. For a fee-paying international student, the faculty lists ' + pln(price) + ' per semester, or ' + pln(price * 2) + ' for two semesters at that rate. Check scholarship terms before counting on a waiver.',
    actions: ['Teaching languages, interview and fees', 'Browse the course syllabus', 'International student guide'],
  },
  'oc90-045': {
    title: 'Wrocław University of Economics and Business',
    fee: fee(3410, 'PLN', source('oc90-045', 1)),
    intro: 'Business Informatics is a full-time bachelor’s degree taught in English. It combines computing with management. Check which fee schedule applies to you before you budget.',
    question: 'Which tuition rate applies to Business Informatics?',
    explain: price => 'The Polish 2026/27 schedule lists ' + pln(price) + ' per semester for this full-time degree. International applicants should confirm their fee category on the university’s separate tuition page. Check the full-time English bachelor’s row.',
    actions: ['Business Informatics curriculum', '2026/27 fee schedule in Polish', 'Tuition for international applicants'],
  },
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
    && p.name === record.name && p.field === (record.field ?? 'computer_science') && p.degree === pilot.degree
    && p.country === pilot.country && (!p.teachingLanguage || p.teachingLanguage === pilot.language));
  if (!programme) return null;
  return { institution, programme, record, entry: evidence[institution.slug] };
}

// The CS comparison requires a recurring fee and reviewed English and timing evidence.
export function polishCourse(institution) {
  const course = reviewedCourse(institution);
  return course?.programme.field === 'computer_science' && course.entry.english && course.entry.timing ? course : null;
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

export function polishProfile(institution, housingHref) {
  const course = reviewedCourse(institution);
  if (!course) return [];
  const { programme, entry, record } = course;
  if (entry.question) {
    const room = pilot.housing.find(rate => rate.institutionId === institution.slug && rate.cityId === record.cityId);
    const rent = room && winterRent(room);
    const example = room && examples[room.id];
    const paragraphs = [entry.explain(entry.fee.amount)];
    const links = entry.actions.flatMap((label, index) => record.sources[index] ? [link(label, record.sources[index])] : []);
    if (rent && example?.[0] === institution.slug && rent.total === rent.ceiling) {
      const hall = room.residences[0];
      paragraphs.push('If allocated a bed in a twin room at ' + hall + ', five full months from October 2026 through February 2027 cost ' + pln(rent.total) + ' in rent. ' + example[2]);
      links.push(link(hall + ' housing rates', room.sources[0]));
      if (housingHref) links.push(link('Compare student rooms in Poland', housingHref));
    }
    return [{ heading: entry.question, paragraphs, links }];
  }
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

export function polishIntro(institution) {
  return institution.programmes.length === 1 ? reviewedCourse(institution)?.entry.intro : undefined;
}

const examples = {
    'pg-ds2-twin-2026': ['oc90-037', 'Gdańsk · DS2', 'Shared toilet. The 700 PLN deposit is separate. Rent starts on the date of the housing referral.', 'Check DS2 facilities'],
    'uw-zwirek-twin-2026': ['oc90-031', 'Warsaw · DS2 Żwirek', 'Active UW student status is required. Check the 530 PLN reservation payment before arrival.', 'Check UW housing rules'],
    'uj-zaczek-twin-2026': ['oc90-034', 'Kraków · Żaczek', 'The shared-room rate also applies to twin rooms. A particular room type is not guaranteed.', 'Check room types'],
    'uew-slezak-twin-2026': ['oc90-045', 'Wrocław · Ślężak', 'Small standard twin room. Larger rooms and upgraded rooms cost more.', 'How to apply for a room'],
    'put-ds2-twin-2026': ['oc90-036', 'Poznań · DS2', 'Shared bathroom and kitchenette in the corridor. The 500 PLN reservation payment counts towards rent after check-in.', 'Apply through eAkademik'],
    'wut-riviera-twin-2026': ['oc90-032', 'Warsaw · Riviera', 'Standard twin room. Newly admitted international students can apply through ESKS. A separate reservation fee applies.', 'Check first-year applications'],
    'tul-iii-ix-twin-2026': ['oc90-038', 'Łódź · Halls III–IX', 'The October advance counts towards the October rent.', 'October advance rules'],
    'pwr-t4-t6-twin-2026': ['oc90-035', 'Wrocław · T-4 or T-6', 'These halls use a fixed rate. Other halls may charge separately for utilities.'],
    'agh-ds9-twin-2026': ['oc90-033', 'Kraków · DS9 Comfort+', 'The rate increases in January. Check-in and room transfer fees are extra.'],
    'kue-merkury-twin-2026': ['oc90-044', 'Kraków · Merkury', 'February rent may rise by up to 10%. Set aside another 700 PLN for a refundable deposit. Give at least 30 days’ notice before moving out.'],
};
function housingExamples(courses) {
  const rows = pilot.housing.flatMap(rate => {
    const example = examples[rate.id];
    const course = courses.find(c => c.institution.slug === rate.institutionId);
    const rent = winterRent(rate);
    if (!course || !rent || !example || example[0] !== rate.institutionId || course.record.cityId !== rate.cityId) return [];
    return [{ total: rent.total, quotes: { 3: { currency: rate.currency, amount: rent.total, max: rent.ceiling } },
      cells: [example[1], link(course.entry.title, '/universities/' + course.institution.slug),
      link(rent.calculation, rate.sources[0]), rent.total === rent.ceiling
        ? pln(rent.total) : rent.total.toLocaleString('en-US') + '–' + pln(rent.ceiling)], note: example[2],
      ...(example[3] && rate.sources[1] ? { profile: link(example[3], rate.sources[1]) } : {}) }];
  }).sort((a, b) => a.total - b.total);
  if (rows.length < 2) return [];
  return [{
    id: 'student-housing',
    heading: 'How much is a student room in Poland?',
    paragraphs: ['Compare one bed in a twin room for five full months, October 2026 through February 2027. The lowest rent is shown first. Choose a university to check its programme and fees. These prices assume you study there and have a place. Deposits and one-time charges are extra.'],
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
        rows: [{ quotes: {
          1: { currency: 'PLN', amount: pwrTuition },
          2: { currency: 'PLN', amount: rate.amount },
          3: { currency: 'PLN', amount: rent },
          4: { currency: 'PLN', amount: pwrTuition + rent },
        }, cells: [rate.season + ' · ' + rate.residences.join(' or ') + ' · twin room', pwr.entry.fee,
          link(pln(rate.amount), rate.sources[0]), pln(rent), pln(pwrTuition + rent)],
        note: 'Add food, transport, insurance and any one-time fees. Room availability and 2027/28 prices are unconfirmed. Estimates use ECB rates from ' + rates.date + '.' }] },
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
    return [{ quotes: { 2: { currency: entry.fee.currency, amount: entry.fee.amount } },
      cells: [entry.title, link(programme.name, record.sources[0]), entry.fee, entry.english, entry.timing],
      profile: link('View university profile', '/universities/' + institution.slug), note: entry.note }];
  });
  if (!rows.length) return [];
  return [{
    heading: 'Planning for October 2027',
    paragraphs: ['Each price covers one semester in 2026/27 for a fee-paying international student. Your fee category can vary by university. Confirm exemptions, the 2027/28 rate and accepted English tests before budgeting.'],
    table: { layout: 'cards', columns: ['University', 'Degree taught in English', '2026/27 per semester', 'English test', 'Next step'], emphasis: 2, rows },
    note: 'Admissions pages checked 19–20 December 2026. Estimates use ECB rates from ' + rates.date + '. An expected publication date is not an application deadline.',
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
