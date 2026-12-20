const COPY = {
  en: {
    budgetLimit: 'Annual tuition limit',
    budgetHint: 'Annual tuition. The filter compares prices in USD. University price ranges are estimates. The entire range must fit.',
    clearBudget: 'Clear tuition limit',
    budgetReasons: {
      noProgramme: 'Programme tuition is unknown.',
      unconfirmedTuition: 'Current tuition for this programme needs confirmation.',
      nonAnnualTuition: 'A comparable annual tuition amount is unavailable.',
      unavailableExchangeRate: 'An exchange rate for this currency is unavailable.',
    },
    mainUniversity: 'Main university', programmeCampus: 'Programme campus', unknownCampus: 'Campus location unconfirmed',
  },
  ru: {
    budgetLimit: 'Лимит платы за обучение в год',
    budgetHint: 'Стоимость за год. Фильтр сравнивает цены в USD. Для вузов с ориентировочной ценой учитываем верхнюю границу диапазона.',
    clearBudget: 'Сбросить лимит платы за обучение',
    budgetReasons: {
      noProgramme: 'Плата за обучение по программе неизвестна.',
      unconfirmedTuition: 'Актуальную плату за обучение по этой программе нужно уточнить.',
      nonAnnualTuition: 'Нет сопоставимой суммы платы за обучение за год.',
      unavailableExchangeRate: 'Для этой валюты нет справочного курса.',
    },
    mainUniversity: 'Головной вуз', programmeCampus: 'Кампус программы', unknownCampus: 'Местонахождение кампуса не подтверждено',
  },
  uz: {
    budgetLimit: 'Yillik o‘qish haqi chegarasi',
    budgetHint: 'Yillik o‘qish haqi. Filtr narxlarni USDda solishtiradi. Taxminiy narxning yuqori chegarasi ham byudjetga mos bo‘lishi kerak.',
    clearBudget: 'O‘qish haqi chegarasini olib tashlash',
    budgetReasons: {
      noProgramme: 'Dastur uchun o‘qish haqi noma’lum.',
      unconfirmedTuition: 'Bu dastur uchun amaldagi o‘qish haqini aniqlashtirish kerak.',
      nonAnnualTuition: 'Solishtirish uchun yillik o‘qish haqi ko‘rsatilmagan.',
      unavailableExchangeRate: 'Bu valyuta uchun ma’lumotnoma kursi mavjud emas.',
    },
    mainUniversity: 'Bosh universitet', programmeCampus: 'Dastur kampusi', unknownCampus: 'Kampus joylashuvi tasdiqlanmagan',
  },
};

export function catalogSearchCopy(language) {
  return COPY[language] || COPY.en;
}
