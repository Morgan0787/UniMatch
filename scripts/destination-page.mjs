import { createElement as h } from 'react';
import { DiscoverySections } from '../src/lib/discoveryContent.js';
import { CurrencyPicker } from '../src/components/CurrencyPicker.js';
import { siteNavigation } from '../src/lib/siteNavigation.js';
import { rateDate } from '../src/lib/tuitionCurrency.js';
import { equivalent } from '../src/lib/displayQuote.js';

const image = (key, flag = false, label = '') => h('img', {
  src: '/images/destinations/' + key + (flag ? '-flag' : '') + '.svg',
  alt: flag ? '' : (label ? `${label} study destination illustration` : 'Study destination illustration'),
  width: flag ? 25 : 380, height: flag ? 17 : 180, className: flag ? 'dc-flag' : 'dc-art',
  ...(flag ? { 'aria-hidden': true } : {}),
});
const button = (href, text) => h('a', { href, className: 'dc-button' }, text, h('span', { 'aria-hidden': true }, ' →'));
const price = fee => (fee.quote.currency === 'USD' ? '$' : '≈ $') + Math.round(fee.usd).toLocaleString('en-US');

function header(paths, directory) {
  const nav = siteNavigation('en', paths);
  const links = () => h('nav', { 'aria-label': nav.explore }, nav.shortcuts.map(({ href, label }) =>
    h('a', { key: href, href, 'aria-current': href === '/countries' ? (directory ? 'page' : 'location') : undefined }, label)));
  return h('header', null,
    h('a', { className: 'dc-logo', href: '/', 'aria-label': 'UniMatch home' }, 'UNI', h('span', null, 'MATCH')),
    links(), button('/Search', nav.search),
    h('details', null, h('summary', { 'aria-label': 'Menu' }, h('span', { 'aria-hidden': true }, '☰')), links()));
}

function destinationCard({ key, fee, region, count, name }) {
  return h('li', { key, 'data-name': name, 'data-region': region, 'data-count': count,
    'data-annual': fee?.period === 'year' ? fee.usd : undefined },
    h('a', { className: 'dc-place', href: '/countries/' + key },
      h('div', { className: 'dc-frame' }, image(key, false, name)),
      h('div', { className: 'dc-info' },
        h('h3', null, image(key, true), name),
        h('p', null, count + ' universities · ' + region),
        h('div', { className: 'dc-price' },
          h('div', null, fee
            ? h('span', null, fee.period === 'semester' ? 'Semester tuition example' : 'Annual tuition example', h('br'), h('b', null, price(fee)), ' / ' + fee.period)
            : h('span', null, 'Annual example · Not published', h('br'), h('b', null, 'Explore universities'))),
          h('span', { className: 'dc-arrow', 'aria-hidden': true }, '→')))));
}

function select(name, label, options) {
  return h('select', { name, 'aria-label': label }, Object.entries(options).map(([value, text]) =>
    h('option', { key: value, value }, text)));
}

function directoryContent(destinations) {
  const featured = ['united-kingdom', 'netherlands', 'finland'];
  const rank = item => featured.includes(item.key) ? featured.indexOf(item.key) : featured.length;
  const cards = [...destinations].sort((a, b) => rank(a) - rank(b));
  const regions = [...new Set(cards.map(card => card.region))];
  return h('main', null,
    h('h1', null, 'Where do you want to ', h('em', null, 'study?')),
    h('p', { className: 'dc-intro' }, 'Explore ' + cards.length + ' countries. Each price is for one programme, not a country average.'),
    h('form', { className: 'dc-tools', role: 'search', hidden: true },
      h('label', null, h('span', { 'aria-hidden': true }), h('input', { type: 'search', name: 'country', 'aria-label': 'Search countries', placeholder: 'Search countries' })),
      select('region', 'Region', { '': 'All regions', ...Object.fromEntries(regions.map(r => [r, r])) }),
      select('budget', 'Annual tuition limit in USD', { '': 'Tuition / year', b8000: '≤ $8,000', b12000: '≤ $12,000', b15000: '≤ $15,000', b20000: '≤ $20,000', b25000: '≤ $25,000' }),
      select('order', 'Sort countries', { '': 'Sort by', az: 'A – Z', low: 'Annual tuition ↑', count: 'Most universities' })),
    h('div', { className: 'dc-result' },
      h('h2', { 'aria-live': 'polite' }, cards.length + ' countries'),
      h('button', { type: 'button', hidden: true }, 'Reset filters')),
    h('p', { className: 'dc-note', hidden: true }),
    h('p', { className: 'dc-empty', hidden: true }, 'No matching countries. Try a different name or reset the filters.'),
    h('ul', { className: 'dc-grid' }, cards.map(destinationCard)),
    h('button', { className: 'dc-more', hidden: true }, 'Show all countries ↓'),
    h('p', { className: 'dc-footnote' }, 'USD estimates use ECB rates from ' + rateDate + '. Open a country to see the original fee and eligibility details.'));
}

