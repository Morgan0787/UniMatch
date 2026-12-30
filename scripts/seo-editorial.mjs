import { costScope } from '../src/lib/costScope.js';
import examples from '../src/lib/firstYearExamples.json' with { type: 'json' };
import { calculatorPresets } from '../src/lib/firstYearCosts.js';
// Editorial records are opt-in. A draft is never emitted or linked.
const CHECKED_DATE = 'Checked 22 November 2026';

const polandSource = {
  label: 'Study in Poland — application guide',
  href: 'https://study.gov.pl/how-to-apply',
  detail: 'Checked 11 November 2026',
};
const germanySource = {
  label: 'DAAD — admission requirements overview',
  href: 'https://www.daad.de/en/studying-in-germany/requirements/overview/',
  detail: 'Checked 11 November 2026',
};
const ukSource = {
  label: 'Study UK (British Council) — official international student guide',
  href: 'https://study-uk.britishcouncil.org/',
  detail: CHECKED_DATE,
};
const ucasSource = {
  label: 'UCAS — official UK undergraduate admissions portal',
  href: 'https://www.ucas.com/',
  detail: CHECKED_DATE,
};
const italySource = {
  label: 'Study in Italy — Italian Ministry of Foreign Affairs',
  href: 'https://studyinitaly.esteri.it/',
  detail: CHECKED_DATE,
};
const universitalySource = {
  label: 'Universitaly — official Italian higher education portal',
  href: 'https://www.universitaly.it/',
  detail: CHECKED_DATE,
};
const usaSource = {
  label: 'EducationUSA — U.S. Department of State advising network',
  href: 'https://educationusa.state.gov/',
  detail: CHECKED_DATE,
};
const finlandSource = {
  label: 'Study in Finland — Finnish National Agency for Education',
  href: 'https://www.studyinfinland.fi/',
  detail: CHECKED_DATE,
};
const studyinfoSource = {
  label: 'Studyinfo.fi — official Finnish national application portal',
  href: 'https://opintopolku.fi/konfo/en/',
  detail: CHECKED_DATE,
};
const netherlandsSource = {
  label: 'Study in NL (Nuffic) — official Dutch higher education guide',
  href: 'https://www.studyinnl.org/',
  detail: CHECKED_DATE,
};
const koreaSource = {
  label: 'Study in Korea (NIIED) — Korean government portal',
  href: 'https://www.studyinkorea.go.kr/',
  detail: CHECKED_DATE,
};
const spainSource = {
  label: 'Ministry of Education, Vocational Training and Sports — Spain',
  href: 'https://www.educacionfpydeportes.gob.es/en/portada.html',
  detail: CHECKED_DATE,
};
const hungarySource = {
  label: 'Study in Hungary (Tempus Public Foundation) — official portal',
  href: 'https://studyinhungary.hu/',
  detail: CHECKED_DATE,
};
const irelandSource = {
  label: 'Education in Ireland — official national higher education portal',
  href: 'https://www.educationinireland.com/en/',
  detail: CHECKED_DATE,
};
const franceSource = {
  label: 'Campus France — official national agency for higher education in France',
  href: 'https://www.campusfrance.org/en',
  detail: CHECKED_DATE,
};
const austriaSource = {
  label: 'Study in Austria (OeAD) — official higher education portal',
  href: 'https://studyinaustria.at/en/',
  detail: CHECKED_DATE,
};

