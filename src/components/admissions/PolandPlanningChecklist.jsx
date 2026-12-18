import { useState } from 'react';

const copy = {
  en: {
    title: 'Plan for studying in Poland (optional)', intro: 'Use this checklist to prepare questions for the university. These choices are temporary.',
    credential: 'School qualification', auto: 'Use survey answer', ordinary: 'Uzbek general secondary certificate', ib: 'International Baccalaureate (IB)', eb: 'European Baccalaureate (EB)', unknown: 'Other / unsure',
    citizenship: 'Citizenship (optional)', residence: 'Residence (optional)', purpose: 'Purpose', unset: 'Unspecified', eu: 'EU/EEA', other: 'Outside EU/EEA', degree: 'Full degree', exchange: 'Exchange',
    ordinaryAdvice: 'Check whether an individual NAWA recognition statement is required for your Uzbek certificate or an exemption applies. Verify the exact certificate and year.',
    ibAdvice: 'Check the university’s IB diploma requirements and whether your diploma is covered by recognition rules.',
    ebAdvice: 'Check the university’s European Baccalaureate requirements and applicable recognition rules.',
    unknownAdvice: 'Confirm the exact qualification, issuing country and year with NAWA and the university.',
    exchangeAdvice: 'Ask the home and host institutions about exchange nomination and credit recognition.',
    degreeAdvice: 'Check the programme’s application documents, deadlines and language requirements.',
    residenceAdvice: 'Check official residence and entry requirements for your citizenship and residence with the relevant authorities.',
    links: 'NAWA recognition guidance', pdf: 'Uzbekistan education guide', limit: 'This checklist does not determine admission or visa eligibility.',
  },
  ru: {
    title: 'План поступления в Польшу (необязательно)', intro: 'Подготовьте вопросы университету с помощью списка. Эти уточнения временные.',
    credential: 'Школьный документ', auto: 'Использовать ответ анкеты', ordinary: 'Аттестат Узбекистана', ib: 'International Baccalaureate (IB)', eb: 'European Baccalaureate (EB)', unknown: 'Другой / не уверен',
    citizenship: 'Гражданство (необязательно)', residence: 'Проживание (необязательно)', purpose: 'Цель', unset: 'Не указано', eu: 'ЕС/ЕЭЗ', other: 'За пределами ЕС/ЕЭЗ', degree: 'Полная степень', exchange: 'Обмен',
    ordinaryAdvice: 'Проверьте, нужна ли индивидуальная справка NAWA для аттестата Узбекистана или действует исключение. Уточните вид документа и год.',
    ibAdvice: 'Проверьте требования вуза к IB и применимые правила признания диплома.',
    ebAdvice: 'Проверьте требования вуза к European Baccalaureate и правила признания.',
    unknownAdvice: 'Уточните документ, страну выдачи и год в NAWA и университете.',
    exchangeAdvice: 'Уточните у обоих вузов порядок выдвижения на обмен и признания зачётов.',
    degreeAdvice: 'Проверьте документы, сроки и языковые требования программы.',
    residenceAdvice: 'Проверьте правила въезда и проживания для вашего гражданства и места проживания у компетентных органов.',
    links: 'Правила признания NAWA', pdf: 'Справочник по Узбекистану', limit: 'Список не определяет право на поступление или визу.',
  },
  uz: {
    title: 'Polshada o‘qishni rejalash (ixtiyoriy)', intro: 'Ro‘yxat orqali universitetga savollar tayyorlang. Tanlov ushbu bo‘limdan chiqmaguningizcha saqlanadi.',
    credential: 'Maktab hujjati', auto: 'So‘rov javobidan foydalanish', ordinary: 'O‘zbekiston umumiy o‘rta ta’lim attestati', ib: 'International Baccalaureate (IB)', eb: 'European Baccalaureate (EB)', unknown: 'Boshqa / noma’lum',
    citizenship: 'Fuqarolik (ixtiyoriy)', residence: 'Yashash joyi (ixtiyoriy)', purpose: 'Maqsad', unset: 'Ko‘rsatilmagan', eu: 'YI/EEA', other: 'YI/EEA tashqarisi', degree: 'To‘liq daraja', exchange: 'Almashinuv',
    ordinaryAdvice: 'Attestat uchun NAWA individual tasdiq hujjati kerakligini yoki istisno mavjudligini tekshiring. Hujjat turi va yilini aniqlang.',
    ibAdvice: 'Universitetning IB talablari va diplomni tan olish qoidalarini tekshiring.',
    ebAdvice: 'Universitetning European Baccalaureate talablari va tan olish qoidalarini tekshiring.',
    unknownAdvice: 'Hujjat turi, berilgan davlat va yilni NAWA hamda universitetdan aniqlang.',
    exchangeAdvice: 'Almashinuvga nomzod ko‘rsatish va kreditlarni tan olish tartibini ikkala universitetdan so‘rang.',
    degreeAdvice: 'Dastur hujjatlari, muddatlari va til talablarini tekshiring.',
    residenceAdvice: 'Fuqarolik va yashash joyingizga oid kirish hamda yashash qoidalarini rasmiy idoralardan tekshiring.',
    links: 'NAWA tan olish qoidalari', pdf: 'O‘zbekiston bo‘yicha qo‘llanma', limit: 'Ro‘yxat qabul yoki viza huquqini belgilamaydi.',
  },
};

