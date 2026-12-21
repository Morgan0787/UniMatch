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

function update(expanded = false) {
  const query = search.value.trim().toLowerCase();
  const maximum = Number(budget.value.slice(1));
  const visible = cards.filter(({ dataset }) =>
    dataset.name.toLowerCase().includes(query) && (!region.value || region.value === dataset.region)
    && (!maximum || Number(dataset.annual) <= maximum));
  if (order.value === 'az') visible.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, 'en'));
  if (order.value === 'count') visible.sort((a, b) => b.dataset.count - a.dataset.count);
  if (order.value === 'low') visible.sort((a, b) => annual(a) - annual(b));
  const count = visible.length;
  document.querySelector('.dc-result h2').textContent = count + (count === 1 ? ' country' : ' countries');
  reset.hidden = !(search.value || region.value || budget.value || order.value);
  document.querySelector('.dc-note').hidden = !maximum;
  document.querySelector('.dc-empty').hidden = count !== 0;
  more.hidden = expanded || count <= limit;
  more.textContent = 'Show all ' + count + ' countries ↓';
  const shown = expanded ? visible : visible.slice(0, limit);
  for (const card of cards) card.hidden = !shown.includes(card);
  grid.replaceChildren(...shown, ...cards.filter(card => card.hidden));
}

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
update();
