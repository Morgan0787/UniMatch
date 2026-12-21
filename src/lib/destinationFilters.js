// Enhance the static directory only after all links are available.
const form = document.querySelector('.dc-tools');
const grid = document.querySelector('.dc-grid');
const cards = Array.from(grid.children);
const reset = document.querySelector('.dc-result button');
const more = document.querySelector('.dc-more');
const search = form.elements.namedItem('country');
const region = form.elements.namedItem('region');
const budget = form.elements.namedItem('budget');
const order = form.elements.namedItem('order');
const annual = card => Number(card.dataset.annual ?? Infinity);
const limit = 6;
const aliases = new Map([
  ['us', 'united states'], ['usa', 'united states'], ['united states of america', 'united states'],
  ['uk', 'united kingdom'], ['gb', 'united kingdom'], ['great britain', 'united kingdom'],
  ['republic of korea', 'south korea'], ['holland', 'netherlands'],
]);

function update(expanded = false) {
  const query = search.value.trim().toLowerCase();
  const alias = aliases.get(query.replaceAll('.', ''));
  const maximum = Number(budget.value.slice(1));
  const visible = cards.filter(({ dataset }) =>
    (alias ? dataset.name.toLowerCase() === alias : dataset.name.toLowerCase().includes(query))
    && (!region.value || region.value === dataset.region)
    && (!maximum || Number(dataset.annual) <= maximum));
  if (order.value === 'az') visible.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, 'en'));
  if (order.value === 'count') visible.sort((a, b) => b.dataset.count - a.dataset.count);
  if (order.value === 'low') visible.sort((a, b) => annual(a) - annual(b));
  const count = visible.length;
  const total = count + (count === 1 ? ' country' : ' countries');
  document.querySelector('.dc-result h2').textContent = !expanded && count > limit ? limit + ' of ' + total : total;
  reset.hidden = !(search.value || region.value || budget.value || order.value);
  const note = document.querySelector('.dc-note');
  note.hidden = !maximum && order.value !== 'low';
  note.textContent = maximum
    ? 'Only confirmed annual tuition examples in USD are included. Semester fees and missing prices are excluded.'
    : 'Annual tuition examples appear first. Semester fees and missing prices come last.';
  document.querySelector('.dc-empty').hidden = count !== 0;
  more.hidden = expanded || count <= limit;
  more.textContent = 'Show all ' + count + ' countries ↓';
  const shown = expanded ? visible : visible.slice(0, limit);
  for (const card of cards) card.hidden = !shown.includes(card);
  grid.replaceChildren(...shown, ...cards.filter(card => card.hidden));
  grid.dataset.expanded = String(expanded);
}

// Store only on departure so typing does not create history entries or expose search text in URLs.
window.addEventListener('pagehide', () => {
  history.replaceState({ ...history.state, directory: {
    ...Object.fromEntries(new FormData(form)), expanded: grid.dataset.expanded === 'true',
  } }, '');
});
function restore() {
  const saved = history.state?.directory;
  if (saved) {
    for (const field of [search, region, budget, order]) field.value = saved[field.name] ?? '';
  }
  update(saved?.expanded === true);
}
window.addEventListener('pageshow', restore);
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', () => update());
reset.addEventListener('click', () => {
  form.reset();
  update();
  search.focus();
});
more.addEventListener('click', () => {
  update(true);
  grid.children[limit]?.querySelector('a').focus();
});
form.hidden = false;
restore();
