"use strict";

const TIME_ZONE = "Asia/Yekaterinburg";
const TODAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "numeric", day: "numeric",
});
const DAY_FORMAT = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long",
});
const MONTH_NAMES = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];
const TIMES = ["10:00", "11:15", "12:30", "14:00", "16:15", "18:30"];

function getToday() {
  const parts = Object.fromEntries(
    TODAY_FORMAT.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
}

function buildCalendarGrid(year, month) {
  const mondayOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return [
    ...Array(mondayOffset).fill(null),
    ...Array.from({ length: dayCount }, (_, i) => new Date(Date.UTC(year, month, i + 1))),
  ];
}

function getSlots(date) {
  const day = date.getUTCDate();
  const busy = day === 13 ? TIMES : day % 2 === 0 ? ["11:15", "16:15"] : ["10:00", "18:30"];
  return TIMES.map((time) => ({ time, available: !busy.includes(time) }));
}

function formatDay(date) {
  const label = DAY_FORMAT.format(date);
  return label[0].toUpperCase() + label.slice(1);
}

function init() {
  const today = getToday();
  const defaultDay = today.getUTCDate() === 13
    ? new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 14))
    : today;
  const state = {
    month: new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)),
    day: defaultDay,
    time: null,
  };

  const form = document.querySelector("#booking-form");
  const days = document.querySelector("#calendar-days");
  const slots = document.querySelector("#slot-grid");
  const slotDate = document.querySelector("#slot-date");
  const slotMessage = document.querySelector("#slot-message");
  const monthTitle = document.querySelector("#month-title");
  const selection = document.querySelector("#selection");
  const next = document.querySelector("#continue");
  const notice = document.querySelector("#continue-notice");

  function renderCalendar() {
    const year = state.month.getUTCFullYear();
    const month = state.month.getUTCMonth();
    monthTitle.textContent = MONTH_NAMES[month] + " " + year;
    days.innerHTML = buildCalendarGrid(year, month).map((date) => {
      if (!date) return '<span aria-hidden="true"></span>';
      const day = date.getUTCDate();
      const selected = date.getTime() === state.day?.getTime();
      return `<button type="button" class="day__number day__button" data-day="${day}" aria-label="${formatDay(date)} ${year}" aria-pressed="${selected}" ${date < today ? "disabled" : ""}>${day}</button>`;
    }).join("");
  }

  function renderTimeSlots() {
    slotDate.textContent = state.day ? formatDay(state.day) : "Доступное время";
    const options = state.day ? getSlots(state.day) : [];
    const hasAvailability = options.some((option) => option.available);
    slotMessage.hidden = hasAvailability;
    slotMessage.textContent = state.day
      ? "Свободных слотов нет. Выберите другую дату."
      : "Выберите дату в календаре.";
    slots.innerHTML = hasAvailability ? options.map(({ time, available }) => {
      const extraClass = available ? "" : " slot__option--busy";
      const label = available ? time : time + ", занято";
      return `<button type="button" class="slot__option${extraClass}" data-time="${time}" aria-label="${label}" aria-pressed="${time === state.time}" ${available ? "" : "disabled"}>${time}</button>`;
    }).join("") : "";
  }

  function updateBottomBar() {
    selection.textContent = state.day
      ? `${formatDay(state.day)} ${state.day.getUTCFullYear()} • ${state.time ?? "время не выбрано"}`
      : "Дата и время не выбраны";
    next.disabled = !state.time;
    notice.hidden = true;
  }

  function render() {
    renderCalendar();
    renderTimeSlots();
    updateBottomBar();
  }

  function changeMonth(delta) {
    state.month = new Date(Date.UTC(state.month.getUTCFullYear(), state.month.getUTCMonth() + delta, 1));
    state.day = null;
    state.time = null;
    render();
  }

  // Делегирование сохраняет обработчики при замене содержимого сеток.
  days.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-day]");
    if (!button || button.disabled) return;
    const day = Number(button.dataset.day);
    const date = new Date(Date.UTC(state.month.getUTCFullYear(), state.month.getUTCMonth(), day));
    if (date < today || date.getTime() === state.day?.getTime()) return;
    state.day = date;
    state.time = null;
    render();
    days.querySelector(`[data-day="${day}"]`).focus();
  });

  slots.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-time]");
    if (!button || button.disabled) return;
    state.time = button.dataset.time;
    renderTimeSlots();
    updateBottomBar();
    slots.querySelector(`[data-time="${state.time}"]`).focus();
  });

  document.querySelector("#prev-month").addEventListener("click", () => changeMonth(-1));
  document.querySelector("#next-month").addEventListener("click", () => changeMonth(1));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.day || !state.time) return;
    notice.textContent = "Дата и время выбраны. " + selection.textContent;
    notice.hidden = false;
  });

  render();
}

document.addEventListener("DOMContentLoaded", init);