function relatedCountries({ id, heading, links }) {
  return h('section', { id, key: id },
    h('h2', null, heading),
    h('ul', null, links.map(({ href, label, detail }) =>
      h('li', { key: href }, h('a', { href },
        image(href.split('/').pop(), false, label),
        h('div', null, h('h3', null, label), h('p', null, detail),
          h('span', { 'aria-hidden': true }, '→')))))));
}

function countryContent(page) {
  const { key, name, count, fee } = page.destination;
  const currency = fee || page.sections.some(s => s.semester || s.table?.rows.some(row => row.quotes));
  const compare = '/Search?filters=' + encodeURIComponent(JSON.stringify({ country: name }));
  const jumps = page.sections.filter(section => section.jump);
  return h('main', null,
    h('a', { className: 'dc-back', href: '/countries' }, '← All countries'),
    h('div', { className: 'dc-hero' },
      h('div', null, h('h1', null, page.heading.slice(0, -name.length), h('em', null, name)), h('p', { className: 'dc-intro' }, page.intro),
        h('div', { className: 'dc-actions' },
          button(compare, 'Compare universities'),
          h('a', { className: 'dc-jump', href: '#universities' }, image(key, true), count + ' universities ↓'))),
      image(key, false, name)),
    jumps.length > 0 && h('nav', { className: 'dc-jumps', 'aria-label': 'On this page' },
      jumps.map(({ id, jump }) => h('a', { key: id, href: '#' + id }, jump))),
    currency && h(CurrencyPicker, { standalone: true }),
    fee && h('aside', { className: 'dc-example' },
      h('div', null, h('h2', null, 'Tuition example'),
        h('strong', null, fee.quote.currency + ' ' + fee.quote.amount.toLocaleString('en-US') + ' / ' + fee.period),
        h('span', { className: 'um-quote', 'data-quote': JSON.stringify(fee.quote) }, equivalent(fee.quote, 'USD', 'en'))),
      h('div', null, h('a', { href: fee.href }, fee.title + ' ↗'), h('p', null, fee.detail))),
    h('div', { className: 'dc-sections' }, page.sections.map(section =>
      section.id === 'other-destinations' ? relatedCountries(section)
        : h(DiscoverySections, { key: section.heading, sections: [section], cards: !section.table }))));
}

export function DestinationPage({ page, publicPaths }) {
  const directory = Boolean(page.destinations);
  return h('div', { className: 'discovery-card dc-page' },
    header(publicPaths, directory),
    directory ? directoryContent(page.destinations) : countryContent(page),
    h('aside', { className: 'dc-match' },
      h('div', null, h('h2', null, 'Not sure where to study?'), h('p', null, 'Get a shortlist based on your budget, grades and interests.')),
      button('/AdmissionsSurvey', 'Find my universities')),
    h('footer', null, h('b', null, 'UniMatch'),
      siteNavigation('en', publicPaths).links.filter(link => ['universities', 'guides'].includes(link.key))
        .map(link => h('a', { key: link.href, href: link.href }, link.label)),
      h('a', { href: '/Search' }, 'Search')));
}
