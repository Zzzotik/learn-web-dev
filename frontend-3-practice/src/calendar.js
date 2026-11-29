"use strict";

const TIME_ZONE = "Asia/Yekaterinburg";
const TODAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "numeric", day: "numeric",
});
const DAY_FORMAT = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long",
});
export const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
const TIMES = ["10:00", "11:15", "12:30", "14:00", "16:15", "18:30"];

export function getToday() {
  const parts = Object.fromEntries(
    TODAY_FORMAT.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
}

export function buildCalendarGrid(year, month) {
  const mondayOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: dayCount }, (_, i) => new Date(Date.UTC(year, month, i + 1))),
  ];
}

export function getSlots(date) {
  const day = date.getUTCDate();
  const busy = day === 13 ? TIMES : day % 2 === 0 ? ["11:15", "16:15"] : ["10:00", "18:30"];
  return TIMES.map((time) => ({ time, available: !busy.includes(time) }));
}

export function formatDay(date) {
  const label = DAY_FORMAT.format(date);
  return label[0].toUpperCase() + label.slice(1);
}

