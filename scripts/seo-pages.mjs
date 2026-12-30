import { polishAdmissions, polishCourse, polishIntro, polishPlanning, polishProfile } from './poland-admissions.mjs';
import { SITE_URL } from '../src/lib/seo.js';
import { catalogPath, homeHero, LANGUAGE_NAMES } from '../src/lib/discoveryContent.js';
import { normalizeIntakeText } from '../src/lib/admissions/factPresentation.js';
import { namedPublicSources } from '../src/lib/admissions/sourcePresentation.js';
import { canonicalCountry } from '../src/lib/universityGeography.js';
import { countries, guides, yearBudgetRows } from './seo-editorial.mjs';
import { calculatorPresets } from '../src/lib/firstYearCosts.js';
import { destinationFee } from './destination-fees.mjs';

const home = { href: '/', label: 'UniMatch' };
const catalog = { href: '/Search', label: 'Explore and compare universities' };
const survey = { href: '/AdmissionsSurvey', label: 'Find my match' };
const surveyLabels = { en: survey.label, ru: 'Подобрать университеты', uz: 'Mos universitetlarni topish' };
const universityIndex = { href: '/universities', label: 'University profiles' };
const countryIndex = { href: '/countries', label: 'Study destinations' };
const studyIndex = { href: '/study', label: 'Study fields and degrees' };
const guideIndex = { href: '/guides', label: 'Application guides' };
const guideIndexLabels = { en: guideIndex.label, ru: 'Руководства по поступлению', uz: 'Qabul bo‘yicha qo‘llanmalar' };
const guideCatalogLabels = { en: catalog.label, ru: 'Сравнить университеты', uz: 'Universitetlarni solishtirish' };
const universityPath = institution => `/universities/${institution.slug}`;
const countryPath = key => `/countries/${key}`;
const COUNTRY_SLUGS = {
  uk: 'united-kingdom',
  'united kingdom': 'united-kingdom',
  usa: 'united-states',
  us: 'united-states',
  'united states': 'united-states',
  'south korea': 'south-korea',
  'republic of korea': 'south-korea',
};
const countrySlug = name => {
  const canonical = (canonicalCountry(name) || name || '').trim().toLowerCase();
  return COUNTRY_SLUGS[canonical] || canonical.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};
function countryStats(institutions, valueOf) {
  const byCountry = new Map();
  for (const institution of institutions) {
    const name = canonicalCountry(institution.country) || institution.country;
    if (!name) continue;
    const entry = byCountry.get(name) || { name, programmes: 0, withValue: 0, min: Infinity, max: -Infinity };
    for (const programme of institution.programmes) {
      if (programme.degree.toLowerCase() !== 'bachelor') continue;
      entry.programmes += 1;
      const value = valueOf(programme);
      if (!Number.isFinite(value)) continue;
      entry.withValue += 1;
      entry.min = Math.min(entry.min, value);
      entry.max = Math.max(entry.max, value);
    }
    byCountry.set(name, entry);
  }
  return [...byCountry.values()];
}

