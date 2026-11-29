import { useEffect, useState } from "react";
import Calendar from "./Calendar.jsx";
import TimeSlots from "./TimeSlots.jsx";
import BookingBottomBar from "./BookingBottomBar.jsx";
import BookingSummary from "./BookingSummary.jsx";
import { fetchSlots, fetchToday } from "./api.js";

const PROTOTYPE = "https://www.figma.com/proto/av5nm4d862ylGGgQtu0TF5";
const STEPS = ["Мастер", "Услуга", "Дата и время", "Контакты", "Подтверждение"];

export default function App() {
  const [today, setToday] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadToday() {
      try {
        const { year, month, day } = await fetchToday();
        if (active) setToday(new Date(Date.UTC(year, month, day)));
      } catch {
        if (active) setError(true);
      }
    }

    loadToday();
    return () => { active = false; };
  }, [attempt]);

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
      {today ? <Booking today={today} /> : (
        <main className="booking container">
          <h1 className="booking__title">Выберите дату и время</h1>
          {error ? (
            <div className="panel booking__status">
              <p role="alert">Не удалось загрузить календарь.</p>
              <button type="button" className="action action--secondary" onClick={() => {
                setError(false);
                setAttempt((value) => value + 1);
              }}>Повторить</button>
            </div>
          ) : <p className="booking__status" role="status">Загрузка…</p>}
        </main>
      )}
    </>
  );
}

function Booking({ today }) {
  const [currentMonth, setCurrentMonth] = useState(today.getUTCMonth());
  const [currentYear, setCurrentYear] = useState(today.getUTCFullYear());
  const [selectedDay, setSelectedDay] = useState(today);
  const [selectedTime, setSelectedTime] = useState(null);
  const [slotResult, setSlotResult] = useState(null);
  const [slotAttempt, setSlotAttempt] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const result = slotResult?.day === selectedDay && slotResult?.attempt === slotAttempt
    ? slotResult
    : null;

  useEffect(() => {
    if (!selectedDay) return;
    let active = true;

    async function loadSlots() {
      const requested = {
        day: selectedDay.getUTCDate(),
        month: selectedDay.getUTCMonth(),
        year: selectedDay.getUTCFullYear(),
      };
      try {
        const { date, slots } = await fetchSlots(requested);
        if (!active) return;
        if (date.day !== requested.day || date.month !== requested.month || date.year !== requested.year) {
          throw new Error("Ответ сервера относится к другой дате");
        }
        setSlotResult({ day: selectedDay, attempt: slotAttempt, slots });
      } catch {
        if (active) setSlotResult({ day: selectedDay, attempt: slotAttempt, error: true });
      }
    }

    loadSlots();
    return () => { active = false; };
  }, [selectedDay, slotAttempt]);

  function handleMonthChange(delta) {
    const target = new Date(Date.UTC(currentYear, currentMonth + delta, 1));
    setCurrentMonth(target.getUTCMonth());
    setCurrentYear(target.getUTCFullYear());
    setSelectedDay(null);
    setSelectedTime(null);
    setConfirmed(false);
  }

  function handleDaySelect(day) {
    if (day < today || day.getTime() === selectedDay?.getTime()) return;
    setSelectedDay(day);
    setSelectedTime(null);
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
            <TimeSlots day={selectedDay} slots={result?.slots ?? []}
              loading={Boolean(selectedDay && !result)} error={result?.error}
              onRetry={() => setSlotAttempt((value) => value + 1)}
              selectedTime={selectedTime} onTimeSelect={handleTimeSelect} />
          </div>
          <BookingBottomBar day={selectedDay} time={selectedTime} confirmed={confirmed}
            backHref={`${PROTOTYPE}?node-id=1-114`} />
        </form>
        <BookingSummary />
      </div>
    </main>
  );
}
