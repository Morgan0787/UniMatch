// Editorial evidence only. These historical fees must never become eligibility rules.
const wut = 'https://www.students.pw.edu.pl/index.php/';
const agh = 'https://www.international.agh.edu.pl/en/studies/';
const pwr = 'https://rekrutacja.pwr.edu.pl/en/for-foreigners/fee-paying-basis-of-studies-and-scholarship-holders/admission/bachelor-studies/';
const lodz = 'https://apply.p.lodz.pl/en/enrollment/enroll/';
const link = (label, href) => ({ label, href });

const evidence = {
  'oc90-032': {
    title: 'Warsaw University of Technology',
    fee: link('€5,520', 'https://new.students.pw.edu.pl/Studies-Offer/B.Sc.-offer'),
    english: link('IELTS Academic 6.0', wut + 'Resources/Application-Glossary/English-Proficiency'),
    timing: link('Apply from early May to mid-July 2027 (provisional)', wut + 'How-to-Apply/Admission-to-B.Sc'),
    note: 'Choose Computer Science at Electronics and Information Technology (8 semesters). Computer Science and Information Systems has a different fee. Allow time for the online interview.',
  },
  'oc90-033': {
    title: 'AGH University of Krakow',
    fee: link('€3,000', agh + 'education-offer-bachelor-studies'),
    english: link('IELTS 5.5', agh + 'recruitment/required-documents-bachelor'),
    timing: link('Applications open in June 2027. Look for the calendar in May.', agh + 'recruitment/deadlines-bachelor-studies'),
    note: 'Computer Science runs for 7 semesters. The separate Embedded Systems programme has a different price.',
  },
  'oc90-035': {
    title: 'Wrocław University of Science and Technology',
    fee: link('8,900 PLN', pwr),
    english: link('IELTS 5.5', pwr),
    timing: link('Check exam details in late April or early May 2027.', pwr),
    note: 'Applied Computer Science. In 2026/27 international applicants took an online mathematics and logic exam. The 2027 exam date is still pending.',
  },
  'oc90-038': {
    title: 'Lodz University of Technology',
    fee: link('9,000 PLN', lodz + 'fees-and-scholarships'),
    english: link('IELTS 6.0 plus an English entrance exam', lodz + 'language-requirements'),
    timing: link('Check the calendar for 2027 dates.', lodz + 'deadlines'),
    note: 'Computer Science (in English). The published rules require at least 60% on the advanced English exam even if you have a language certificate.',
  },
};

export function polishAdmissions(selected) {
  const rows = selected.flatMap(({ institution, programme }) => {
    const entry = evidence[institution.slug];
    if (!entry || !/^(Applied )?Computer Science( \(in English\))?$/i.test(programme.name)) return [];
    return [{ cells: [entry.title, entry.fee, entry.english, entry.timing], note: entry.note }];
  });
  if (!rows.length) return [];
  return [{
    heading: 'Planning for October 2027',
    paragraphs: ['The fees below are 2026/27 references for fee-paying students from outside the EU. Each covers one semester. Confirm your 2027/28 rate before budgeting. The IELTS scores are one way to document English under published rules. Check the linked requirements for your intake.'],
    table: { layout: 'cards', columns: ['University', '2026/27 per semester', 'English', 'Next step'], rows },
    note: 'Official admissions pages checked 19 December 2026. An expected publication date is not an application deadline.',
  }, {
    heading: 'Applying with a school certificate from Uzbekistan',
    paragraphs: ['For a standard Uzbek secondary school certificate, start by requesting an individual recognition statement from NAWA. If you hold an IB diploma or already have a recognition decision, check the exemptions first. Your school qualification determines this step, even if you live elsewhere.'],
    links: [
      link('NAWA guide to Uzbek qualifications (Polish, page 4)', 'https://www.nawa.gov.pl/images/OPRACOWANIA-2025/Uzbekistan_1.pdf#page=4'),
      link('Request a statement or check exemptions', 'https://nawa.gov.pl/en/recognition/how-to-obtain-a-recognition-statement/secondary-school-certificate/'),
      link('Check the AGH mathematics exam and exemptions', agh + 'recruitment/recruitment-rules-bachelor'),
      link('Check which entrance exams apply in Łódź', lodz + 'exams'),
    ],
  }];
}
