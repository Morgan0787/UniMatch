import { trackProductEvent } from '@/lib/productEvents';
import { assessProgrammeBudget } from '@/lib/catalogResults';
import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import OptionSelect from '@/components/ui/OptionSelect';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';
import OfficialSources from '@/components/admissions/OfficialSources';
import '@/styles/release-pages.css';
import {
  COMPARISON_FIELDS,
  comparisonFact,
  comparisonInstitutionValue,
  comparisonProgrammes,
  comparisonProgrammeSources,
} from '@/lib/comparisonPresentation';

const COPY = {
  en: { title: 'Compare universities', intro: 'Select a programme per university to compare published tuition and requirements.', remove: 'Remove', empty: 'No validated programme details yet. Check the university’s official website.', select: 'Choose a programme', degree: 'Degree', teachingLanguage: 'Teaching language', tuition: 'Tuition', intake: 'Intake', deadline: 'Application deadline', academicRequirement: 'Academic requirement', languageRequirement: 'Language requirement', source: 'Official source', ai: 'Explain these differences with AI', loading: 'Preparing explanation…', error: 'The AI explanation is unavailable. You can still compare the published facts above. Try again later.', summary: 'AI explanation', save: 'Saved universities appear in My Profile.', less: 'Add another university to compare.', country: 'Country', city: 'City', website: 'Official website', institution: 'University facts', programme: 'Selected programme', unknown: 'Unknown', scope: 'Sources and scope', reviewed: 'Checked' },
  ru: { title: 'Сравнение вузов', intro: 'Выберите программу в каждом вузе для сравнения опубликованной стоимости и требований.', remove: 'Убрать', empty: 'Проверенных сведений о программах пока нет. Уточните условия на официальном сайте вуза.', select: 'Выберите программу', degree: 'Степень', teachingLanguage: 'Язык обучения', tuition: 'Стоимость обучения', intake: 'Набор', deadline: 'Срок подачи заявки', academicRequirement: 'Академические требования', languageRequirement: 'Требования к языку', source: 'Официальный источник', ai: 'Объяснить различия с помощью ИИ', loading: 'Готовим объяснение…', error: 'Объяснение ИИ сейчас недоступно. Данные выше можно сравнить самостоятельно. Попробуйте позже.', summary: 'Объяснение ИИ', save: 'Сохранённые вузы отображаются в вашем профиле.', less: 'Добавьте ещё один вуз для сравнения.', country: 'Страна', city: 'Город', website: 'Официальный сайт', institution: 'Данные университета', programme: 'Выбранная программа', unknown: 'Неизвестно', scope: 'Источники и область применения', reviewed: 'Проверено' },
  uz: { title: 'Universitetlarni taqqoslash', intro: 'Narx va talablarni solishtirish uchun har bir universitetdan dastur tanlang.', remove: 'Olib tashlash', empty: 'Tekshirilgan dastur tafsilotlari hali yo‘q. Universitetning rasmiy saytida tekshiring.', select: 'Dastur tanlang', degree: 'Daraja', teachingLanguage: 'Ta’lim tili', tuition: 'O‘qish haqi', intake: 'Qabul davri', deadline: 'Ariza muddati', academicRequirement: 'Akademik talab', languageRequirement: 'Til talabi', source: 'Rasmiy manba', ai: 'Farqlarni AI bilan tushuntirish', loading: 'Izoh tayyorlanmoqda…', error: 'AI izohi hozir mavjud emas. Yuqoridagi ma’lumotlarni taqqoslashingiz mumkin. Keyinroq urinib ko‘ring.', summary: 'AI izohi', save: 'Saqlangan universitetlar profilingizda ko‘rinadi.', less: 'Taqqoslash uchun yana universitet qo‘shing.', country: 'Davlat', city: 'Shahar', website: 'Rasmiy sayt', institution: 'Universitet ma’lumotlari', programme: 'Tanlangan dastur', unknown: 'Noma’lum', scope: 'Manbalar va qo‘llanish doirasi', reviewed: 'Tekshirilgan' },
};

function ComparisonCell({ fact, copy }) {
  return <>
    <span>{fact?.value || copy.unknown}</span>
    {fact?.notice && fact.value !== copy.unknown && <p className="mt-1 text-xs text-amber-800">{fact.notice}</p>}
    {fact?.detail && <details className="mt-2 text-xs text-[#55504a]">
      <summary className="inline-flex items-center gap-1 cursor-pointer text-[#704a2d]"><span>{copy.scope}</span><ChevronDown size={13} className="disclosure-chevron shrink-0" aria-hidden="true" /></summary>
      {fact.detail && <p className="mt-2">{fact.detail}</p>}
    </details>}
  </>;
}