const USD = {
  en: new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' }),
  ru: new Intl.NumberFormat('ru', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' }),
};
const guideTableCopy = {
  en: {
    tuitionHeading: 'Yearly tuition published in this catalogue',
    tuitionIntro: ({ programmes, withValue }) => `The table compares published fees for ${withValue} of ${programmes} bachelor’s programmes in the UniMatch catalogue. Past figures are counted separately.`,
    tuitionColumns: ['Country', 'Programmes with a fee', 'Yearly tuition (USD)'],
    tuitionCount: ({ withValue, programmes }) => `${withValue} of ${programmes}`,
    tuitionNote: 'Amounts are converted from the published currency using reference exchange rates and rounded. Semester fees are doubled to estimate a full academic year; credit-hour prices and amounts without a stated period are excluded. A zero fee is a published tuition-free figure. Fee years and student categories differ by programme — confirm each value on the official source linked from the programme profile.',
    tuitionFootnote: 'Some published fees are preliminary or apply only to particular student categories. Confirm your intake and fee status with the university before budgeting.',
    historicalTuitionHeading: 'Yearly tuition from earlier academic years',
    historicalTuitionNote: 'These figures are for earlier academic years and can help with preliminary budgeting. Open the university profile for the fee year, student category and official source. We update fees after the university publishes the new figures and we check them.',
    ieltsHeading: 'IELTS scores published in this catalogue',
    ieltsIntro: ({ programmes, withValue }) => `The table compares published IELTS minimums for ${withValue} of ${programmes} bachelor’s programmes in the UniMatch catalogue. Past requirements are counted separately.`,
    ieltsColumns: ['Country', 'Programmes with a score', 'Overall minimum'],
    ieltsCount: ({ withValue, programmes }) => `${withValue} of ${programmes}`,
    ieltsNote: 'Scores apply to specific programmes and intakes, and some universities also set minimums for each section. Check the exact test type, section minimums and validity date on the course page.',
    ieltsFootnote: 'Check that the university accepts your chosen test format and that the score will still be valid on the date it specifies.',
    historicalIeltsHeading: 'IELTS scores from earlier intakes',
    historicalIeltsNote: 'These are past requirements. Open the university profile for the intake and source. We update the table after checking newly published requirements.',
  },
  ru: {
    tuitionHeading: 'Стоимость обучения за год по данным каталога',
    tuitionIntro: ({ programmes, withValue }) => `Сопоставимая опубликованная плата есть у ${withValue} из ${programmes} программ бакалавриата в каталоге UniMatch. Цены из прошлых учебных лет приведены в отдельной таблице.`,
    tuitionColumns: ['Страна', 'Программ с ценой', 'Плата за год (USD)'],
    tuitionCount: ({ withValue, programmes }) => `${withValue} из ${programmes}`,
    tuitionNote: 'Суммы пересчитаны из валюты публикации по справочным курсам и округлены. Плата за семестр удвоена для оценки учебного года; цена за кредит и суммы без указанного периода не учитываются. Нулевая плата означает официально бесплатное обучение. Учебные годы и категории студентов различаются — проверяйте сумму на официальном источнике в профиле программы.',
    tuitionFootnote: 'У некоторых сумм статус предварительный или указан тариф для определённой категории студентов. Перед расчётом бюджета уточните в вузе, какой тариф действует для вашего набора.',
    historicalTuitionHeading: 'Стоимость обучения за прошлые учебные годы',
    historicalTuitionNote: 'Эти суммы помогают прикинуть бюджет. Учебный год, категорию студентов и источник смотрите в профиле вуза. Данные нового набора появятся после официальной публикации и проверки.',
    ieltsHeading: 'Минимальные баллы IELTS по данным каталога',
    ieltsIntro: ({ programmes, withValue }) => `Опубликованный минимум IELTS есть у ${withValue} из ${programmes} программ бакалавриата в каталоге UniMatch. Требования прошлых наборов приведены отдельно, если они есть в каталоге.`,
    ieltsColumns: ['Страна', 'Программ с баллом', 'Минимальный общий балл'],
    ieltsCount: ({ withValue, programmes }) => `${withValue} из ${programmes}`,
    ieltsNote: 'Баллы относятся к конкретным программам и наборам, а некоторые вузы задают минимумы и по отдельным секциям. Проверяйте точный тип теста, минимумы по секциям и срок действия на официальной странице программы.',
    ieltsFootnote: 'Уточните, принимает ли вуз выбранный формат теста и на какую дату результат должен оставаться действительным.',
    historicalIeltsHeading: 'Баллы IELTS для прошлых наборов',
    historicalIeltsNote: 'Год набора и ссылку на источник смотрите в профиле вуза. Данные нового набора появятся после официальной публикации и проверки.',
  },
};

function guideSections(guide, institutions, countryHubs) {
  const key = guide.translationKey || guide.slug;
  const copy = guideTableCopy[guide.language];
  if (!copy) return guide.sections;
  const isTuition = key === 'study-abroad-costs';
  if (!isTuition && key !== 'ielts-for-study-abroad') return guide.sections;
  const makeSection = isTuition ? tuitionSection : ieltsSection;
  const generated = [false, true].map(historical => {
    const section = makeSection(copy, guide.language, institutions, countryHubs, historical);
    return section && isTuition && !historical ? { ...section, id: 'tuition-by-country' } : section;
  }).filter(Boolean);
  const ru = guide.language === 'ru';
  const action = isTuition
    ? (ru ? 'Сравнить годовую стоимость обучения' : 'Compare annual tuition')
    : (ru ? 'Изучить требования программ' : 'Explore programme requirements');
  const [examples, ...otherSections] = guide.sections;
  const table = examples.table;
  const profileSlugs = new Set(institutions.map(institution => institution.slug));
  return [{
    ...examples,
    action: { href: catalogPath(guide.language), label: action },
    ...(table && {
      table: {
        ...table,
        ...(isTuition && { emphasis: table.columns.length - 1 }),
        rows: table.rows.map(({ institutionSlug, ...row }) => profileSlugs.has(institutionSlug)
          ? { ...row, profile: { href: `/universities/${institutionSlug}`, label: ru ? 'Профиль вуза' : 'University profile' } }
          : row),
      },
    }),
  }, ...otherSections, ...generated];
}

const countryLabels = {
  ru: {
    Austria: 'Австрия', Belgium: 'Бельгия', Canada: 'Канада', 'Czech Republic': 'Чехия', Denmark: 'Дания',
    Finland: 'Финляндия', France: 'Франция', Germany: 'Германия', Hungary: 'Венгрия', Ireland: 'Ирландия',
    Italy: 'Италия', Latvia: 'Латвия', Lithuania: 'Литва', Netherlands: 'Нидерланды', Poland: 'Польша',
    Portugal: 'Португалия', 'South Korea': 'Южная Корея', Spain: 'Испания', Sweden: 'Швеция',
    Switzerland: 'Швейцария', 'United Kingdom': 'Великобритания', 'United States': 'США',
  },
};
function budgetSummary(rows, language) {
  const totals = Object.fromEntries(rows.map(row => [row.preset, row.cells[3]]));
  return language === 'ru'
    ? `Обучение и жизнь на первом курсе в наших примерах обходятся примерно в ${totals.bucharest} в Бухаресте, ${totals.bristol} в Бристоле и ${totals.dublin} в Дублине. В Бухаресте учтены девять месяцев с общежитием, без перелёта и лета.`
    : `First-year tuition and living costs in our examples are about ${totals.bucharest} in Bucharest, ${totals.bristol} in Bristol and ${totals.dublin} in Dublin. Bucharest covers nine months with a dorm place, excluding flights and summer.`;
}

function countryCell(row, countryHubs, language) {
  const href = countryHubs.get(row.name);
  const label = countryLabels[language]?.[row.name] || row.name;
  return href ? { label, href } : label;
}

function metricSection({ heading, intro, columns, count, note, footnote, valueOf, format, currency }, language, institutions, countryHubs) {
  const stats = countryStats(institutions, valueOf);
  const rows = stats.filter(row => row.withValue > 0)
    .map(row => ({ ...row, country: countryCell(row, countryHubs, language) }))
    .sort((a, b) => (a.country.label || a.country).localeCompare(b.country.label || b.country, language));
  if (!rows.length) return null;
  const programmes = stats.reduce((sum, row) => sum + row.programmes, 0);
  const withValue = rows.reduce((sum, row) => sum + row.withValue, 0);
  return {
    heading,
    ...(intro ? { paragraphs: [intro({ programmes, withValue })] } : {}),
    table: {
      compact: true,
      columns,
      rows: rows.map(row => ({
        ...(currency ? { quotes: { 2: { currency, amount: row.min, max: row.max } } } : {}),
        cells: [
          row.country,
          count(row),
          row.min === row.max ? format(row.min) : `${format(row.min)} – ${format(row.max)}`,
        ],
      })),
    },
    note,
    footnote,
  };
}

function tuitionSection(copy, language, institutions, countryHubs, historical) {
  return metricSection({
    heading: historical ? copy.historicalTuitionHeading : copy.tuitionHeading,
    intro: historical ? null : copy.tuitionIntro,
    columns: copy.tuitionColumns,
    count: copy.tuitionCount,
    note: copy.tuitionNote,
    footnote: historical ? copy.historicalTuitionNote : copy.tuitionFootnote,
    valueOf: programme => {
      const tuition = programme.tuition;
      if (!tuition || tuition.status === 'estimate' || historical !== (tuition.status === 'historical_reference')) return null;
      return tuition.usd;
    },
    format: USD[language].format,
    currency: 'USD',
  }, language, institutions, countryHubs);
}

function ieltsSection(copy, language, institutions, countryHubs, historical) {
  return metricSection({
    heading: historical ? copy.historicalIeltsHeading : copy.ieltsHeading,
    intro: historical ? null : copy.ieltsIntro,
    columns: copy.ieltsColumns,
    count: copy.ieltsCount,
    note: copy.ieltsNote,
    footnote: historical ? copy.historicalIeltsNote : copy.ieltsFootnote,
    valueOf: programme => historical ? programme.historicalIeltsMinimum : programme.ieltsMinimum,
    format: new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format,
  }, language, institutions, countryHubs);
}
const COUNTRY_ISO_CODES = {
  Poland: 'PL', 'United Kingdom': 'GB', 'United States': 'US', Germany: 'DE', Italy: 'IT',
  Finland: 'FI', Netherlands: 'NL', 'South Korea': 'KR', Spain: 'ES', Hungary: 'HU',
  Ireland: 'IE', France: 'FR', Austria: 'AT',
};
const countryCode = value => {
  const country = canonicalCountry(value);
  return COUNTRY_ISO_CODES[country] || country || null;
};
const location = institution => [...new Set([institution.city, institution.country].filter(Boolean))].join(', ');
const profileLabel = institution => `${institution.name} — ${location(institution)}`;
const institutionLink = institution => ({ href: universityPath(institution), label: institution.name, detail: location(institution) });
function destinationProfile(institution) {
  const [first, ...others] = institution.programmes;
  const programme = [first.name, first.degree, first.teachingLanguage].filter(Boolean).join(' · ');
  const detail = [institution.city, programme, others.length ? '+' + others.length + ' more' : null].filter(Boolean).join(' · ');
  return { ...institutionLink(institution), detail };
}
const matchesCountry = (name, country) => canonicalCountry(name)?.toLowerCase() === canonicalCountry(country)?.toLowerCase();
const ABSOLUTE = /^https:\/\//;

const STUDY_HUB_SPECS = [
  {
    slug: 'computer-science',
    heading: 'Study Computer Science bachelor’s degrees abroad',
    searchTitle: 'Study Computer Science Bachelors Abroad',
    shortLabel: 'Computer Science',
    intro: 'Compare verified bachelor’s programmes in computer science, computing and informatics across Europe, the UK, the US and Asia. Open any university profile to verify tuition, teaching language and entry criteria.',
    advice: 'Check whether each programme follows a theoretical mathematics track, an applied software track or includes an international foundation option, and confirm language and math prerequisites directly on the official source.',
    matchesProgramme: item => item.field === 'computer_science' || /computer science|informatik|computing|informatics/i.test(item.name || ''),
  },
  {
    slug: 'business-and-management',
    heading: 'Study Business and Management bachelor’s degrees abroad',
    searchTitle: 'Study Business & Management Abroad',
    shortLabel: 'Business & Management',
    intro: 'Browse international bachelor’s programmes in business administration, international management, finance and economics. Review verified tuition periods and IELTS or school grade requirements before applying.',
    advice: 'Check carefully whether tuition is listed per year or per semester, whether international non-EU rates differ from domestic fees, and which mathematics or English test scores each business school accepts.',
    matchesProgramme: item => item.field === 'business' || /business|management|economics|finance|commerce/i.test(item.name || ''),
  },
  {
    slug: 'software-engineering',
    heading: 'Study Software Engineering and IT degrees abroad',
    searchTitle: 'Study Software Engineering & IT Abroad',
    shortLabel: 'Software Engineering & IT',
    intro: 'Explore accredited bachelor’s degrees in software engineering, information technology (IT) and information systems. Compare verified entry rules, application deadlines and teaching languages across countries.',
    advice: 'Compare project-based applied universities and research universities separately, check whether an entrance assessment or portfolio is required, and confirm deadlines on the linked official admissions page.',
    matchesProgramme: item => item.field === 'software_engineering' || item.field === 'it' || /software engineering|information technology|\bit\b|\bict\b|business information/i.test(item.name || ''),
  },
  {
    slug: 'computer-engineering',
    heading: 'Study Computer Engineering bachelor’s degrees abroad',
    searchTitle: 'Study Computer Engineering Abroad',
    shortLabel: 'Computer Engineering',
    intro: 'Discover verified undergraduate computer engineering degrees combining hardware architecture, embedded systems and software fundamentals, alongside published tuition and admission notes.',
    advice: 'Verify mathematics, physics and English test prerequisites on each programme source, as engineering tracks often list subject-specific secondary diploma minimums.',
    matchesProgramme: item => item.field === 'computer_engineering' || /computer engineering/i.test(item.name || ''),
  },
  {
    slug: 'data-science-and-ai',
    heading: 'Study Artificial Intelligence and Data Science abroad',
    searchTitle: 'Study AI & Data Science Abroad',
    shortLabel: 'AI & Data Science',
    intro: 'Compare undergraduate programmes in artificial intelligence, data science and machine learning with sourced tuition details and verified admission links.',
    advice: 'Pay close attention to mathematics entry scores and programming prerequisites, as AI and data science tracks frequently require higher secondary math grades or specific entrance exams.',
    matchesProgramme: item => /artificial intelligence|data science|machine learning/i.test(item.name || ''),
  },
  {
    slug: 'english-taught-bachelors',
    heading: 'English-taught bachelor’s degrees abroad',
    searchTitle: 'English-Taught Bachelors Abroad',
    shortLabel: 'English-taught bachelor’s',
    intro: 'Compare bachelor’s programmes whose teaching language has been verified as English across the United Kingdom, Germany, Italy, Poland, the United States, Finland, the Netherlands, South Korea and more.',
    advice: 'Verify IELTS, TOEFL or Cambridge minimum overall and section scores for the target intake year, and check whether domestic administrative fees apply separately from tuition.',
    matchesProgramme: item => /english/i.test(item.teachingLanguage || ''),
  },
];

export function buildAppFallback(path, catalogLinks) {
  if (path === '/') {
    return {
      path, language: 'en', heading: homeHero.en.lines.join(' '), intro: homeHero.en.intro,
      sections: [
        { heading: 'Explore your options', links: [catalog, { href: '/AdmissionsSurvey', label: 'Find options for your academic profile' }, ...catalogLinks] },
        { heading: 'Confirm the details before applying', paragraphs: ['Start with the published programme sources. Use UniMatch to compare your options, then confirm the application conditions with the university for your chosen intake.'] },
      ],
    };
  }
  return {
    path, language: 'en', heading: 'Find universities for your academic profile',
    intro: 'Use your education, subject interests and available language results to explore possible bachelor’s programmes.',
    sections: [
      { heading: 'What the survey can tell you', paragraphs: ['Your results are a starting point for reviewing programmes. Check the source and applicant scope for each requirement, and confirm any gaps with the university before you apply.'] },
    ],
    actions: [catalog, ...catalogLinks],
  };
}

function breadcrumbs(page) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [...page.breadcrumbs, { href: page.path, label: page.heading }].map(({ href, label }, i) => ({
      '@type': 'ListItem', position: i + 1, name: label, item: SITE_URL + href,
    })),
  };
}

