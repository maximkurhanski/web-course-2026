const moneyFormat = new Intl.NumberFormat('ru-BY', {
  style: 'currency',
  currency: 'BYN',
});

const dateFormat = new Intl.DateTimeFormat('ru-BY', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

export const money = (amount) => moneyFormat.format(amount);
export const dateLabel = (date) => dateFormat.format(new Date(`${date}T00:00:00Z`));
export const typeLabel = (type) => type === 'income' ? 'Доход' : 'Расход';
