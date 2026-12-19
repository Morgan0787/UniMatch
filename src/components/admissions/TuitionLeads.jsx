import { tuitionLeads } from '@/lib/affordableProgrammes';
import { formatUsd, toUsd } from '@/lib/tuitionCurrency';

const copy = {
  en: ['Fees to double-check', 'These annual non-EU price references are within your limit. Confirm the new intake, fee category and entry requirements before applying.', 'Fee source', 'Programme', 'Year not specified', 'More prices to check'],
  ru: ['Цены, которые стоит уточнить', 'Годовые ориентиры укладываются в лимит. Это не подтверждение поступления или цены нового набора. Сверьте тариф для своей категории и требования на сайте вуза.', 'Источник цены', 'Программа', 'Год не указан', 'Ещё ориентиры'],
  uz: ['Tekshirish kerak bo‘lgan narxlar', 'Yillik mo‘ljal byudjetga mos. Yangi qabul narxi, toifangiz va talablarni universitetdan tasdiqlang.', 'Narx manbasi', 'Dastur', 'Yil ko‘rsatilmagan', 'Boshqa narxlar'],
};

export default function TuitionLeads({ answers, options, language }) {
  const rows = tuitionLeads(answers, options, toUsd);
  if (!rows.length) return null;
  const c = copy[language] || copy.en;
  const render = row => <li key={row.name + row.programme} className="border-t py-3">
    <strong>{row.name}</strong>
    <p>{row.programme} · {row.country}</p>
    <p className="my-1 font-semibold">{formatUsd(row.usd, language)} {row.currency !== 'USD' && ('(' + row.amount + ' ' + row.currency + ')')} · {row.year || c[4]}</p>
    <a className="underline" href={row.url} target="_blank" rel="noopener noreferrer">{c[2]}</a>
    {row.programmeUrl !== row.url && <> · <a className="underline" href={row.programmeUrl} target="_blank" rel="noopener noreferrer">{c[3]}</a></>}
  </li>;
  return <section className="my-5 rounded-2xl border bg-white/60 p-5" data-tuition-leads="">
    <h2 className="font-bold text-lg">{c[0]} ({rows.length})</h2>
    <p className="my-3 text-sm">{c[1]}</p>
    <ul>{rows.slice(0, 3).map(render)}</ul>
    {rows.length > 3 && <details><summary className="cursor-pointer py-2 font-semibold">{c[5]} ({rows.length - 3})</summary><ul>{rows.slice(3).map(render)}</ul></details>}
  </section>;
}