function trimMetaText(text, maxLen = 158) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (sentenceEnd >= Math.floor(maxLen * 0.8)) return slice.slice(0, sentenceEnd + 1).trim();
  const word = slice.replace(/\s+\S*$/, '');
  const base = word.length >= 80 ? word : slice;
  return `${base.replace(/[\s,;:—–-]+$/, '')}.`;
}

const BRAND_SUFFIX = ' | UniMatch';

function fitTitle(candidates, maxLen = 60) {
  const normalized = candidates.filter(Boolean).map(value => value.replace(/\s+/g, ' ').trim());
  for (const candidate of normalized) {
    if (candidate.length <= maxLen) return candidate;
  }
  const first = normalized[0] || 'UniMatch';
  const cut = first.slice(0, maxLen);
  const word = cut.replace(/\s+\S*$/, '');
  return (word.length >= Math.floor(maxLen * 0.6) ? word : cut).replace(/[\s—–,;:&+-]+$/, '');
}

function normalizeDate(value) {
  if (typeof value !== 'string') return null;
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : null;
}

function latestDate(values) {
  return values.map(normalizeDate).filter(Boolean).sort().at(-1) || null;
}

function page(path, heading, intro, crumbs, sections, { actions = [catalog], ...rest } = {}) {
  const lastmod = normalizeDate(rest.lastmod);
  delete rest.lastmod;
  const result = {
    path, heading, intro, language: 'en', title: `${heading} | UniMatch`, description: rest.description || trimMetaText(intro, 158),
    breadcrumbs: crumbs, sections, actions, ...rest, ...(lastmod ? { lastmod } : {}),
  };
  result.schema = [
    breadcrumbs(result),
    ...(lastmod ? [{
      '@type': 'WebPage',
      '@id': `${SITE_URL}${path}#webpage`,
      url: `${SITE_URL}${path}`,
      name: result.title,
      inLanguage: result.language,
      dateModified: lastmod,
    }] : []),
    ...(rest.schema || []),
  ];
  return result;
}

function displayIntake({ text, year }) {
  const normalized = normalizeIntakeText(text);
  return !year || normalized.includes(String(year)) ? normalized : `${normalized} ${year}`;
}

