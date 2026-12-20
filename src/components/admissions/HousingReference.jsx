import { useQuery } from '@tanstack/react-query';
import { useDisplayCurrency } from '@/components/CurrencyPicker';
import { equivalent } from '@/lib/displayQuote';
import { supabase } from '@/lib/supabase';
import { loadHousingReferences, programmeHousing } from '@/lib/studyHousing';

const copy = {
  en: ['One bed in a twin room', 'Oct 2026 – Feb 2027', 'Rent only, subject to availability'],
  ru: ['Место в двухместной комнате', 'Окт 2026 – фев 2027', 'Только аренда, если дадут место'],
  uz: ['Ikki kishilik xonada bir joy', 'Okt 2026 – fev 2027', 'Faqat ijara, joy mavjud bo‘lsa'],
};

// An optional extra, outside both the ranking and the tuition budget.
export default function HousingReference({ institutionId, programmeId, language }) {
  const currency = useDisplayCurrency();
  const { data } = useQuery({
    queryKey: ['housing-references', 'PLN', '2026/27'],
    queryFn: ({ signal }) => loadHousingReferences(supabase, signal),
    staleTime: 30 * 60 * 1000, retry: 1,
  });
  const room = programmeHousing(data, institutionId, programmeId);
  if (!room) return null;
  const [label, months, note] = copy[language] || copy.en;
  const price = value => value.toLocaleString(language);
  const estimate = equivalent({ amount: room.total, max: room.ceiling, currency: 'PLN' }, currency, language);
  return <div data-housing-reference="" className="my-3 border-t border-[#dcd2c6] pt-3 text-sm leading-relaxed text-[#514639]">
    <p>{label} · <a className="underline underline-offset-2" href={room.href} target="_blank" rel="noopener noreferrer">{room.name}</a></p>
    <p className="font-semibold">{price(room.total)}{room.total !== room.ceiling && '–' + price(room.ceiling)} PLN {estimate}</p>
    <p className="text-xs">{months} · {note}</p>
  </div>;
}
