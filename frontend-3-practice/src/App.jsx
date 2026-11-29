import { useState } from "react";
import Calendar from "./Calendar.jsx";
import TimeSlots from "./TimeSlots.jsx";
import BookingBottomBar from "./BookingBottomBar.jsx";
import BookingSummary from "./BookingSummary.jsx";
import { getSlots, getToday } from "./calendar.js";

const PROTOTYPE = "https://www.figma.com/proto/av5nm4d862ylGGgQtu0TF5";
const STEPS = ["Мастер", "Услуга", "Дата и время", "Контакты", "Подтверждение"];

export default function App() {
  const [today] = useState(getToday);
  const [currentMonth, setCurrentMonth] = useState(today.getUTCMonth());
  const [currentYear, setCurrentYear] = useState(today.getUTCFullYear());
  const [selectedDay, setSelectedDay] = useState(() => today.getUTCDate() === 13
    ? new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 14))
    : today);
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState(() => getSlots(selectedDay));
  const [confirmed, setConfirmed] = useState(false);

  function handleMonthChange(delta) {
    const target = new Date(Date.UTC(currentYear, currentMonth + delta, 1));
    setCurrentMonth(target.getUTCMonth());
    setCurrentYear(target.getUTCFullYear());
    setSelectedDay(null);
    setSelectedTime(null);
    setSlots([]);
    setConfirmed(false);
  }

  function handleDaySelect(day) {
    if (day < today || day.getTime() === selectedDay?.getTime()) return;
    setSelectedDay(day);
    setSelectedTime(null);
    setSlots(getSlots(day));
    setConfirmed(false);
  }

  function handleTimeSelect(time) {
    setSelectedTime(time);
    setConfirmed(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (selectedDay && selectedTime) setConfirmed(true);
  }

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner container">
          <div className="brand" aria-label="КОНТУР — барбершоп">
            <strong className="brand__name">КОНТУР</strong>
            <span className="brand__type">БАРБЕРШОП</span>
          </div>
          <a className="home-link" href={`${PROTOTYPE}?node-id=1-14`}>На главную</a>
        </div>
      </header>

      <main className="booking container">
        <p className="booking__eyebrow">Онлайн-запись <span aria-hidden="true">/</span> шаг 3 из 5</p>
        <nav className="progress" aria-label="Этапы записи">
          <ol className="progress__list">
            {STEPS.map((step, index) => (
              <li
                key={step}
                className={`progress__step${index < 2 ? " progress__step--done" : index === 2 ? " progress__step--current" : ""}`}
                aria-current={index === 2 ? "step" : undefined}
              >
                <span className="progress__number">{String(index + 1).padStart(2, "0")}</span> {step}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="booking__title">Выберите дату и время</h1>
        <p className="booking__subtitle">Указано местное время Екатеринбурга.</p>

        <div className="booking__layout">
          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="booking-form__panels">
              <Calendar year={currentYear} month={currentMonth} today={today}
                selectedDay={selectedDay} onDaySelect={handleDaySelect} onMonthChange={handleMonthChange} />
              <TimeSlots day={selectedDay} slots={slots}
                selectedTime={selectedTime} onTimeSelect={handleTimeSelect} />
            </div>
            <BookingBottomBar day={selectedDay} time={selectedTime} confirmed={confirmed}
              backHref={`${PROTOTYPE}?node-id=1-114`} />
          </form>
          <BookingSummary />
        </div>
      </main>
    </>
  );
}
