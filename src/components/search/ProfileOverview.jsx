import { costScope } from '@/lib/costScope';
import { trackProductEvent } from '@/lib/productEvents';
import { pastCalendarDay } from '@/lib/admissions/factPresentation';
import { useState } from 'react';
import { Heart, MapPin, ArrowUpRight, GraduationCap } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { catalogValue } from '@/lib/catalogCopy';
import { comparisonFact, comparisonProgrammes } from '@/lib/comparisonPresentation';
import { assessProgrammeBudget } from '@/lib/catalogResults';
import { formatMoney, toUsd } from '@/lib/tuitionCurrency';
import { useDisplayCurrency } from '@/components/CurrencyPicker';
import HousingReference from '../admissions/HousingReference';
import TuitionValue from '../admissions/TuitionValue';
import UniversityPhoto from './UniversityPhoto';
import OptionSelect from '@/components/ui/OptionSelect';
import '@/styles/profile-overview.css';

const labels = {
  en: ['Tuition','Deadline','Check requirements','University website','Am I eligible?','First-year costs','Annual tuition budget (USD)','Within budget','Above budget','Confirm the fee','Your IELTS','Academic requirements','Language requirements','Living expenses','Use the calculator','Check the current fee and application dates with the university.','Programme','Estimate','Full cost unknown','Overall score meets the minimum','Below the minimum','See requirements','Language'],
  ru: ['Обучение','Срок подачи','Проверить требования','Сайт вуза','Подхожу ли я?','Расходы первого года','Бюджет на обучение за год (USD)','В бюджете','Выше бюджета','Уточните цену','Ваш IELTS','Академические требования','Языковые требования','Расходы на жизнь','Открыть калькулятор','Уточните актуальную цену и сроки подачи в вузе.','Программа','Ориентир','Полная сумма неизвестна','Общий балл подходит','Ниже минимума','См. требования','Язык'],
  uz: ['O‘qish haqi','Ariza muddati','Talablarni tekshirish','Universitet sayti','Mos kelamanmi?','Birinchi yil xarajatlari','Yillik o‘qish budjeti (USD)','Budjetga mos','Budjetdan yuqori','Narxni aniqlang','IELTS balingiz','Akademik talablar','Til talablari','Yashash xarajatlari','Kalkulyatorni ochish','Narx va ariza muddatini universitetdan aniqlang.','Dastur','Taxmin','Jami noma’lum','Umumiy ball yetarli','Minimal balldan past','Talablarni ko‘ring','Til'],
};