export default function PolandPlanningChecklist({ answers, language = 'en' }) {
  const c = copy[language] || copy.en;
  const [credential, setCredential] = useState('auto');
  const [citizenship, setCitizenship] = useState('unset');
  const [residence, setResidence] = useState('unset');
  const [purpose, setPurpose] = useState('unset');
  const resolved = credential === 'auto'
    ? answers?.schoolCountry === 'Uzbekistan' && answers?.credential === 'certificate_complete_general_secondary' ? 'ordinary' : 'unknown'
    : credential;
  const select = (label, value, change, options) => <label className="block my-3">{label}
    <select className="block w-full rounded border p-2" value={value} onChange={event => change(event.target.value)}>
      {options.map(key => <option key={key} value={key}>{c[key]}</option>)}
    </select>
  </label>;
  const questions = {
    en: ['Ask which fee category applies to an EU/EEA citizen.', 'Check the non-EU fee and whether your status qualifies for a waiver.', 'Ask whether proof of EU/EEA residence is needed.', 'Ask which documents you can submit from abroad.'],
    ru: ['Уточните тариф для граждан ЕС или ЕЭЗ.', 'Уточните тариф для иностранцев вне ЕС и возможные льготы.', 'Уточните, понадобится ли подтверждение проживания в ЕС или ЕЭЗ.', 'Спросите, какие документы можно подать дистанционно из-за рубежа.'],
    uz: ['YI yoki YIH fuqarolari uchun to‘lovni aniqlang.', 'YI tashqarisidagi fuqarolar uchun to‘lov va imtiyozlarni tekshiring.', 'YI yoki YIH hududida yashashni tasdiqlash kerakligini so‘rang.', 'Qaysi hujjatlarni chet eldan yuborish mumkinligini so‘rang.'],
  }[language] || [];
  return <details className="my-4 rounded-xl border p-4">
    <summary className="cursor-pointer font-semibold">{c.title}</summary>
    <p className="my-3">{c.intro}</p>
    {select(c.credential, credential, setCredential, ['auto', 'ordinary', 'ib', 'eb', 'unknown'])}
    {select(c.citizenship, citizenship, setCitizenship, ['unset', 'eu', 'other'])}
    {select(c.residence, residence, setResidence, ['unset', 'eu', 'other'])}
    {select(c.purpose, purpose, setPurpose, ['unset', 'degree', 'exchange'])}
    <ul className="list-disc pl-5 space-y-2">
      <li>{c[resolved + 'Advice']}</li>
      {purpose !== 'unset' && <li>{purpose === 'exchange' ? c.exchangeAdvice : c.degreeAdvice}</li>}
      {citizenship !== 'unset' && <li>{questions[citizenship === 'eu' ? 0 : 1]}</li>}
      {residence !== 'unset' && <li>{questions[residence === 'eu' ? 2 : 3]}</li>}
      {(citizenship !== 'unset' || residence !== 'unset') && <li>{c.residenceAdvice}</li>}
    </ul>
    <p className="my-3">{c.limit}</p>
    <p><a className="underline" href="https://nawa.gov.pl/en/recognition/how-to-obtain-a-recognition-statement/secondary-school-certificate/">{c.links}</a></p>
    <p><a className="underline" href="https://www.nawa.gov.pl/images/OPRACOWANIA-2025/Uzbekistan_1.pdf#page=4">{c.pdf}</a></p>
  </details>;
}