export const countries = {
  'united-kingdom': {
    name: 'United Kingdom',
    intro: 'Compare undergraduate bachelor’s degrees at UK universities across computer science, business and engineering. Verify international tuition bands, IELTS scores and accepted high school qualifications on each university profile and UCAS.',
    advice: 'Most full-time UK undergraduate applications go through UCAS, while international fee status, entry grades and accepted English tests are published per course by each university. Check whether your secondary school diploma qualifies for direct three-year entry or requires a foundation year.',
    source: ukSource,
    extraSources: [ucasSource],
  },
  germany: {
    name: 'Germany',
    intro: 'Explore German universities and use the programme sources to compare degree options in English and German. Before you settle on a shortlist, check whether your school qualification gives you direct access to the course you want.',
    advice: 'Use the DAAD admission resources to check how your qualification is recognised. Confirm the outcome, accepted IELTS or German certificates and any semester contribution with the university. Keep possible preparatory routes separate from direct entry when comparing how long each option could take.',
    source: germanySource,
  },
  italy: {
    name: 'Italy',
    intro: 'Browse Italian universities offering English-taught and Italian-taught bachelor’s degrees. Follow the official programme sources to check intake schedules, entrance tests and pre-enrolment rules.',
    advice: 'Non-EU applicants typically complete pre-enrolment steps alongside university-level admissions and any required entrance exams (such as TOLC or programme-specific assessments). Always check Universitaly and the university’s call for applications for the exact intake year.',
    source: italySource,
    extraSources: [universitalySource],
  },
  poland: {
    name: 'Poland',
    intro: 'Apply directly to each Polish university. Compare degrees by city, check how tuition is billed and make a separate calendar for each application.',
    advice: 'Applications go directly to each institution. Make a separate checklist for each programme: required school documents, any translations or apostille steps, language evidence and the application deadline. The national study portal explains the process, and the university publishes the requirements for its own programme.',
    source: polandSource,
  },
  'united-states': {
    name: 'United States',
    intro: 'Explore U.S. universities on UniMatch and review verified programme pages before applying. Always verify published tuition scopes, scholarship policies and testing rules on each university’s official international admissions page.',
    advice: 'Undergraduate admissions in the United States evaluate high school transcripts, grade scales, language proficiency tests and institutional deadlines individually. Check EducationUSA alongside each university’s international admissions page for current fee schedules and financial aid rules.',
    source: usaSource,
  },
  finland: {
    name: 'Finland',
    intro: 'Compare English-taught bachelor’s programmes at Finnish universities and universities of applied sciences. Check joint application dates, non-EU tuition rules and entrance requirements before applying.',
    advice: 'Applications to degree programmes in Finland are managed through Studyinfo.fi, where application windows and eligibility rules are published per intake. Verify whether SAT scores, entrance exams or specific IELTS thresholds are required for your chosen programme.',
    source: finlandSource,
    extraSources: [studyinfoSource],
  },
  netherlands: {
    name: 'Netherlands',
    intro: 'Compare Dutch research universities and universities of applied sciences offering English-taught bachelor’s degrees. Review Numerus Fixus deadlines, matching procedures and statutory or institutional tuition scope.',
    advice: 'Check whether your chosen programme has an early Numerus Fixus selection deadline or a standard international deadline, and verify how Nuffic assesses your secondary diploma for research versus applied sciences entry.',
    source: netherlandsSource,
  },
  'south-korea': {
    name: 'South Korea',
    intro: 'Browse South Korean universities offering English-track and bilingual bachelor’s programmes in business, IT and engineering. Verify per-semester tuition in KRW, IELTS or TOPIK criteria and round deadlines on official admissions notices.',
    advice: 'International undergraduate admissions in South Korea generally open separately from domestic rounds and publish strict document authentication rules and tuition schedules per semester. Confirm whether your track requires IELTS, TOPIK or both.',
    source: koreaSource,
  },
  spain: {
    name: 'Spain',
    intro: 'Compare Spanish universities offering bilingual and English-taught bachelor’s degrees. Verify credential homologation or UNEDasiss assessment requirements and regional tuition rules before applying.',
    advice: 'International applicants from non-EU school systems typically verify how their secondary diploma maps onto Spanish university access criteria, alongside university-specific language requirements and intake calendars.',
    source: spainSource,
  },
  hungary: {
    name: 'Hungary',
    intro: 'Compare tuition and living costs for international students in Hungary. Check whether your programme quotes a semester or a year before you plan your budget.',
    advice: 'Hungarian institutions publish separate self-financed tuition schedules and application deadlines for international applicants. Review the official programme source for required school subjects, medical or document checks, and interview rounds.',
    source: hungarySource,
  },
  ireland: {
    name: 'Ireland',
    intro: 'Compare undergraduate programmes in Ireland. Open a profile to check the entry route, English requirements and available fee references for your intake.',
    advice: 'International non-EU applicants frequently apply directly to Irish institutions rather than through CAO, with published international fee schedules and country-specific high school grade equivalencies. Confirm exact dates and deposit rules with the admissions office.',
    source: irelandSource,
  },
  france: {
    name: 'France',
    intro: 'Explore bachelor’s programmes at French universities and compare language of instruction, application routes and official fees before applying.',
    advice: 'Depending on nationality, country of residence and institution type, applicants apply either through Campus France (Études en France), Parcoursup or direct institutional portals. Check which procedure applies to your residency status and intake year.',
    source: franceSource,
  },
  austria: {
    name: 'Austria',
    intro: 'Explore Austrian universities offering bachelor’s programmes and verify credential recognition, tuition category and accepted language certificates using official university sources.',
    advice: 'Admission to Austrian universities requires formal verification that your school-leaving certificate grants access to the same field of study (Reifezeugnis / special university entrance qualification) alongside published German or English proficiency levels.',
    source: austriaSource,
  },
};

const uweComputerScience = 'https://courses.uwe.ac.uk/G400/2027/computer-science';
const manchesterComputerScience = 'https://www.manchester.ac.uk/study/undergraduate/courses/2027/00560/bsc-computer-science/all-content/';