function hungaryPlanning(institutions, examples) {
  const matched = (examples || []).filter(row => ['debrecen', 'pecs'].includes(row.code)
    && institutions.some(item => item.slug === row.institution_id && item.programmes.some(p => p.id === row.programme_id)));
  if (matched.length !== 2) return [];
  const rows = yearBudgetRows(examples).filter(row => matched.some(item => item.code === row.preset));
  return [
    {
      id: 'year-cost', jump: 'First-year costs',
      heading: 'How much does a year in Hungary cost?',
      paragraphs: [
        'These examples combine tuition with 12 months of living costs. Both include housing. The two universities quote different currencies, and the programmes have different entry requirements.',
        'For a shorter stay, multiply the monthly amount by the months you will pay rent. Keep the full tuition for the semesters you attend. Add travel, deposits and application fees separately.',
      ],
      table: {
        layout: 'cards', columns: ['University', 'First-year tuition estimate', 'Living costs', 'Estimated subtotal'],
        rows: rows.map(({ preset, cells, note, quotes, institutionSlug }) => ({
          cells: [{ label: cells[0], href: '/universities/' + institutionSlug }, ...cells.slice(1)], note, quotes,
          profile: { href: '/guides/study-abroad-costs?example=' + preset + '#calculator', label: 'Adjust this budget' },
        })),
      },
      footnote: 'Checked 21 December 2026. Select a tuition or living-cost figure to see the university source. These examples are specific to the programmes shown.',
    },
    {
      id: 'deadlines', jump: 'Deadlines',
      heading: 'Application deadlines for September 2027',
      paragraphs: [
        'Debrecen, Computer Science Engineering BSc. The admissions office lists 15 May 2027. The degree page gives 15 June for self-funded applicants without naming a year. Plan for the earlier date and ask admissions to confirm the deadline for your route. The degree starts in September only.',
        'Pécs, Business Administration and Management BSc. The university lists 31 May 2027 for a 1 September start. The published EU rate is €1,150 per semester. The example above uses the non-EU rate of €2,750. Confirm your fee status before paying.',
      ],
      links: [
        { label: 'Debrecen application calendar', href: 'https://edu.unideb.hu/p/application-and-admission' },
        { label: 'Debrecen entrance exams and English requirements', href: 'https://edu.unideb.hu/p/computer-science-engineering-bsc' },
        { label: 'Pécs admission dates and fee categories', href: matched.find(row => row.code === 'pecs').sources[0] },
      ],
    },
  ];
}

const uweComputerScience2027 = 'https://courses.uwe.ac.uk/G400/2027/computer-science';
const uweCourse = item => item.id === 'gb-uwe-computer-science' && item.intake?.year === 2027
  && item.sources.some(source => source.url === uweComputerScience2027);

function uweCourseFacts(item) {
  return {
    ...item,
    tuition: {
      ...item.tuition,
      value: '£17,500 per year',
      quote: { amount: 17500, currency: 'GBP' },
      notice: '2027/28 international fee',
      status: 'current_verified',
      generalAudience: false,
    },
    languageRequirement: { value: 'IELTS Academic 6.0 overall, 5.5 in each section', status: 'current_verified' },
  };
}