/** @param {{universities: any[], isOpen: boolean, onClose: () => void, onRemove: (id: any) => void, userProfile?: any, budget?: number, rows?: any[]}} props */
export default function ComparisonModal({ universities, budget, rows = [], isOpen, onClose, onRemove }) {
  const { language } = useLanguage();
  const c = COPY[language] || COPY.en;
  const [selection, setSelection] = useState({});
  const fit = {
    en: { within: 'Within budget', above: 'Over budget', unknown: 'Budget fit unknown' },
    ru: { within: 'В бюджете', above: 'Выше бюджета', unknown: 'Бюджет не подтверждён' },
    uz: { within: 'Byudjet doirasida', above: 'Byudjetdan yuqori', unknown: 'Byudjetga mosligi noma’lum' },
  }[language];
  const columns = universities.map(university => {
    const programmes = comparisonProgrammes(university);
    const programme = programmes.find(item => item.id === selection[university.id]) || rows.find(row => row.university.id === university.id)?.programme || programmes[0];
    return {
      university,
      programmes,
      programme,
      sources: comparisonProgrammeSources(university, programme, c),
      budgetFit: Number.isFinite(budget) && budget >= 0
        ? fit[assessProgrammeBudget(programme, university.admissionCatalog, budget, new Date().getUTCFullYear()).group] : null,
      facts: COMPARISON_FIELDS.map(([key, kind]) => ({ key, ...comparisonFact(programme, key, kind, language) })),
      institutionFacts: ['country', 'city', 'website'].map(key => ({ key, value: comparisonInstitutionValue(university, key, language) })),
    };
  });

  const rowLabel = key => c[key] || key;
  return <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="release-comparison w-[calc(100%_-_1.5rem)] max-w-6xl max-h-[90dvh] overflow-y-auto rounded-2xl p-4 sm:p-6">
      <DialogHeader className="pr-6"><DialogTitle>{c.title}</DialogTitle><DialogDescription>{c.intro}</DialogDescription></DialogHeader>
      {universities.length < 2 && <p role="status" className="text-sm text-[#55504a]">{c.less}</p>}
      <p className="comparison-scroll-hint inline-flex items-center gap-1 text-xs text-[#55504a]"><span>{{en:'Scroll across to compare universities',ru:'Прокрутите вправо, чтобы сопоставить вузы',uz:'Universitetlarni taqqoslash uchun o‘ngga suring'}[language]}</span><ArrowRight size={13} className="shrink-0" aria-hidden="true" /></p>
      <div className="comparison-scroll overflow-auto rounded-xl border border-[#ded5c6]" role="region" aria-label={c.title} tabIndex={0}>
        <table data-count={columns.length} className="comparison-table min-w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              <th scope="col" className="comparison-label sticky left-0 z-20 min-w-[100px] sm:min-w-40 bg-[#f4efe6] p-3 text-xs font-semibold uppercase tracking-wide text-[#55504a]"><span className="sr-only">{c.title}</span></th>
              {columns.map(({ university, programmes, programme }) => <th scope="col" key={university.id} className="comparison-university min-w-[205px] sm:min-w-64 border-l border-[#ded5c6] bg-[#fffdf8] p-3 align-top">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-[#292823] leading-snug">{university.name}</h3>
                  <Button variant="outline" size="sm" className="shrink-0 rounded-full min-h-9 h-9 px-3 border-[#d7c7b2] text-xs hover:bg-[#faf5ed]" aria-label={`${c.remove}: ${university.name}`} onClick={() => onRemove(university.id)}>{c.remove}</Button>
                </div>
                {programmes.length > 1 && <label className="mt-3 block text-xs font-medium text-[#47443f]">{c.select}
                  <OptionSelect className="mt-1" value={programme?.id || ''} onValueChange={value => setSelection(previous => ({ ...previous, [university.id]: value }))} options={programmes.map(item => ({ value: item.id, label: comparisonFact(item, 'name', 'programme', language).value }))} />
                </label>}
              </th>)}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[#ece4d8]">
              <th scope="row" className="comparison-label sticky left-0 z-10 bg-[#faf7ef] p-3 align-top font-medium text-[#47443f]">{c.programme}</th>
              {columns.map(({ university, programme }) => <td key={university.id} className="border-l border-[#ece4d8] p-3 align-top font-medium text-[#292823]">
                {programme ? comparisonFact(programme, 'name', 'programme', language).value : c.empty}
              </td>)}
            </tr>
            {COMPARISON_FIELDS.map(([key]) => <tr key={key} className="border-t border-[#ece4d8]">
              <th scope="row" className="comparison-label sticky left-0 z-10 bg-[#faf7ef] p-3 align-top font-medium text-[#47443f]">{rowLabel(key)}</th>
              {columns.map(({ university, programme, facts, budgetFit }) => <td key={university.id} className="border-l border-[#ece4d8] p-3 align-top break-words text-[#292823]">
                {key === 'tuition' && budgetFit && <strong className="block text-xs mb-1">{budgetFit}</strong>}
                {programme ? <ComparisonCell fact={facts.find(fact => fact.key === key)} copy={c} /> : c.unknown}
              </td>)}
            </tr>)}
            <tr className="border-t border-[#ece4d8]">
              <th scope="row" className="comparison-label sticky left-0 z-10 bg-[#faf7ef] p-3 align-top font-medium text-[#47443f]">{c.source}</th>
              {columns.map(({ university, sources }) => <td key={university.id} className="border-l border-[#ece4d8] p-3 align-top text-xs text-[#55504a]">
                {sources.length ? <OfficialSources sources={sources} language={language} /> : c.unknown}
              </td>)}
            </tr>
            <tr><th scope="rowgroup" colSpan={columns.length + 1} className="bg-[#efe6d7] p-3 text-xs font-semibold uppercase tracking-wide text-[#5c3c1b]">{c.institution}</th></tr>
            {['country', 'city', 'website'].map(key => <tr key={key} className="border-t border-[#ece4d8]">
              <th scope="row" className="comparison-label sticky left-0 z-10 bg-[#faf7ef] p-3 align-top font-medium text-[#47443f]">{rowLabel(key)}</th>
              {columns.map(({ university, institutionFacts }) => {
                const value = institutionFacts.find(fact => fact.key === key)?.value;
                return <td key={university.id} className="border-l border-[#ece4d8] p-3 align-top break-words">
                  {key === 'website' && value ? <a className="break-all text-[#704a2d] underline hover:text-[#4e311a]" onClick={() => trackProductEvent('university_outbound')} href={value} target="_blank" rel="noopener noreferrer">{value}</a> : value || c.unknown}
                </td>;
              })}
            </tr>)}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-600">{c.save}</p>
    </DialogContent>
  </Dialog>;
}