function budgetRow(name, currency, tuition, living, max, feePage, livingPage, institutionSlug) {
  const format = new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format;
  const range = (low, high) => low === high ? format(low) : format(low) + '–' + format(high);
  const quotes = {
    1: { currency, amount: tuition },
    2: { currency, amount: living, max },
    3: { currency, amount: tuition + living, max: tuition + max },
  };
  return { institutionSlug, quotes, cells: [
    name, { label: format(tuition), href: feePage }, { label: range(living, max), href: livingPage },
    range(tuition + living, tuition + max),
  ] };
}
export function yearBudgetRows(rows, language = 'en') {
  const ru = language === 'ru';
  const estimates = calculatorPresets(rows);
  const notes = {
    bucharest: ru ? 'Румыния · FILS, 2026/27. Студент из-за пределов ЕС оплачивает учёбу сам. 9 месяцев с местом в общежитии CPV, если его выделят. Лето и перелёт отдельно.' : 'Romania · FILS, 2026/27. Self-funded non-EU student, nine months with a CPV dorm place if allocated. Summer and flights are extra.',
    dublin: ru ? 'Ирландия · Тариф для студентов из-за пределов ЕС, 2027/28. Включены перелёты, страховка и иммиграционные сборы.' : 'Ireland · Non-EU fees, 2027/28. Flights, insurance and immigration costs are included.',
    bristol: ru ? 'Великобритания · Computer Science, набор 2027. Международный тариф и проживание в жилье средней цены на учебный год.' : 'UK · Computer Science, 2027 entry. International tuition and an academic year with mid-range housing.',
    manchester: ru ? 'Великобритания · Computer Science, международный тариф 2027 года. Расходы на жизнь за 41 неделю по оценке 2026/27.' : 'UK · Computer Science, 2027 international tuition. Living costs cover 41 weeks at 2026/27 estimates.',
  };
  return ['bucharest', 'debrecen', 'pecs', 'dublin', 'bristol', 'manchester'].map(code => {
    const row = rows.find(item => item.code === code);
    const name = ['dublin', 'bucharest'].includes(code) ? { label: row.name, href: row.sources[2] } : row.name;
    const { min = estimates[code].living, max = estimates[code].living } = row.living;
    return {
      ...budgetRow(name, row.currency, row.tuition, min, max, row.sources[0], row.sources[1], row.institution_id),
      note: notes[code] || costScope(row, language), preset: code, calculate: ru ? 'Изменить расчёт' : 'Adjust this budget',
    };
  });
}

const ieltsExampleRows = [
  { institutionSlug: 'gb-university-of-west-of-england', cells: [{ label: 'UWE Bristol', href: uweComputerScience }, '6.0', '5.5'] },
  { institutionSlug: 'oc90-001', cells: [{ label: 'University of Manchester', href: manchesterComputerScience }, '6.5', '6.5'] },
];