function profile(institution, countryLink, needsDisambiguation, { studyLinks = [], peerLinks = [], guideLinks = [], costExamples = [], housingHref } = {}) {
  const hasUweCourse = institution.programmes.some(uweCourse);
  if (hasUweCourse) {
    institution = { ...institution, programmes: institution.programmes.map(item => uweCourse(item) ? uweCourseFacts(item) : item) };
  }
  const where = location(institution);
  const path = universityPath(institution);
  const programme = institution.programmes[0];
  const programmeCount = institution.programmes.length;
  const languages = [...new Set(institution.programmes.map(item => item.teachingLanguage).filter(Boolean))];
  const intakes = [...new Set(institution.programmes.map(item => item.intake ? displayIntake(item.intake) : null).filter(Boolean))];
  const tuitions = [...new Set(institution.programmes.map(item => item.tuition?.value).filter(Boolean))];
  const deadlines = [...new Set(institution.programmes.map(item => item.deadline?.status === 'current_verified' ? item.deadline.value : null).filter(Boolean))];
  const languageValues = [...new Set(institution.programmes.map(item => item.languageRequirement?.status === 'current_verified' ? item.languageRequirement.value : null).filter(Boolean))];
  const singleTuition = tuitions.length === 1
    ? institution.programmes.find(item => item.tuition?.value)?.tuition : null;
  const hasTuitionReferences = institution.programmes.some(item => item.tuition && item.tuition.status !== 'current_verified');
  const intro = polishIntro(institution) ?? (programmeCount === 1 && singleTuition?.firstSemesterOnly
    ? `The listed fee for ${programme.name} covers the first semester only. Check the cost of the second semester before planning your first year.`
    : [
    programmeCount === 1
      ? `${programme.name} at ${institution.name} (${where}).`
      : `Compare ${programmeCount} programmes at ${institution.name} (${where}) by fee, language and intake.`,
    languages.length ? `Teaching language${languages.length > 1 ? 's' : ''}: ${languages.join(', ')}.` : null,
    intakes.length ? `Published intake: ${intakes.join(', ')}.` : null,
    singleTuition
      ? `${singleTuition.status === 'current_verified' ? 'Published tuition' : 'Tuition reference'}: ${singleTuition.value}${singleTuition.notice ? ` (${singleTuition.notice})` : ''}.`
      : tuitions.length > 1 ? 'Compare fees by programme below.' : null,
  ].filter(Boolean).join(' '));
  const factColumns = [
    ...(institution.programmes.some(item => item.intake?.text)
      ? [{ header: 'Intake', cell: item => item.intake ? displayIntake(item.intake) : null }] : []),
    ...(institution.programmes.some(item => item.teachingLanguage)
      ? [{ header: 'Teaching language', cell: item => item.teachingLanguage }] : []),
    ...(institution.programmes.some(item => item.tuition?.value)
      ? [{ header: 'Tuition', cell: item => item.tuition?.firstSemesterOnly
        ? item.tuition.value.replace('/ semester', 'for semester 1') : item.tuition?.value }] : []),
    ...(institution.programmes.some(item => item.deadline?.value)
      ? [{ header: 'Application deadline', cell: item => item.deadline?.value }] : []),
    ...(institution.programmes.some(item => item.languageRequirement?.value)
      ? [{ header: 'Language requirement', cell: item => item.languageRequirement?.value }] : []),
    ...(hasUweCourse || institution.programmes.some(item => item.academicRequirement?.value)
      ? [{ header: 'Academic requirement', cell: item => item.academicRequirement?.value }] : []),
  ];
  const programmeTable = {
    layout: 'cards',
    ...(factColumns.some(column => column.header === 'Tuition')
      ? { emphasis: 2 + factColumns.findIndex(column => column.header === 'Tuition') } : {}),
    columns: ['Programme', 'Degree', ...factColumns.map(column => column.header)],
    rows: institution.programmes.map(item => {
      const tuitionIndex = factColumns.findIndex(column => column.header === 'Tuition');
      const quotes = item.tuition?.quote && tuitionIndex >= 0 ? { [2 + tuitionIndex]: item.tuition.quote } : undefined;
      if (uweCourse(item)) {
        const facts = {
          Tuition: { label: `${item.tuition.value} · ${item.tuition.notice}`, href: uweComputerScience2027 + '#fees' },
          'Language requirement': { label: item.languageRequirement.value, href: uweComputerScience2027 + '#entry' },
          'Academic requirement': { label: 'Typical UK offer: 112 UCAS points. Check requirements for your qualification.', href: uweComputerScience2027 + '#entry' },
        };
        return {
          quotes,
          cells: [
            item.name,
            item.degree,
            ...factColumns.map(column => facts[column.header] || column.cell(item) || 'Not published'),
          ],
          note: 'The IELTS minimum applies to international and EU applicants. UWE Bristol also accepts approved equivalents.',
        };
      }
      const noteFacts = [
        ['Tuition', item.tuition?.notice],
        ['Deadline', item.deadline?.notice],
        ['Language requirement', item.languageRequirement?.notice],
        ['Academic requirement', item.academicRequirement?.notice],
      ].filter(([, notice]) => Boolean(notice));
      const notes = [...new Set(noteFacts.map(([, notice]) => notice))]
        .map(notice => `${noteFacts.filter(([, text]) => text === notice).map(([label]) => label).join(' and ')}: ${notice}`);
      return {
        quotes,
        cells: [
          item.name,
          item.degree || 'Not published',
          ...factColumns.map(column => column.cell(item) || 'Not published'),
        ],
        ...(notes.length ? { note: notes.join(' ') } : {}),
      };
    }),
  };
  const rowNotes = programmeTable.rows.map(row => row.note || '');
  const sharedNote = rowNotes.length > 1 && rowNotes[0] && rowNotes.every(note => note === rowNotes[0])
    ? rowNotes[0] : null;
  if (sharedNote) for (const row of programmeTable.rows) delete row.note;
  const sourcesByUrl = new Map();
  for (const item of institution.programmes) {
    for (const source of item.sources) {
      const entry = sourcesByUrl.get(source.url) || { ...source, associations: new Set() };
      const facts = [...new Set((item.evidenceSources || [])
        .filter(evidence => evidence.url === source.url).map(evidence => evidence.fact))];
      entry.associations.add(`${item.name}${facts.length ? ` (${facts.join(', ')})` : ''}`);
      sourcesByUrl.set(source.url, entry);
    }
  }
  const rawSources = [...sourcesByUrl.values()].map(source => ({
    ...source,
    associations: [...source.associations],
  }));
  const cleanSources = namedPublicSources(rawSources, 'en');
  const lastmod = latestDate([
    ...cleanSources.map(source => source.checkedAt),
    ...(institution.sources ? Object.values(institution.sources).map(source => source.checkedAt) : []),
    institution.updatedAt,
    institution.updated_at,
  ]);
  const name = institution.name;
  const hubAndPeerLinks = [...new Map([
    ...(countryLink ? [[countryLink.href, countryLink]] : []),
    ...studyLinks.map(link => [link.href, link]),
    ...peerLinks.map(link => [link.href, link]),
    ...guideLinks.map(link => [link.href, link]),
  ]).values()];

  const sections = [
    { heading: 'Programmes in the UniMatch catalog', table: programmeTable,
      ...(hasTuitionReferences ? { paragraphs: ['Check the year and billing period on each fee. Earlier prices are for planning only.'] } : {}),
      ...(sharedNote ? { note: sharedNote } : {}) },
    ...costExamples.map(row => {
      const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: row.currency, maximumFractionDigits: 0 }).format(n);
      const { min, max } = row.living;
      const range = base => money(base + min) + (min === max ? '' : '–' + money(base + max));
      return {
        heading: 'First-year tuition and living costs at ' + institution.name,
        paragraphs: [
          'Estimated budget: ' + range(row.tuition) + '. This includes ' + money(row.tuition) + ' in tuition and ' + range(0) + ' for living expenses.',
          row.scope,
        ],
        links: [
          { label: 'Check tuition and fees', href: row.sources[0] },
          { label: 'Check living costs', href: row.sources[1] },
          { label: 'Adjust this first-year budget', href: '/guides/study-abroad-costs?example=' + row.code + '#calculator' },
        ],
      };
    }),
    { heading: 'Official sources', links: cleanSources.map(source => ({
      href: source.url,
      label: source.title,
      detail: `${source.associations.join(' · ')} · Checked ${source.checkedAt}`,
    })) },
    ...(hubAndPeerLinks.length ? [{ heading: 'Related destinations, study fields and universities', links: hubAndPeerLinks }] : []),
  ];

  const universitySchemaId = `${SITE_URL}${path}#university`;
  const courseSchemas = institution.programmes.slice(0, 3).map((item, idx) => {
    const courseDesc = [
      `${[item.name, item.degree].filter(Boolean).join(' ')} at ${name} (${where})`,
      item.teachingLanguage ? `taught in ${item.teachingLanguage}` : null,
      item.intake ? `intake ${displayIntake(item.intake)}` : null,
    ].filter(Boolean).join(', ') + '.';
    const hasVerifiedOffer = item.tuition?.status === 'current_verified'
      && item.tuition.generalAudience
      && item.tuition.quote
      && Number.isFinite(item.tuition.quote.amount)
      && Boolean(item.tuition.quote.currency);
    return {
      '@type': 'Course',
      '@id': `${SITE_URL}${path}#course-${idx + 1}`,
      name: item.name,
      description: courseDesc,
      provider: { '@id': universitySchemaId },
      ...(item.teachingLanguage ? { inLanguage: item.teachingLanguage } : {}),
      ...(item.degree ? { educationalCredentialAwarded: item.degree } : {}),
      ...(hasVerifiedOffer ? {
        offers: [{
          '@type': 'Offer',
          category: 'Tuition',
          price: item.tuition.quote.amount,
          priceCurrency: item.tuition.quote.currency,
        }],
      } : {}),
    };
  });
  const faqEntries = [
    {
      question: `Which programmes at ${name} can I compare here?`,
      answer: institution.programmes.map(item => [item.name, item.degree, item.teachingLanguage, item.intake && displayIntake(item.intake)].filter(Boolean).join(' · ')).join('. ') + '.',
    },
    costExamples.length ? {
      question: `What does the living budget at ${name} cover?`,
      answer: costExamples.map(row => row.scope).join(' '),
    } : tuitions.length ? {
      question: `How much does it cost to study at ${name}?`,
      answer: hasTuitionReferences
        ? 'Check the fee year, student category and billing period on each programme card. Verify the price for your intake with the university.'
        : tuitions.length === 1
        ? `The catalog lists tuition of ${tuitions[0]}. Confirm the fee year, study period and student category on the official source.`
        : 'Compare tuition on the programme cards. Confirm the study period and student category with the university.',
    } : {
      question: `How much does it cost to study at ${name}?`,
      answer: `The catalog does not carry a published tuition value for this institution; verify fees on the official university source.`,
    },
    ...(deadlines.length ? [{
      question: `When can I apply to ${name}?`,
      answer: `Published application deadline${deadlines.length > 1 ? 's' : ''}: ${deadlines.slice(0, 4).join('; ')}. Confirm the current round on the official source before paying any fee.`,
    }] : []),
    ...(languageValues.length ? [{
      question: `What language requirement does ${name} list?`,
      answer: hasUweCourse && programmeCount === 1
        ? `${languageValues[0]} for international and EU applicants, or an approved equivalent.`
        : `Published language requirement${languageValues.length > 1 ? 's' : ''}: ${languageValues.slice(0, 4).join('; ')}.`,
    }] : []),
    ...(cleanSources.length ? [{
      question: `Where should applicants verify official admission conditions for ${name}?`,
      answer: `Verify all current intake fees, documents and deadlines directly via ${cleanSources[0].title} (checked ${cleanSources[0].checkedAt})${institution.website ? ` or ${institution.website}` : ''}.`,
    }] : []),
  ];

  sections.splice(1, 0, ...polishProfile(institution, housingHref), {
    heading: 'Common questions',
    paragraphs: faqEntries.map(({ question, answer }) => `${question} ${answer}`),
  });

  const tuitionShort = programme.tuition?.status === 'current_verified' && programme.tuition.generalAudience
    ? programme.tuition.value : null;
  const metaParts = [
    `${programme.name} at ${institution.name} (${where})`,
    programmeCount > 1 ? `${programmeCount} programmes` : null,
    languages.length ? `taught in ${languages.join(', ')}` : null,
    intakes.length ? `intake ${intakes.join(', ')}` : null,
    tuitionShort ? `tuition ${tuitionShort}` : null,
    deadlines.length ? `deadline ${deadlines[0]}` : null,
  ].filter(Boolean).join(', ');
  const disambigSuffix = needsDisambiguation ? ` (${institution.slug})` : '';
  const profileDesc = `${trimMetaText(`${metaParts}. Check tuition, entry requirements, intake and deadlines with links to official university sources.`, 158 - disambigSuffix.length)}${disambigSuffix}`;
  const costDesc = `${institution.name} ${programme.name} tuition and living costs in ${where}. See the first-year budget, entry requirements, intake and official sources.`;
  const shortName = name.split(/\s+—\s+/)[0].trim();
  const titleCandidates = needsDisambiguation
    ? [
      `${name} (${institution.slug})${BRAND_SUFFIX}`,
      `${name} (${institution.slug})`,
      `${shortName} (${institution.slug})${BRAND_SUFFIX}`,
      `${shortName} (${institution.slug})`,
    ]
    : [
      programme.name ? `${name} — ${programme.name}${BRAND_SUFFIX}` : null,
      programme.name && shortName !== name ? `${shortName} — ${programme.name}${BRAND_SUFFIX}` : null,
      `${name}${BRAND_SUFFIX}`,
      shortName !== name ? `${shortName}${BRAND_SUFFIX}` : null,
      name,
      shortName !== name ? shortName : null,
    ];

  return page(path, name, intro, [home, universityIndex, ...(countryLink ? [countryLink] : [])], sections, {
    title: fitTitle(titleCandidates),
    description: costExamples.length
      ? trimMetaText(costDesc, 158)
      : profileDesc,
    universityId: institution.id,
    ...(costExamples.length ? { costExamples } : {}),
    ...(lastmod ? { lastmod } : {}),
    actions: [
      ...(institution.website ? [{ href: institution.website, label: 'University website' }] : []),
      ...(countryLink ? [countryLink] : []),
      catalog,
      survey,
    ],
    schema: [
      {
        '@type': 'CollegeOrUniversity',
        '@id': universitySchemaId,
        name,
        url: institution.website || SITE_URL + path,
        ...(institution.website ? { sameAs: [institution.website] } : {}),
        address: {
          '@type': 'PostalAddress',
          ...(countryCode(institution.country) ? { addressCountry: countryCode(institution.country) } : {}),
          ...(typeof institution.city === 'string' && institution.city.trim() ? { addressLocality: institution.city.trim() } : {}),
        },
      },
      ...courseSchemas,
      {
        '@type': 'FAQPage',
        mainEntity: faqEntries.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  });
}

export function buildDiscoveryPages(institutions, editorial = guides, yearExamples = null) {
  const profiles = [];
  const destinations = [];
  const study = [];
  const articles = [];

  const countryHubs = new Map(Object.entries(countries)
    .filter(([, country]) => institutions.filter(item => matchesCountry(item.country, country.name)).length >= 3)
    .map(([key, country]) => [canonicalCountry(country.name) || country.name, countryPath(key)]));

  const published = editorial.filter(entry => entry.state === 'published');
  const topics = new Map();
  for (const guide of published) {
    const { language, slug, heading, intro } = guide;
    const sections = guide.sections;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !['en', 'ru', 'uz'].includes(language)
      || !heading?.trim() || !intro?.trim() || !sections?.some(section => section.paragraphs?.some(text => text.trim()))
      || !sections.some(section => section.links?.some(link => ABSOLUTE.test(link.href) && link.detail))) {
      throw new Error(`Invalid published guide: ${slug}`);
    }
    const path = `${language === 'en' ? '' : `/${language}`}/guides/${slug}`;
    const topicKey = guide.translationKey || path;
    const topic = topics.get(topicKey) || { heading: guide.topicLabel || heading, links: [] };
    if (language === 'en') topic.heading = guide.topicLabel || heading;
    topic.links.push({ href: path, label: LANGUAGE_NAMES[language], language });
    topics.set(topicKey, topic);
    const alternateEntries = published.filter(entry => entry.translationKey && entry.translationKey === guide.translationKey);
    if (new Set(alternateEntries.map(entry => entry.language)).size !== alternateEntries.length) {
      throw new Error(`Duplicate language in guide translations: ${guide.translationKey}`);
    }
    const alternates = alternateEntries.length > 1
      ? Object.fromEntries(alternateEntries.map(entry => [entry.language, `${entry.language === 'en' ? '' : `/${entry.language}`}/guides/${entry.slug}`])) : null;
    if (alternates?.en) alternates['x-default'] = alternates.en;
    const costs = yearExamples && guide.translationKey === 'study-abroad-costs';
    const article = costs ? { ...guide, sections: guide.sections.map((s, i) =>
      i ? s : { ...s, table: { ...s.table, rows: yearBudgetRows(yearExamples, language) } }) } : guide;
    const summary = guide.translationKey === 'study-abroad-costs' ? budgetSummary(article.sections[0].table.rows, language) : intro;
    const guideLastmod = normalizeDate(guide.dateModified) || normalizeDate(guide.checkedAt);
    const guideTitle = fitTitle([
      guide.searchTitle ? `${guide.searchTitle}${BRAND_SUFFIX}` : null,
      `${heading}${BRAND_SUFFIX}`,
      heading,
    ]);
    articles.push(page(path, heading, summary, [home, { ...guideIndex, label: guideIndexLabels[language] }], guideSections(article, institutions, countryHubs), {
      title: guideTitle,
      description: trimMetaText(intro, 158),
      ...(costs ? { calculatorPresets: calculatorPresets(yearExamples) } : {}),
      ...(guideLastmod ? { lastmod: guideLastmod } : {}),
      language, actions: [{ ...survey, label: surveyLabels[language] }, { href: catalogPath(language), label: guideCatalogLabels[language] }],
      ...(alternates ? { alternates } : {}),
      schema: [{
        '@type': 'Article', headline: heading, description: intro, inLanguage: language,
        ...(guide.datePublished ? { datePublished: guide.datePublished } : {}),
        ...(guideLastmod ? { dateModified: guideLastmod } : {}),
        author: { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: SITE_URL + path,
      }],
    }));
  }

  // Build verified study field & language hubs (>= 3 institutions) plus Poland CS specialty page.
  const studyHubsByInstitution = new Map();
  for (const spec of STUDY_HUB_SPECS) {
    const matchingLinks = [];
    const matchingIds = new Set();
    const matchingDates = [];
    for (const item of institutions) {
      const matchedProg = item.programmes.find(spec.matchesProgramme);
      if (!matchedProg) continue;
      matchingIds.add(item.id);
      matchingDates.push(...(matchedProg.sources || []).map(source => source.checkedAt));
      matchingLinks.push({ ...institutionLink(item), detail: `${location(item)} · ${matchedProg.name}` });
    }
    if (matchingLinks.length < 3) continue;
    const hubLastmod = latestDate(matchingDates);
    const hubPath = `/study/${spec.slug}`;
    const hubLink = { href: hubPath, label: spec.heading, detail: `${matchingLinks.length} universities` };
    for (const id of matchingIds) {
      const list = studyHubsByInstitution.get(id) || [];
      list.push({ href: hubPath, label: spec.shortLabel });
      studyHubsByInstitution.set(id, list);
    }
    const costsGuide = articles.find(article => article.path === '/guides/study-abroad-costs');
    const enGuides = [costsGuide, ...articles.filter(article => article.language === 'en' && article !== costsGuide)]
      .filter(Boolean).slice(0, 2).map(a => ({ href: a.path, label: a.heading }));
    study.push(page(hubPath, spec.heading, spec.intro, [home, studyIndex], [
      { heading: `Universities offering ${spec.shortLabel}`, links: matchingLinks },
      { heading: 'What to check before applying', paragraphs: [spec.advice], ...(enGuides.length ? { links: enGuides } : {}) },
    ], {
      title: `${spec.searchTitle}${BRAND_SUFFIX}`,
      description: trimMetaText(`${spec.intro} Compare ${matchingLinks.length} university profiles with published tuition periods and entry requirements.`, 158),
      ...(hubLastmod ? { lastmod: hubLastmod } : {}),
    }));
  }

  const emittedDestinationsMeta = [];
  for (const [key, country] of Object.entries(countries)) {
    const rows = institutions.filter(item => matchesCountry(item.country, country.name));
    if (!countryHubs.has(canonicalCountry(country.name) || country.name)) continue;
    const article = ['united-kingdom', 'united-states', 'netherlands'].includes(key) ? 'the ' : '';
    const countryLink = { href: countryPath(key), label: `Study in ${article}${country.name}` };
    const subjectLinks = [];
    if (key === 'poland') {
      const selectedProgrammes = rows.map(polishCourse).filter(Boolean);
      if (selectedProgrammes.length >= 2) {
        const path = '/study/computer-science-in-poland';
        const filters = { country: 'Poland', field: 'computer_science', degree: 'Bachelor' };
        const catalogHref = catalog.href + '?' + new URLSearchParams({ filters: JSON.stringify(filters) });
        const comparisonLink = { href: path, label: 'Compare computer science degrees in Poland taught in English' };
        const csLastmod = latestDate(selectedProgrammes.flatMap(({ institution, programme }) => [
          ...programme.sources.map(source => source.checkedAt),
          ...(institution.sources ? Object.values(institution.sources).map(source => source.checkedAt) : []),
        ]));
        const costsGuide = articles.find(article => article.path === '/guides/study-abroad-costs');
        for (const { institution } of selectedProgrammes) {
          const hubs = studyHubsByInstitution.get(institution.id) || [];
          studyHubsByInstitution.set(institution.id, [comparisonLink, ...hubs]);
        }
        const programmeSources = selectedProgrammes.flatMap(({ institution, programme }) =>
          namedPublicSources(programme.sources, 'en').map(source => ({
            href: source.url,
            label: source.title,
            detail: `${institution.name} · ${programme.name} · Checked ${source.checkedAt}`,
          })));
        // Each degree links directly to its reviewed English programme listing.
        const broadComputerScience = study.find(hub => hub.path === '/study/computer-science');
        study.push(page(path, 'Study computer science in English in Poland',
          'Compare English-taught bachelor’s degrees by semester fee, IELTS score and entrance exam. Use the 2026/27 fees as a starting point for October 2027 planning.',
          [home, countryIndex, countryLink], [
            ...polishAdmissions(selectedProgrammes),
            { heading: 'How do I choose a degree?', paragraphs: [
              'Start with the exact degree title and faculty. A general Computer Science degree and a specialised track may have different fees at the same university.',
              'If your budget covers a full year, ask for the fee for each semester and any mandatory charges. Check whether your English certificate also satisfies the entrance exam rules.',
            ] },
            ...(programmeSources.length ? [{ heading: 'Official programme sources', links: programmeSources }] : []),
            { heading: 'Plan your application', links: [
              ...(costsGuide ? [{ href: costsGuide.path, label: 'Compare study and living costs by country' }] : []),
              country.source,
              { href: countryLink.href, label: 'Check application dates and living costs in Poland' },
            ] },
            ...(broadComputerScience ? [{ heading: 'Explore computer science programmes abroad', links: [{ href: broadComputerScience.path, label: broadComputerScience.heading }] }] : []),
          ], { catalogHref, catalogHrefRel: 'nofollow', ...(csLastmod ? { lastmod: csLastmod } : {}), actions: [{ ...catalog, href: catalogHref, rel: 'nofollow' }] }));
        subjectLinks.push(comparisonLink);
      }
    }
    const matchingHubsForCountry = study.filter(hub =>
      hub.path !== '/study/computer-science-in-poland'
      && rows.some(inst => (studyHubsByInstitution.get(inst.id) || []).some(h => h.href === hub.path)));
    for (const hub of matchingHubsForCountry) subjectLinks.push({ href: hub.path, label: hub.heading });
    const region = key === 'south-korea' ? 'Asia' : key === 'united-states' ? 'North America' : 'Europe';
    const destination = { key, name: country.name, region, count: rows.length, fee: destinationFee(rows) };
    emittedDestinationsMeta.push({ key, country, rows, countryLink, subjectLinks, destination });
  }

  for (const meta of emittedDestinationsMeta) {
    const siblingDestinations = emittedDestinationsMeta
      .filter(other => other.countryLink.href !== meta.countryLink.href)
      .slice(0, 5)
      .map(other => ({ href: other.countryLink.href, label: other.countryLink.label, detail: `${other.rows.length} universities` }));
    const costsGuide = articles.find(article => article.path === '/guides/study-abroad-costs');
    const planningLinks = [
      ...(costsGuide ? [{ href: costsGuide.path, label: 'Compare study and living costs by country' }] : []),
      meta.country.source,
      ...(meta.country.extraSources || []),
    ];
    const hungary = meta.key === 'hungary' ? hungaryPlanning(meta.rows, yearExamples) : [];
    const destinationLastmod = latestDate(meta.rows.flatMap(item =>
      item.programmes.flatMap(programme => (programme.sources || []).map(source => source.checkedAt))));
    destinations.push(page(meta.countryLink.href, meta.countryLink.label, meta.country.intro, [home, countryIndex], [
      ...hungary,
      ...(meta.key === 'poland' ? polishPlanning(meta.rows) : []),
      ...(meta.key === 'poland' && meta.subjectLinks.length ? [{ heading: 'Explore by subject', links: meta.subjectLinks }] : []),
      { id: 'universities', heading: 'University profiles', links: meta.rows.map(destinationProfile) },
      { heading: 'Planning your application', paragraphs: [meta.country.advice], links: planningLinks },
      ...(meta.key !== 'poland' && meta.subjectLinks.length ? [{ heading: 'Explore by subject', links: meta.subjectLinks }] : []),
      ...(siblingDestinations.length ? [{ id: 'other-destinations', heading: 'Other study destinations', links: siblingDestinations }] : []),
    ], {
      destination: meta.destination,
      ...(destinationLastmod ? { lastmod: destinationLastmod } : {}),
      ...(hungary.length ? {
        title: 'Study in Hungary: Tuition & 2027 Deadlines | UniMatch',
        description: 'Compare first-year budgets in Debrecen and Pécs, check non-EU tuition per semester and see September 2027 application deadlines for two bachelor’s degrees.',
      } : {}),
    }));
  }

  const nameCounts = new Map();
  for (const item of institutions) {
    const label = profileLabel(item).toLowerCase();
    nameCounts.set(label, (nameCounts.get(label) || 0) + 1);
  }
  const byCountryKey = new Map();
  for (const item of institutions) {
    const cSlug = countrySlug(item.country);
    const list = byCountryKey.get(cSlug) || [];
    list.push(item);
    byCountryKey.set(cSlug, list);
  }
  const enArticles = articles.filter(a => a.language === 'en');
  const costsArticle = enArticles.find(a => a.path === '/guides/study-abroad-costs');
  const enArticleLinks = [...(costsArticle ? [costsArticle] : []), ...enArticles.filter(a => a !== costsArticle).slice(0, 1)]
    .map(a => ({ href: a.path, label: a.heading }));
  const csPolandPath = '/study/computer-science-in-poland';
  const csPolandExists = study.some(hub => hub.path === csPolandPath);
  for (const item of institutions) {
    const cSlug = countrySlug(item.country);
    const destination = destinations.find(dest => dest.path === countryPath(cSlug));
    const peers = (byCountryKey.get(cSlug) || [])
      .filter(peer => peer.id !== item.id && peer.slug !== item.slug)
      .slice(0, 4)
      .map(institutionLink);
    const costExamples = (yearExamples || []).filter(row => row.institution_id === item.slug &&
      row.programme_id && item.programmes.some(p => p.id === row.programme_id));
    profiles.push(profile(
      item,
      destination && { href: destination.path, label: destination.heading },
      nameCounts.get(profileLabel(item).toLowerCase()) > 1,
      {
        costExamples,
        studyLinks: [
          ...(studyHubsByInstitution.get(item.id) || []),
          ...(csPolandExists && item.country === 'Poland'
            ? [{ href: csPolandPath, label: 'Computer science degrees in Poland taught in English' }] : []),
        ],
        peerLinks: peers,
        guideLinks: enArticleLinks,
        housingHref: destination?.sections.some(section => section.id === 'student-housing')
          ? destination.path + '#student-housing' : undefined,
      },
    ));
  }

  const featuredTopics = ['study-abroad-costs', 'ielts-for-study-abroad', 'study-abroad-application-timeline'];
  const orderedTopics = [...new Set([...featuredTopics, ...topics.keys()])].map(key => topics.get(key)).filter(Boolean);
  const latestPageDate = entries => latestDate(entries.map(entry => entry.lastmod));
  const indexes = [
    ...(profiles.length ? [page(universityIndex.href, universityIndex.label,
      'Browse university profiles with official programme sources. Open a profile to find degree options and links you can use to confirm current admission details.',
      [home], [{ heading: 'Universities', links: institutions.map(institutionLink) }],
      { lastmod: latestPageDate(profiles) })] : []),
    ...(destinations.length ? [page(countryIndex.href, countryIndex.label,
      'Explore destinations with sourced university profiles and practical steps for checking your application requirements, fees and deadlines.',
      [home], [{ heading: 'Countries', links: destinations.map(dest => ({ href: dest.path, label: dest.heading })) }],
      { destinations: destinations.map(dest => dest.destination), lastmod: latestPageDate(destinations) })] : []),
    ...(study.length ? [page(studyIndex.href, studyIndex.label,
      'Explore verified bachelor’s programmes grouped by study subject and English-taught availability across top destinations.',
      [home], [{ heading: 'Study fields & tracks', links: study.map(hub => ({ href: hub.path, label: hub.heading })) }],
      { lastmod: latestPageDate(study) })] : []),
    ...(articles.length ? [page(guideIndex.href, guideIndex.label,
      'Plan your study budget, check entry requirements and organise your application. Choose a topic and a language for step-by-step guidance.',
      [home], [{ heading: 'Browse by topic', topics: orderedTopics }],
      { lastmod: latestPageDate(articles) })] : []),
  ];
  const pages = [...indexes, ...profiles, ...destinations, ...study, ...articles];
  const emittedPaths = new Set(pages.map(entry => entry.path));
  const costsGuidePath = '/guides/study-abroad-costs';
  if (emittedPaths.has(costsGuidePath)) {
    for (const article of articles) {
      if (article.path === costsGuidePath) continue;
      const label = article.language === 'ru' ? 'Сколько стоит учёба за рубежом?'
        : article.language === 'uz' ? 'Xorijda o‘qish xarajatlari'
          : 'How much does it cost to study abroad?';
      if (!article.actions.some(link => link.href === costsGuidePath)) {
        article.actions.push({ href: costsGuidePath, label });
      }
    }
  }
  const polandGuidePath = '/countries/poland';
  if (emittedPaths.has('/study/computer-science-in-poland')) {
    const costsPage = articles.find(article => article.path === costsGuidePath);
    if (costsPage) {
      const links = [
        ...(emittedPaths.has(polandGuidePath) ? [{ href: polandGuidePath, label: 'Study in Poland' }] : []),
        { href: '/study/computer-science-in-poland', label: 'Compare computer science degrees in Poland taught in English' },
      ];
      if (!costsPage.sections.some(section => section.links?.some(link => link.href === '/study/computer-science-in-poland'))) {
        costsPage.sections.push({ heading: 'Explore degrees and costs by destination', links });
      }
    }
  }
  if (emittedPaths.has(polandGuidePath)) {
    const poland = destinations.find(dest => dest.path === polandGuidePath);
    if (poland.sections.some(section => section.id === 'wroclaw-budget')) {
      for (const article of articles) {
        const semester = article.sections.find(section => section.id === 'semester-cost');
        if (semester) semester.links = [{ href: polandGuidePath + '#wroclaw-budget', label: article.language === 'ru'
          ? 'Обучение и жильё во Вроцлаве за семестр (на английском)' : 'See a semester budget for tuition and housing in Wrocław' }];
      }
    }
    for (const article of articles.filter(entry => entry.language === 'en'
      && entry.sections.some(section => [section.heading, ...(section.paragraphs || [])].join(' ').includes('Poland')))) {
      article.sections.push({
        heading: 'Explore study destinations',
        links: [{ href: polandGuidePath, label: 'Study in Poland' }],
      });
    }
  }
  if (new Set(pages.map(entry => entry.path)).size !== pages.length) throw new Error('Duplicate discovery path');
  return { pages, catalogLinks: indexes.map(entry => ({ href: entry.path, label: entry.heading })) };
}