export default function ProfileOverview({ university: u, language, legacyTuition, isSaved, saveDisabled, savePendingLabel, onSave, budget, userIelts, examples, currentId, select }) {
  const { t } = useLanguage();
  useDisplayCurrency();
  const c = labels[language] || labels.en;
  const programmes = comparisonProgrammes(u);
  const p = programmes.find(row => row.id === currentId) || programmes[0];
  const facts = p?.facts || p;
  const legacy = u.admissionCatalog === undefined;
  const describe = (key, kind = 'text') => comparisonFact(p, key, kind, language);
  const exam = facts?.languageThreshold;
  const examValue = exam?.status === 'historical_reference' ? exam.historical?.value : exam?.value;
  const minimum = examValue?.type === 'ielts' && exam.status !== 'unknown' ? examValue.minimum : null;
  const verified = exam?.status === 'current_verified' && exam.applicability === 'confirmed';
  const [limit, setLimit] = useState(undefined);
  const [score, setScore] = useState(undefined);
  const annual = limit ?? budget ?? '';
  const ielts = score ?? (Number(userIelts) > 0 ? userIelts : '');
  const fit = annual !== '' && Number(annual) >= 0 && p
    ? assessProgrammeBudget(p, u.admissionCatalog, Number(annual), new Date().getUTCFullYear()).group : 'unknown';
  const tuition = p ? <TuitionValue fact={facts.tuition} language={language} concise /> : legacy && legacyTuition || '—';
  const deadline = describe('deadline', 'deadline');
  const dates = facts?.deadline?.value;
  const multipleDates = dates?.entries?.length > 1;
  const dateHint = {
    en: 'Several dates are listed. Check the deadline for your application route before applying.',
    ru: 'Указано несколько дат. Уточните в вузе, какой срок относится к вашей заявке.',
    uz: 'Bir nechta sana ko‘rsatilgan. Arizangiz uchun muddatni universitetdan aniqlang.',
  }[language];
  const entry = dates?.entries?.length === 1 ? dates.entries[0] : dates;
  const shortDate = entry?.date || entry?.monthDay;
  const passed = pastCalendarDay(entry?.date, entry?.timezone || dates?.timezone);
  const date = shortDate && /^(?:\d{4}-)?\d{2}-\d{2}$/.test(shortDate)
    ? new Date((shortDate.length === 5 ? '2000-' : '') + shortDate + 'T00:00:00Z') : null;
  const dateLabel = date && Number.isFinite(date.getTime())
    ? date.toLocaleDateString(language, {
        month:'short', day:'numeric', year:shortDate.length === 5 ? undefined : 'numeric', timeZone:'UTC',
      }) : null;
  const example = examples?.find(row => row.programme_id === p?.id && row.institution_id === u.admissionCatalog?.identity?.institutionId);
  const amount = n => formatMoney(n, example.currency, language);
  const living = example?.living;
  const known = living && Number.isFinite(living.min) && Number.isFinite(living.max);
  // A planning scenario can compare amounts, never determine fee eligibility.
  const sampleUsd = known ? toUsd(example.tuition, example.currency) : null;
  const difference = sampleUsd != null && annual !== '' && Number(annual) >= 0 && fit === 'unknown'
    ? Math.round((Number(annual) - sampleUsd) * 100) / 100 : null;
  const gapCopy = {
    en: ['This tuition example leaves', 'This tuition example exceeds your budget by', 'Confirm your fee category. Living costs are separate.'],
    ru: ['После оплаты обучения по этому примеру останется', 'В этом примере на обучение не хватает', 'Уточните свой тариф. Проживание оплачивается отдельно.'],
    uz: ['Ushbu misolda o‘qishdan keyin qoladi', 'Bu misolda o‘qish uchun yetishmaydi', 'Tarifingizni aniqlang. Yashash xarajatlari alohida.'],
  }[language] || [];
  const range = base => amount(base + living.min) + (living.min === living.max ? '' : ' – ' + amount(base + living.max));
  const calculator = language === 'ru' ? '/ru/guides/skolko-stoit-uchitsya-za-rubezhom' : '/guides/study-abroad-costs';
  const rule = key => {
    const item = describe(key, 'rule');
    return <div className="pr-row"><b>{key === 'academicRequirement' ? c[11] : c[12]}</b><span>{item.value}{item.notice && <small>{item.notice}</small>}</span></div>;
  };
  return <div className="pr-overview">
    <header className="pr-hero">
      <div className="pr-copy">
        <p className="pr-place"><MapPin size={16} />{[u.city, catalogValue(u.country, language)].filter(Boolean).join(', ')}</p>
        <h1>{u.name}</h1>
        {p && <div className="pr-programme"><small>{describe('degree','degree').value} · {describe('teachingLanguage').value}</small>
          {programmes.length > 1 ? <OptionSelect aria-label={c[16]} value={p.id} onValueChange={select} options={programmes.map(row => ({ value: row.id, label: comparisonFact(row,'name','programme',language).value }))} /> : <strong>{describe('name','programme').value}</strong>}
        </div>}
        <dl className="pr-facts">
          <div><dt>{c[0]}</dt><dd>{tuition}</dd></div>
          <div><dt>{minimum != null ? 'IELTS' : c[22]}</dt><dd>{minimum ?? (p ? describe('teachingLanguage').value : legacy && catalogValue(u.language,language) || '—')}{minimum != null && !verified && <small>{c[17]}</small>}</dd></div>
          <div><dt>{c[1]}</dt><dd>{p && facts.deadline?.status !== 'unknown' ? <a className="underline underline-offset-4" href="#programme-details">{dateLabel || c[21]}</a> : '—'}</dd></div>
        </dl>
        <p className="pr-note">{passed ? {
          en: 'This date has passed. Check the next intake with admissions.',
          ru: 'Эта дата прошла. Уточните следующий набор в приёмной комиссии.',
          uz: 'Bu sana o‘tdi. Keyingi qabul muddatini universitetdan aniqlang.',
        }[language] : multipleDates ? dateHint : <>{p && entry?.label ? entry.label + ' · ' : ''}{p && deadline.notice || c[15]}</>}</p>
        <div className="pr-buttons"><a href={p ? '#requirements' : '#programme-details'}>{c[2]}</a>
          {/^https?:\/\//i.test(u.website) && <a href={u.website} target="_blank" rel="noopener noreferrer" onClick={() => trackProductEvent('university_outbound')}>{c[3]} <ArrowUpRight size={15}/></a>}
        </div>
      </div>
      <div className="pr-media">
        <GraduationCap size={92} strokeWidth={1} aria-hidden="true" />
        <UniversityPhoto university={u} language={language} prioritizeLoading responsivePreview />
        <button type="button" aria-pressed={Boolean(isSaved)} disabled={saveDisabled} aria-label={savePendingLabel || t(isSaved ? 'university.saved' : 'university.save')} onClick={() => onSave(u.id)}><Heart size={21} fill={isSaved ? 'currentColor' : 'none'} /></button>
      </div>
    </header>
    {p && <div id="requirements" className="pr-pair">
      <section>
        <h2>{c[4]}</h2>
        <label className="pr-row"><span>{c[6]}<small>{annual === '' ? '—' : ({ within:c[7], above:c[8], unknown:c[9] })[fit]}</small></span>
          <input type="number" min="0" placeholder="USD" value={annual} onChange={e => setLimit(e.target.value)} /></label>
        {difference != null && <p role="status" className="pr-note">{gapCopy[difference >= 0 ? 0 : 1]} {formatMoney(Math.abs(difference), 'USD', language)}. {gapCopy[2]}</p>}
        {minimum != null && <label className="pr-row"><span>{c[10]}<small>{!verified || ielts === '' || Number(ielts) > 9 || Number(ielts) < 0 || Number(ielts) % 0.5 !== 0 ? c[21] : Number(ielts) >= minimum ? c[19] : c[20]}</small></span>
          <input type="number" min="0" max="9" step="0.5" placeholder="IELTS" value={ielts} onChange={e => setScore(e.target.value)} /></label>}
        {rule('academicRequirement')}{rule('languageRequirement')}
      </section>
      <section>
        <h2>{c[5]}</h2>
        {known ? <><small>{c[17]} · {costScope(example, language)}</small><p className="pr-total">≈ {range(example.tuition)}</p>
          <div className="pr-bar"><div style={{width: (100 * example.tuition / (example.tuition + (living.min + living.max) / 2)) + '%'}} /></div>
          <div className="pr-row">{c[0]}<b>{amount(example.tuition)}</b></div>
          <div className="pr-row">{c[13]}<b>{range(0)}</b></div></> : <>
          <p className="pr-note">{c[18]}</p>
          <div className="pr-row">{c[0]}<b>{tuition}</b></div>
          <div className="pr-row">{c[13]}<b>—</b></div>
        </>}
        {u.country === 'Poland' && <HousingReference institutionId={u.admissionCatalog.identity?.institutionId} programmeId={p.id} language={language} />}
        <a className="underline underline-offset-4" href={calculator + '?example=' + (example?.code || 'manual') + '#calculator'}>{c[14]} ↗</a>
      </section>
    </div>}
  </div>;
}