export const guides = [
  {
    state: 'published',
    translationKey: 'check-university-application-requirements',
    topicLabel: 'Admissions requirements',
    slug: 'check-university-application-requirements',
    language: 'en',
    datePublished: '2026-11-11',
    dateModified: '2026-12-02',
    heading: 'How to check university application requirements',
    intro: 'Turn an overseas university shortlist into a checklist you can verify. Keep one record per programme and intake so requirements for different degrees or applicant groups do not get mixed together.',
    sections: [
      {
        heading: 'Record the exact programme and intake',
        paragraphs: ['Save the official programme and admissions links. Record the degree, campus, teaching language and intake. For example, in Poland you apply directly to each institution and use its programme page to confirm the required documents and deadlines.', 'Copy these fields into your shortlist: programme, campus, intake, applicant category, deadline, official link and date checked.'],
        links: [polandSource],
      },
      {
        heading: 'Check how your qualification is assessed',
        paragraphs: ['Identify your school qualification by its exact name and country. In countries such as Germany, start with DAAD recognition resources and ask the university whether your qualification gives direct access or requires a preparatory route.'],
        links: [germanySource],
      },
      {
        heading: 'Separate confirmed details from open questions',
        paragraphs: ['Write down the date you checked each source, the language evidence it lists and the deadline that applies to your applicant group. If a page describes an earlier intake or another qualification, leave the field open and ask the admissions office to confirm it in writing.'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'check-university-application-requirements',
    topicLabel: 'Требования к поступлению',
    slug: 'kak-proverit-trebovaniya-k-postupleniyu',
    language: 'ru',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Как проверить требования к поступлению',
    heading: 'Как проверить требования к поступлению в зарубежный университет',
    intro: 'Превратите список зарубежных вузов в понятный чек-лист перед подачей документов. Ведите отдельную карточку для каждой программы и года набора, чтобы не смешивать условия разных стран и факультетов.',
    sections: [
      {
        heading: 'Фиксируйте точную программу и набор',
        paragraphs: ['Сохраняйте прямые ссылки на официальную страницу программы и приёмной комиссии. Записывайте степень, кампус, язык обучения, дату проверки и дедлайн именно для вашей категории абитуриента (например, non-EU).', 'Скопируйте в список поля: программа, кампус, набор, категория абитуриента, дедлайн, официальная ссылка и дата проверки.'],
        links: [polandSource, ukSource],
      },
      {
        heading: 'Проверяйте признание аттестата и язык',
        paragraphs: ['Уточняйте заранее, даёт ли ваш школьный аттестат прямой доступ к бакалавриату или требуется подготовительный год. Для Германии используйте базу DAAD, а для Великобритании — требования вузов и UCAS.'],
        links: [germanySource, ucasSource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'check-university-application-requirements',
    topicLabel: 'Qabul talablari',
    slug: 'universitet-qabul-talablarini-tekshirish',
    language: 'uz',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Qabul talablarini qanday tekshirish mumkin',
    heading: 'Xorijiy universitetga qabul talablarini qanday tekshirish mumkin',
    intro: 'Xorijiy universitetlar ro‘yxatini hujjat topshirishdan oldin aniq tekshiruv jadvaliga aylantiring. Turli davlat va fakultet talablarini aralashtirib yubormaslik uchun har bir dastur va qabul yili uchun alohida yozuv yuriting.',
    sections: [
      {
        heading: 'Aniq dastur, til va qabul davrini qayd eting',
        paragraphs: ['Har bir universitet profilidagi rasmiy dastur va qabul sahifasini saqlab qo‘ying. Ta’lim bosqichi, kampus, o‘qitish tili va xalqaro abituriyentlar uchun amal qiladigan hujjat topshirish muddatini yozib oling.', 'Jadvalga dastur, kampus, qabul davri, abituriyent toifasi, muddat, rasmiy havola va tekshirgan sanangizni kiriting.'],
        links: [polandSource, ukSource],
      },
      {
        heading: 'Maktab shahodatnomasi va til sertifikatini solishtiring',
        paragraphs: ['Attestat yoki diplom mamlakatda to‘g‘ridan-to‘g‘ri bakalavrga o‘tish huquqini berishini yoki tayyorlov bosqichi (foundation) kerakligini DAAD yoki rasmiy milliy portallar orqali tekshiring.'],
        links: [germanySource, studyinfoSource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'compare-tuition-and-english-programmes',
    topicLabel: 'Tuition and programmes',
    slug: 'compare-tuition-and-english-programmes',
    language: 'en',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Compare English-Taught Degree Tuition',
    heading: 'How to compare tuition fees and English-taught bachelor’s programmes',
    intro: 'Compare international bachelor’s tuition across currencies, billing periods and fee categories accurately, while keeping tuition budgets separate from living costs.',
    sections: [
      {
        heading: 'Match the billing period and student category',
        paragraphs: ['Universities publish tuition per year, per semester or per credit, and often distinguish domestic or EU fees from international non-EU rates. Always verify the exact scope on the programme source before comparing totals.', 'Record the amount, currency, billing period, fee year, student category and mandatory fees. Flag earlier figures and annualise fees only when the university confirms the number of billable semesters or credits.'],
        links: [netherlandsSource, finlandSource],
      },
      {
        heading: 'Check language of instruction and exam thresholds',
        paragraphs: ['Confirm whether the entire degree track is taught in English and which proficiency certificates (IELTS, TOEFL, Cambridge or TOPIK for Korean tracks) and sub-score minimums apply for the target intake.'],
        links: [koreaSource, italySource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'compare-tuition-and-english-programmes',
    topicLabel: 'Стоимость и программы',
    slug: 'sravnenie-stoimosti-obucheniya-i-programm-na-angliyskom',
    language: 'ru',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Как сравнить цены на бакалавриат на английском',
    heading: 'Как сравнивать стоимость обучения и программы бакалавриата на английском',
    intro: 'Сравнивайте стоимость обучения за рубежом корректно: учитывайте валюту, период оплаты и статус абитуриента (EU или non-EU), отделяя плату за учёбу от расходов на проживание.',
    sections: [
      {
        heading: 'Сверяйте период оплаты и категорию студента',
        paragraphs: ['В разных странах цена указывается за год, семестр или кредит. Перед расчётом бюджета уточните, для какой категории студентов (international / non-EU) указана сумма на официальной странице программы.', 'Запишите сумму, валюту, период оплаты, учебный год, категорию и обязательные сборы. Помечайте старые цены годом. Пересчитывайте цену в годовую, когда вуз подтверждает число оплачиваемых семестров или кредитов.'],
        links: [netherlandsSource, finlandSource],
      },
      {
        heading: 'Проверяйте язык обучения и минимальные баллы',
        paragraphs: ['Убедитесь, что выбранный трек полностью преподаётся на английском языке, и проверьте требования по IELTS, TOEFL или TOPIK (включая минимальные баллы по секциям, если они заданы).'],
        links: [koreaSource, italySource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'compare-tuition-and-english-programmes',
    topicLabel: 'O‘qish haqi va dasturlar',
    slug: 'oqish-haqi-va-ingliz-tilidagi-bakalavr-dasturlarini-solishtirish',
    language: 'uz',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Ingliz tilidagi bakalavr narxini solishtirish',
    heading: 'O‘qish haqi va ingliz tilidagi bakalavr dasturlarini qanday solishtirish mumkin',
    intro: 'Turli mamlakatlardagi o‘qish haqini valyuta, to‘lov davri va talaba toifasi (xalqaro / non-EU) bo‘yicha to‘g‘ri taqqoslang hamda yashash xarajatlarini alohida hisoblang.',
    sections: [
      {
        heading: 'To‘lov davri va talaba toifasini aniqlang',
        paragraphs: ['Universitetlar o‘qish narxini yiliga, semestrga yoki kreditga qarab belgilaydi. Bir nechta dasturni solishtirishdan oldin ko‘rsatilgan summa xalqaro talabalar uchun ekanini rasmiy manbadan tekshiring.', 'Summa, valyuta, to‘lov davri, o‘quv yili, talaba toifasi va majburiy yig‘imlarni yozing. Eski narxni yili bilan belgilang. Universitet to‘lanadigan semestr yoki kredit sonini tasdiqlasa, yillik summani hisoblang.'],
        links: [netherlandsSource, finlandSource],
      },
      {
        heading: 'Ta’lim tili va sertifikat talablarini tekshiring',
        paragraphs: ['Dastur to‘liq ingliz tilida o‘qitilishini hamda qaysi IELTS, TOEFL yoki TOPIK ballari (jumladan bo‘limlar bo‘yicha minimal talablar) qabul qilinishini tasdiqlang.'],
        links: [koreaSource, italySource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'prepare-academic-documents-and-language-scores',
    topicLabel: 'Application documents',
    slug: 'prepare-academic-documents-and-language-scores',
    language: 'en',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Transcripts, GPA & Language Certificates',
    heading: 'Preparing transcripts, GPA scales and language certificates for bachelor’s applications',
    intro: 'Organise your secondary school transcripts, original grading scale, official translations and IELTS or TOPIK validity dates early so deadlines do not catch you off guard.',
    sections: [
      {
        heading: 'Keep your original GPA scale clearly documented',
        paragraphs: ['Universities evaluate applicants on their original national grading system or request certified evaluations rather than informal estimates. Keep official transcripts showing both grades and grading scales ready.', 'For each document, record who issues it, whether a certified translation or direct submission is required, and the date it must arrive.'],
        links: [usaSource, irelandSource],
      },
      {
        heading: 'Plan language testing and official portals ahead of deadlines',
        paragraphs: ['Check certificate validity windows, score-sending timelines and whether your destination uses a centralised portal such as Campus France, Studyinfo.fi or UCAS.'],
        links: [franceSource, austriaSource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'prepare-academic-documents-and-language-scores',
    topicLabel: 'Документы для поступления',
    slug: 'podgotovka-dokumentov-gpa-i-yazykovyh-sertifikatov',
    language: 'ru',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Аттестат, GPA и языковые сертификаты',
    heading: 'Подготовка аттестата, GPA и языковых сертификатов для поступления на бакалавриат',
    intro: 'Заранее подготовьте выписку оценок в оригинальной шкале, переводы документов и действительный сертификат IELTS или TOPIK, чтобы вовремя уложиться в приёмные окна.',
    sections: [
      {
        heading: 'Сохраняйте оригинальную шкалу оценок',
        paragraphs: ['Приёмные комиссии оценивают аттестат в исходной национальной системе или запрашивают официальную нострификацию. Не опирайтесь на примерные пересчёты без подтверждения со стороны вуза.', 'Для каждого документа запишите, кто его выдаёт, нужен ли заверенный перевод, кто должен отправить файл и к какой дате его должен получить вуз.'],
        links: [usaSource, irelandSource],
      },
      {
        heading: 'Учитывайте сроки национальных порталов и языковых тестов',
        paragraphs: ['Проверяйте срок действия сертификата на момент зачисления и порядок подачи через национальные системы вроде Campus France, Studyinfo.fi или UCAS.'],
        links: [franceSource, austriaSource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'prepare-academic-documents-and-language-scores',
    topicLabel: 'Hujjatlar va sertifikatlar',
    slug: 'attestat-gpa-va-til-sertifikatlarini-tayyorlash',
    language: 'uz',
    datePublished: '2026-11-22',
    dateModified: '2026-12-02',
    searchTitle: 'Qabul uchun attestat, GPA va til sertifikatlari',
    heading: 'Bakalavriatga hujjat topshirishda attestat, GPA va til sertifikatlarini tayyorlash',
    intro: 'Qabul muddatlariga ulgurish uchun maktab baholari ko‘chirmasi, asl baholash shkalasi, rasmiy tarjimalar hamda IELTS yoki TOPIK sertifikatlaringizni oldindan tayyorlab qo‘ying.',
    sections: [
      {
        heading: 'Asl baholash shkalasini saqlab qo‘ying',
        paragraphs: ['Universitetlar abituriyentlarni milliy baholash tizimi asosida yoki rasmiy tasdiqlangan baholash hujjati orqali ko‘rib chiqadi. Universitet tasdiqlamagan taxminiy GPA konvertatsiyasiga tayanmang.', 'Har bir hujjat uchun uni kim berishini, tasdiqlangan tarjima kerakligini, kim yuborishini va universitet uni qachon olishi kerakligini yozib qo‘ying.'],
        links: [usaSource, irelandSource],
      },
      {
        heading: 'Til imtihonlari va markazlashgan portallarni oldindan rejalashtiring',
        paragraphs: ['Til sertifikatining amal qilish muddati va Campus France, Studyinfo.fi yoki UCAS kabi milliy portallar orqali ariza topshirish tartibini rasmiy manbalardan tekshiring.'],
        links: [franceSource, austriaSource],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'ielts-for-study-abroad',
    topicLabel: 'IELTS scores',
    slug: 'ielts-for-study-abroad',
    language: 'en',
    datePublished: '2026-11-22',
    dateModified: '2026-12-11',
    heading: 'What IELTS Score Do I Need to Study Abroad?',
    intro: 'IELTS requirements can set a minimum overall band and a separate minimum in each of the four sections: Listening, Reading, Writing and Speaking. For 2027 Computer Science entry, UWE Bristol asks for 6.0 overall and 5.5 in each section; Manchester asks for 6.5 overall and in each section.',
    sections: [
      {
        heading: 'IELTS scores for two Computer Science degrees',
        paragraphs: ['Published IELTS Academic minimums for 2027 entry.'],
        table: { columns: ['University and course requirements', 'Overall', 'Each section'], rows: ieltsExampleRows, layout: 'cards' },
        note: 'Example: Listening 7.0, Reading 6.5, Writing 6.0 and Speaking 6.5 give you 6.5 overall. That meets UWE Bristol’s IELTS minimum. Manchester requires 6.5 in Writing.',
      },
      {
        heading: 'Start with the course page',
        paragraphs: ['Use the official page for your degree and entry year. Check the accepted test format, minimum for Listening, Reading, Writing and Speaking, and deadline for sending your results.'],
        links: [
          { label: 'IELTS Academic test', href: 'https://ielts.org/take-a-test/test-types/ielts-academic-test', detail: 'Checked 22 November 2026' },
          { label: 'How universities set IELTS scores', href: 'https://ielts.org/organisations/academic-institutions', detail: 'Checked 22 November 2026' },
        ],
      },
      {
        heading: 'Make a score and date checklist',
        paragraphs: ['Copy this list into a note for each course. If anything is unclear, ask the university before you book a test. Leave enough time to get your result and send it.'],
        items: ['Course name and start date', 'IELTS test type and format accepted by the university', 'Overall score and the score you need in Listening, Reading, Writing and Speaking', 'Last day to send your score'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'ielts-for-study-abroad',
    topicLabel: 'Баллы IELTS',
    slug: 'kakoy-ball-ielts-nuzhen-dlya-ucheby-za-rubezhom',
    language: 'ru',
    datePublished: '2026-12-02',
    dateModified: '2026-12-11',
    heading: 'Какой балл IELTS нужен для учёбы за рубежом?',
    intro: 'В требованиях IELTS указывают общий балл и отдельный минимум по каждому из четырёх разделов: аудированию, чтению, письму и говорению. Для поступления на Computer Science в 2027 году UWE Bristol просит 6,0 в целом и 5,5 за каждый раздел; University of Manchester требует 6,5 и в целом, и за каждый раздел.',
    sections: [
      {
        heading: 'Минимальные баллы IELTS для двух программ по Computer Science',
        paragraphs: ['Опубликованные требования IELTS Academic для набора 2027 года.'],
        table: {
          columns: ['Университет и требования программы', 'Общий балл', 'Каждый раздел'],
          rows: ieltsExampleRows.map(({ institutionSlug, cells: [course, overall, section] }) => ({
            institutionSlug,
            cells: [course, overall.replace('.', ','), section.replace('.', ',')],
          })),
          layout: 'cards',
        },
        note: 'Пример: 7,0 за аудирование, 6,5 за чтение, 6,0 за письмо и 6,5 за говорение дают общий балл 6,5. Этого достаточно для UWE Bristol. University of Manchester требует 6,5 за письмо.',
      },
      {
        heading: 'Начните со страницы программы',
        paragraphs: ['Откройте страницу программы для своего года поступления. Проверьте, какой формат теста принимают, сколько баллов нужно за аудирование, чтение, письмо и говорение и к какой дате отправить результат.'],
        links: [
          { label: 'Тест IELTS Academic', href: 'https://ielts.org/take-a-test/test-types/ielts-academic-test', detail: 'Проверено 22 ноября 2026' },
          { label: 'Как университеты устанавливают баллы IELTS', href: 'https://ielts.org/organisations/academic-institutions', detail: 'Проверено 22 ноября 2026' },
        ],
      },
      {
        heading: 'Составьте чек-лист баллов и дат',
        paragraphs: ['Скопируйте этот список в заметку по каждой программе. Если что-то неясно, спросите университет до записи на тест. Оставьте время на получение и отправку результата.'],
        items: ['Название программы и дата начала', 'Тип и формат IELTS, которые принимает университет', 'Общий балл и нужный балл за аудирование, чтение, письмо и говорение', 'Последний день отправки результата'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'study-abroad-costs',
    topicLabel: 'Study costs',
    slug: 'study-abroad-costs',
    language: 'en',
    datePublished: '2026-11-22',
    dateModified: '2026-12-30',
    heading: 'How Much Does It Cost to Study Abroad?',
    intro: 'Compare tuition and living costs for a semester or a full academic year abroad. Use the calculator to adjust housing, travel and scholarships for your plans.',
    sections: [
      {
        heading: 'First-year costs in four countries',
        paragraphs: ['Start with the example closest to your plans. Check which tuition rate applies to your citizenship and residency. Each living estimate already includes housing.'],
        table: { columns: ['University', 'Tuition', 'Living costs', 'Estimated total'], rows: yearBudgetRows(examples, 'en'), layout: 'cards' },
      },
      {
        id: 'semester-cost',
        heading: 'How much should I budget for one semester?',
        paragraphs: ['Check the fee for your specific term. On exchange, confirm whether you pay your home or host university. Multiply monthly rent by the length of your contract, then add food, local transport, insurance and travel.',
          'For example, a five-month lease at €300 per month costs €1,500 even if classes last four months. This illustration covers rent only.'],
      },
      {
        heading: 'Collect costs for one full year',
        paragraphs: ['Start with tuition, the amount you pay for classes. Look up the price for international students on the university website. Then find the cost of living in that city. Write down the currency and check whether each price is for one month, one term or one year.'],
        links: [
          { label: 'EducationUSA guide to university costs in the U.S.', href: 'https://www.educationusa.state.gov/your-5-steps-us-study/finance-your-studies/undergraduate', detail: 'Checked 22 November 2026' },
        ],
      },
      {
        heading: 'Add costs beyond tuition',
        paragraphs: ['Ask the university what its price includes. For rent, check whether water, power and internet cost extra. If you still need a price, mark it “to check.” If you have a confirmed scholarship, check how much it covers and when you will get it.'],
        items: ['Classes, university fees and books', 'Rent, food, local travel and insurance', 'One-time costs such as flights, visa fees and document translation'],
      },
      {
        heading: 'Put both budgets on the same basis',
        paragraphs: ['Check how many months each estimate covers and budget separately for any months left out. Convert the totals using the same exchange-rate date. Add required expenses only if the estimate leaves them out.'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'study-abroad-costs',
    topicLabel: 'Стоимость учёбы',
    slug: 'skolko-stoit-uchitsya-za-rubezhom',
    language: 'ru',
    datePublished: '2026-12-02',
    dateModified: '2026-12-21',
    heading: 'Сколько стоит учёба за рубежом?',
    intro: 'Сравните стоимость обучения и жизни в разных странах за семестр или учебный год. Рассчитайте бюджет с учётом жилья, дороги и стипендии.',
    sections: [
      {
        heading: 'Первый год учёбы в четырёх странах',
        paragraphs: ['Выберите пример с похожими условиями. Проверьте, какой тариф действует для вашего гражданства и места жительства. Жильё уже включено в расходы на жизнь.'],
        table: { columns: ['Университет', 'Обучение', 'Расходы на жизнь', 'Примерный итог'], rows: yearBudgetRows(examples, 'ru'), layout: 'cards' },
      },
      {
        id: 'semester-cost',
        heading: 'Как рассчитать бюджет на один семестр?',
        paragraphs: ['Узнайте плату за выбранный семестр. При обмене проверьте, какому вузу вы платите. Умножьте месячную аренду на срок договора и добавьте питание, транспорт, страховку и дорогу.',
          'Например, при аренде €300 в месяц договор на пять месяцев обойдётся в €1 500, даже если занятия идут четыре месяца. Это условный пример только для жилья.'],
      },
      {
        heading: 'Соберите расходы за полный год',
        paragraphs: ['Начните с платы за обучение. Найдите цену для иностранных студентов на сайте университета. Затем узнайте стоимость жизни в этом городе. Запишите валюту и проверьте, указана ли цена за месяц, семестр или год.'],
        links: [
          { label: 'Руководство EducationUSA по стоимости обучения в США', href: 'https://www.educationusa.state.gov/your-5-steps-us-study/finance-your-studies/undergraduate', detail: 'Проверено 22 ноября 2026' },
        ],
      },
      {
        heading: 'Добавьте расходы сверх обучения',
        paragraphs: ['Уточните у университета, что входит в цену. По жилью проверьте, отдельно ли оплачиваются вода, электричество и интернет. Если цены по-прежнему нет, отметьте её как «уточнить». Если у вас есть подтверждённая стипендия, выясните, что она покрывает и когда её начислят.'],
        items: ['Обучение, сборы вуза и учебники', 'Жильё, питание, местный транспорт и страховка', 'Разовые расходы: перелёт, визовый сбор, перевод документов'],
      },
      {
        heading: 'Приведите бюджеты к одному периоду и валюте',
        paragraphs: ['Проверьте, сколько месяцев покрывает каждый расчёт, и отдельно заложите расходы на оставшиеся месяцы. Пересчитайте суммы по курсам на одну дату. Добавляйте обязательные платежи, только если их ещё нет в расчёте.'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'study-abroad-application-timeline',
    topicLabel: 'Application timeline',
    slug: 'study-abroad-application-timeline',
    language: 'en',
    datePublished: '2026-11-22',
    dateModified: '2026-12-11',
    heading: 'When Should I Apply to Study Abroad?',
    intro: 'Start with your programme’s deadline and work backwards to schedule tests, documents and translations. Check scholarship deadlines separately because they can come earlier.',
    sections: [
      {
        heading: 'Example calendar for a 15 January deadline',
        items: [
          'November to early December — check funding deadlines and book any required test with time to receive the result.',
          'Before the December holidays — request school records, references and translations if required.',
          'Early January — check that your documents arrived and submit ahead of the 15 January example deadline.',
        ],
      },
      {
        heading: 'Start from the course deadline',
        paragraphs: ['Find the course page for the year you want to start. Write down the last day to apply. If you need a scholarship or a test, check those dates too. For U.S. study, EducationUSA suggests starting your research 12 to 18 months before classes begin. Use your own university’s dates to make your plan.'],
        links: [
          { label: 'EducationUSA guide to researching U.S. universities', href: 'https://www.educationusa.state.gov/your-5-steps-us-study/research-your-options/undergraduate', detail: 'Checked 2 December 2026' },
        ],
      },
      {
        heading: 'Work backwards in small steps',
        paragraphs: ['Start with the tasks that take time. Give your school time to send your grades and leave time for the university to answer your questions. Keep a separate plan for each course.'],
        items: ['Compare courses and check the dates on each university website', 'Book any required test early enough for the result to arrive', 'Ask for school records, letters or translations if the course needs them', 'Send your application and check that the university got it', 'Add any later dates for funding, a visa or housing'],
      },
      {
        heading: 'Put the dates on your calendar',
        paragraphs: ['Keep a reminder to confirm that the university received your school records before the application deadline.'],
      },
    ],
  },
  {
    state: 'published',
    translationKey: 'study-abroad-application-timeline',
    topicLabel: 'Сроки подачи',
    slug: 'kogda-podavat-dokumenty-na-uchebu-za-rubezhom',
    language: 'ru',
    datePublished: '2026-12-02',
    dateModified: '2026-12-11',
    heading: 'Когда подавать документы на учёбу за рубежом?',
    intro: 'Узнайте дедлайн своей программы и отсчитайте от него время на тесты, документы и переводы. Отдельно проверьте даты подачи на стипендии, поскольку они могут быть раньше.',
    sections: [
      {
        heading: 'Пример календаря с дедлайном 15 января',
        items: [
          'Ноябрь — начало декабря. Проверьте сроки подачи на стипендии и запишитесь на тест с запасом на получение результата.',
          'До декабрьских праздников. Запросите школьные документы, рекомендации и переводы, если они нужны.',
          'Начало января. Убедитесь, что документы пришли, и отправьте заявку до 15 января.',
        ],
      },
      {
        heading: 'Начните с дедлайна программы',
        paragraphs: ['Найдите страницу программы для года, в котором хотите начать учёбу. Запишите последний день подачи. Если нужны стипендия или тест, проверьте и эти даты. Для учёбы в США EducationUSA советует начинать поиск за 12–18 месяцев до начала занятий. Стройте план по датам своего университета.'],
        links: [
          { label: 'Руководство EducationUSA по поиску университетов США', href: 'https://www.educationusa.state.gov/your-5-steps-us-study/research-your-options/undergraduate', detail: 'Проверено 22 ноября 2026' },
        ],
      },
      {
        heading: 'Двигайтесь назад небольшими шагами',
        paragraphs: ['Начните с задач, которые занимают много времени. Дайте школе время отправить оценки и оставьте запас на ответы университета. Ведите отдельный план по каждой программе.'],
        items: ['Сравните программы и проверьте даты на сайтах вузов', 'Запишитесь на тест заранее, чтобы результат успел прийти', 'Запросите школьные документы, рекомендации или переводы, если они нужны', 'Отправьте заявку и убедитесь, что университет её получил', 'Добавьте более поздние даты по финансированию, визе и жилью'],
      },
      {
        heading: 'Отметьте даты в календаре',
        paragraphs: ['Поставьте напоминание проверить, что университет получил школьные документы до дедлайна подачи.'],
      },
    ],
  },
];
