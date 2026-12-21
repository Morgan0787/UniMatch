-- Reviewed public facts only. Pin the previous revision to avoid overwriting other edits.
with previous as (
  select id, admission_requirements as doc, admission_requirements->'unimatch_catalog_v1' as cat
  from public.universities where id = 'd2241d74-4432-4d67-bfdb-8db6f7dc4324' and
    admission_requirements#>>'{unimatch_catalog_v1,revision}' = '91a51f7e8303d52247f1cc481a708728d35f9e2870e1ec3da2e9921c5cd2d101' and
    admission_requirements#>>'{unimatch_catalog_v1,programmes,0,id}' = 'hu-debrecen-computer-science-engineering'
), revised as (
  select id, doc, jsonb_set(jsonb_set(cat, '{sources}', (cat->'sources') || $sources${
  "hu-university-of-debrecen-mr05-fee-season": {
    "key": "hu-university-of-debrecen-mr05-fee-season",
    "url": "https://edu.unideb.hu/p/tuition-fee-application-entrance-fee",
    "scope": "2027/28 English bachelor programmes. Computer Science Engineering, self-financed annual tuition and separate application and entrance exam fees.",
    "title": "Debrecen: published fee season",
    "checkedAt": "2026-12-21"
  },
  "hu-university-of-debrecen-mr05-programme": {
    "key": "hu-university-of-debrecen-mr05-programme",
    "url": "https://edu.unideb.hu/p/computer-science-engineering-bsc",
    "scope": "September-only BSc, mathematics and physics exams, English placement and IELTS reference. June date has no year.",
    "title": "Debrecen: Computer Science Engineering BSc",
    "checkedAt": "2026-12-21"
  },
  "hu-university-of-debrecen-mr05-admission": {
    "key": "hu-university-of-debrecen-mr05-admission",
    "url": "https://edu.unideb.hu/p/application-and-admission",
    "scope": "15 May 2027 for the September 2027 intake. Confirm the conflict with the course page.",
    "title": "Debrecen: university-wide admission dates",
    "checkedAt": "2026-12-21"
  }
}$sources$::jsonb),
    '{programmes,0}', (cat#>'{programmes,0}') || $facts${
  "tuition": {
    "scope": {
      "route": null,
      "credential": null,
      "intakeYear": 2027,
      "programmeId": "hu-debrecen-computer-science-engineering",
      "schoolCountry": null,
      "studentCategory": "self_financed"
    },
    "value": {
      "label": "Self-funded Computer Science Engineering BSc",
      "amount": 7000,
      "period": "year",
      "feeYear": "2027/28",
      "currency": "USD",
      "excludedFees": [
        "application fee",
        "entrance examination fee",
        "living costs",
        "travel"
      ],
      "includedFees": [
        "tuition",
        "health insurance",
        "medical checkup",
        "student card"
      ]
    },
    "season": "2027/28",
    "status": "current_verified",
    "sourceIds": [
      "hu-university-of-debrecen-mr05-programme",
      "hu-university-of-debrecen-mr05-fee-season"
    ],
    "historical": null,
    "noticeCode": null,
    "applicability": "confirmed"
  },
  "deadline": {
    "scope": {
      "route": null,
      "credential": null,
      "intakeYear": null,
      "programmeId": "hu-debrecen-computer-science-engineering",
      "schoolCountry": null,
      "studentCategory": "self_financed"
    },
    "value": {
      "date": null,
      "entries": [
        {
          "date": "2027-05-15",
          "timezone": "Europe/Budapest",
          "time": null,
          "monthDay": null,
          "label": "September 2027 admissions page"
        },
        {
          "date": null,
          "time": null,
          "label": "Programme page, year unspecified",
          "monthDay": "06-15",
          "timezone": "Europe/Budapest"
        }
      ],
      "timezone": "Europe/Budapest"
    },
    "season": null,
    "status": "published_unconfirmed",
    "sourceIds": [
      "hu-university-of-debrecen-mr05-programme",
      "hu-university-of-debrecen-mr05-admission"
    ],
    "historical": null,
    "noticeCode": "unconfirmed",
    "applicability": "unconfirmed"
  },
  "publicNotes": [
    {
      "scope": {
        "route": "direct",
        "credential": null,
        "intakeYear": null,
        "programmeId": "hu-debrecen-computer-science-engineering",
        "evidenceScope": "Current programme rules; historical brochures' IELTS5.5 not reused.",
        "schoolCountry": null,
        "studentCategory": null,
        "evidenceCheckedAt": "2026-10-17"
      },
      "value": "You need a high school certificate. The university lists an English placement test and oral entrance exam, plus written and oral exams in mathematics and physics. Check recognition of your certificate before applying.",
      "season": null,
      "status": "published_unconfirmed",
      "sourceIds": [
        "deb-program"
      ],
      "historical": null,
      "noticeCode": null,
      "applicability": "unconfirmed"
    },
    {
      "scope": {
        "route": null,
        "credential": null,
        "intakeYear": null,
        "programmeId": "hu-debrecen-computer-science-engineering",
        "schoolCountry": null,
        "studentCategory": null
      },
      "value": "The 2027/28 tuition fee includes health insurance, a medical check and a student card. Allow $150 for applying and $350 for the entrance exam. Applicants from Bangladesh should check the deposit requirement before requesting visa documents.",
      "season": null,
      "status": "published_unconfirmed",
      "sourceIds": [
        "hu-university-of-debrecen-mr05-programme",
        "hu-university-of-debrecen-mr05-fee-season",
        "hu-university-of-debrecen-mr05-admission"
      ],
      "historical": null,
      "noticeCode": "unconfirmed",
      "applicability": "unconfirmed"
    },
    {
      "scope": {
        "route": null,
        "credential": null,
        "intakeYear": 2027,
        "programmeId": "hu-debrecen-computer-science-engineering",
        "schoolCountry": null,
        "studentCategory": null
      },
      "value": "For September 2027, the central admissions office lists 15 May 2027. The programme lists 15 June without a year. Plan around the earlier date and ask admissions to confirm the deadline in writing. The programme lists IELTS 5.5 as an English reference. Check the placement test and oral exam requirements separately.",
      "season": "2027",
      "status": "published_unconfirmed",
      "sourceIds": [
        "hu-university-of-debrecen-mr05-admission",
        "hu-university-of-debrecen-mr05-programme"
      ],
      "historical": null,
      "noticeCode": "unconfirmed",
      "applicability": "unconfirmed"
    },
    {
      "scope": {
        "route": null,
        "credential": null,
        "intakeYear": 2027,
        "programmeId": "hu-debrecen-computer-science-engineering",
        "schoolCountry": null,
        "studentCategory": null
      },
      "value": "Scholarship: Debrecen publishes a 2027/28 Stipendium Hungaricum route. Apply through the scholarship system and check whether your sending partner lists this programme; the stipend is a contribution toward expenses.",
      "season": "2027/28",
      "status": "published_unconfirmed",
      "sourceIds": [
        "admissions-2026-11-13-31f2a1cead194b67"
      ],
      "historical": null,
      "noticeCode": "unconfirmed",
      "applicability": "unconfirmed"
    }
  ]
}$facts$::jsonb) as updated
  from previous
)
update public.universities u
set admission_requirements = jsonb_set(u.admission_requirements, '{unimatch_catalog_v1}',
  jsonb_set(r.updated, '{revision}', to_jsonb(encode(sha256(convert_to((r.updated - 'revision')::text, 'UTF8')), 'hex'))))
from revised r
where u.id = r.id and u.admission_requirements = r.doc
returning u.id, u.admission_requirements#>>'{unimatch_catalog_v1,programmes,0,tuition,season}' as fee_year;
