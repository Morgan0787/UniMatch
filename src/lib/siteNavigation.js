// Shared by the React app and the static HTML build. Only link to emitted pages.
const labels = {
  en: {
    explore: 'Explore', search: 'Find universities', match: 'Find my match',
    countries: 'Countries', study: 'Fields of study', guides: 'Guides',
    calculator: 'Cost calculator', universities: 'University profiles', poland: 'Study in Poland',
  },
  ru: {
    explore: 'Разделы', search: 'Поиск вузов', match: 'Подобрать вуз',
    countries: 'Страны', study: 'Направления', guides: 'Статьи',
    calculator: 'Калькулятор', universities: 'Профили вузов', poland: 'Учёба в Польше',
  },
  uz: {
    explore: 'Bo‘limlar', search: 'Universitet izlash', match: 'Universitet tanlash',
    countries: 'Mamlakatlar', study: 'Yo‘nalishlar', guides: 'Maqolalar',
    calculator: 'Kalkulyator (EN)', universities: 'Universitet profillari', poland: 'Polshada o‘qish',
  },
};

/** @param {string} language @param {string[]} paths */
export function siteNavigation(language = 'en', paths = []) {
  const copy = labels[language] || labels.en;
  const costs = language === 'ru' ? '/ru/guides/skolko-stoit-uchitsya-za-rubezhom' : '/guides/study-abroad-costs';
  const links = [
    { key: 'countries', href: '/countries', label: copy.countries },
    { key: 'study', href: '/study', label: copy.study },
    { key: 'guides', href: '/guides', label: copy.guides },
    { key: 'calculator', href: costs + '#calculator', label: copy.calculator },
    { key: 'universities', href: '/universities', label: copy.universities, extra: true },
    { key: 'poland', href: '/countries/poland', label: copy.poland, extra: true },
  ].filter(link => paths.includes(link.href.split('#')[0]));
  return { ...copy, links, shortcuts: links.filter(link => !link.extra) };
}
