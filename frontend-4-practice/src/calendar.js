"use strict";

const DAY_FORMAT = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long",
});
export const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

export function buildCalendarGrid(year, month) {
  const mondayOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: dayCount }, (_, i) => new Date(Date.UTC(year, month, i + 1))),
  ];
}

export function formatDay(date) {
  const label = DAY_FORMAT.format(date);
  return label[0].toUpperCase() + label.slice(1);
}
