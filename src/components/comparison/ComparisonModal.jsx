import { trackProductEvent } from '@/lib/productEvents';
import { assessProgrammeBudget } from '@/lib/catalogResults';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { publicProfilePath, universityPageUrl } from '@/lib/universityNavigation';
import { ChevronDown } from 'lucide-react';
import OptionSelect from '@/components/ui/OptionSelect';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';
import { toSafeExternalUrl } from '@/lib/safeUrl.js';
import OfficialSources from '@/components/admissions/OfficialSources';
import '@/styles/release-pages.css';
import './comparison-modal.css';
import {
  COMPARISON_FIELDS,
  comparisonFact,
  comparisonInstitutionValue,
  comparisonProgrammes,
  comparisonProgrammeSources,
} from '@/lib/comparisonPresentation';

const COPY = {
  en: { title: 'Compare programmes', intro: 'Select a programme per university to compare published tuition and requirements.', remove: 'Remove', empty: 'No validated programme details yet. Check the university’s official website.', select: 'Choose a programme', degree: 'Degree', teachingLanguage: 'Teaching language', tuition: 'Tuition', intake: 'Intake', deadline: 'Application deadline', academicRequirement: 'Academic requirement', languageRequirement: 'Language requirement', source: 'Official source', ai: 'Explain these differences with AI', loading: 'Preparing explanation…', error: 'The AI explanation is unavailable. You can still compare the published facts above. Try again later.', summary: 'AI explanation', save: 'Saved universities appear in My Profile.', less: 'Add another university to compare.', country: 'Country', city: 'City', website: 'Official website', institution: 'University facts', programme: 'Selected programme', unknown: 'Unknown', scope: 'Sources and scope', reviewed: 'Checked' },
  ru: { title: 'Сравнение программ', intro: 'Выберите программу в каждом вузе для сравнения опубликованной стоимости и требований.', remove: 'Убрать', empty: 'Проверенных сведений о программах пока нет. Уточните условия на официальном сайте вуза.', select: 'Выберите программу', degree: 'Степень', teachingLanguage: 'Язык обучения', tuition: 'Стоимость обучения', intake: 'Набор', deadline: 'Срок подачи заявки', academicRequirement: 'Академические требования', languageRequirement: 'Требования к языку', source: 'Официальный источник', ai: 'Объяснить различия с помощью ИИ', loading: 'Готовим объяснение…', error: 'Объяснение ИИ сейчас недоступно. Данные выше можно сравнить самостоятельно. Попробуйте позже.', summary: 'Объяснение ИИ', save: 'Сохранённые вузы отображаются в вашем профиле.', less: 'Добавьте ещё один вуз для сравнения.', country: 'Страна', city: 'Город', website: 'Официальный сайт', institution: 'Данные университета', programme: 'Выбранная программа', unknown: 'Неизвестно', scope: 'Источники и область применения', reviewed: 'Проверено' },
  uz: { title: 'Dasturlarni taqqoslash', intro: 'Narx va talablarni solishtirish uchun har bir universitetdan dastur tanlang.', remove: 'Olib tashlash', empty: 'Tekshirilgan dastur tafsilotlari hali yo‘q. Universitetning rasmiy saytida tekshiring.', select: 'Dastur tanlang', degree: 'Daraja', teachingLanguage: 'Ta’lim tili', tuition: 'O‘qish haqi', intake: 'Qabul davri', deadline: 'Ariza muddati', academicRequirement: 'Akademik talab', languageRequirement: 'Til talabi', source: 'Rasmiy manba', ai: 'Farqlarni AI bilan tushuntirish', loading: 'Izoh tayyorlanmoqda…', error: 'AI izohi hozir mavjud emas. Yuqoridagi ma’lumotlarni taqqoslashingiz mumkin. Keyinroq urinib ko‘ring.', summary: 'AI izohi', save: 'Saqlangan universitetlar profilingizda ko‘rinadi.', less: 'Taqqoslash uchun yana universitet qo‘shing.', country: 'Davlat', city: 'Shahar', website: 'Rasmiy sayt', institution: 'Universitet ma’lumotlari', programme: 'Tanlangan dastur', unknown: 'Noma’lum', scope: 'Manbalar va qo‘llanish doirasi', reviewed: 'Tekshirilgan' },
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
  const location = useLocation();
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

  const more = { en: 'Details', ru: 'Подробнее', uz: 'Batafsil' }[language];
  const details = { en: 'All published facts', ru: 'Все опубликованные данные', uz: 'Barcha e’lon qilingan ma’lumotlar' }[language];
  return <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="release-comparison comparison-cards-dialog">
      <DialogHeader className="pr-6"><DialogTitle>{c.title}</DialogTitle><DialogDescription>{c.intro}</DialogDescription></DialogHeader>
      {universities.length < 2 && <p role="status" className="text-sm">{c.less}</p>}
      <div className="comparison-cards">
        {columns.map(({ university, programmes, programme, facts, sources, budgetFit, institutionFacts }) => {
          const publicPath = publicProfilePath(university, programme?.id);
          const detailUrl = publicPath ?? universityPageUrl(university.id, location.pathname + location.search + location.hash, programme?.id);
          return <section className="comparison-card" key={university.id}>
            <h3>{university.name}</h3>
            <p className="comparison-programme">{programme ? comparisonFact(programme, 'name', 'programme', language).value : c.empty}</p>
            {programmes.length > 1 && <label className="comparison-select">{c.select}
              <OptionSelect value={programme?.id || ''} onValueChange={value => setSelection(previous => ({ ...previous, [university.id]: value }))} options={programmes.map(item => ({ value: item.id, label: comparisonFact(item, 'name', 'programme', language).value }))} />
            </label>}
            <dl className="comparison-highlights">
              {['tuition', 'languageRequirement', 'deadline'].map(key => <div key={key}>
                <dt>{c[key]}</dt><dd><ComparisonCell fact={facts.find(fact => fact.key === key)} copy={c} /></dd>
              </div>)}
            </dl>
            {budgetFit && <p className="comparison-budget" data-fit={budgetFit}>{budgetFit}</p>}
            <details className="comparison-all">
              <summary>{details}</summary>
              <dl className="comparison-highlights">
                {['teachingLanguage', 'academicRequirement', 'degree', 'intake'].map(key => <div key={key}>
                  <dt>{c[key]}</dt><dd><ComparisonCell fact={facts.find(fact => fact.key === key)} copy={c} /></dd>
                </div>)}
                {institutionFacts.map(({ key, value }) => {
                  const safeWebsite = key === 'website' ? toSafeExternalUrl(value) : null;
                  return <div key={key}><dt>{c[key]}</dt><dd>
                    {safeWebsite ? <a href={safeWebsite} target="_blank" rel="noopener noreferrer" onClick={() => trackProductEvent('university_outbound')}>{value}</a> : value || c.unknown}
                  </dd></div>;
                })}
              </dl>
              {sources.length > 0 && <OfficialSources sources={sources} language={language} />}
            </details>
            <div className="comparison-actions">
              <Link to={detailUrl} reloadDocument={Boolean(publicPath)} state={{ fromApp: true }} onClick={() => {
                trackProductEvent('program_open');
                onClose();
              }}>{more}</Link>
              <Button variant="outline" size="sm" aria-label={c.remove + ': ' + university.name} onClick={() => onRemove(university.id)}>{c.remove}</Button>
            </div>
          </section>;
        })}
      </div>
    </DialogContent>
  </Dialog>;
}
