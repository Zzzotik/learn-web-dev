import { buildCalendarGrid, formatDay, MONTH_NAMES } from "./calendar.js";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function Calendar({ year, month, today, selectedDay, onDaySelect, onMonthChange }) {
  return (
    <fieldset className="panel calendar">
      <legend className="sr-only">Дата визита</legend>
      <div className="calendar__header">
        <h2 className="panel__heading" id="month-title" aria-live="polite">{MONTH_NAMES[month]} {year}</h2>
        <div className="calendar__navigation" role="group" aria-label="Переключение месяца">
          <button type="button" id="prev-month" aria-label="Предыдущий месяц" onClick={() => onMonthChange(-1)}>‹</button>
          <button type="button" id="next-month" aria-label="Следующий месяц" onClick={() => onMonthChange(1)}>›</button>
        </div>
      </div>
      <div className="calendar__grid">
        {WEEKDAYS.map((day) => <span className="calendar__weekday" key={day}>{day}</span>)}
      </div>
      <div className="calendar__grid" id="calendar-days" aria-label="Дни месяца">
        {buildCalendarGrid(year, month).map((date, index) => date ? (
          <button
            className="day__number day__button"
            key={date.getTime()}
            type="button"
            disabled={date < today}
            aria-label={`${formatDay(date)} ${year}`}
            aria-pressed={date.getTime() === selectedDay?.getTime()}
            onClick={() => onDaySelect(date)}
          >
            {date.getUTCDate()}
          </button>
        ) : <span key={`padding-${index}`} aria-hidden="true" />)}
      </div>
    </fieldset>
  );
}
