import { formatDay } from "./calendar.js";

export default function BookingBottomBar({ day, time, confirmed, backHref }) {
  const selection = day
    ? `${formatDay(day)} ${day.getUTCFullYear()} • ${time ?? "время не выбрано"}`
    : "Дата и время не выбраны";

  return (
    <>
      <div className="booking-form__actions">
        <a className="action action--secondary" href={backHref}>Назад</a>
        <div className="booking-form__next">
          <p className="booking-form__selection" aria-live="polite">{selection}</p>
          <button className="action action--primary" type="submit" disabled={!time}>Далее</button>
        </div>
      </div>
      {confirmed && <p className="booking-form__notice" role="status">Дата и время выбраны. {selection}</p>}
    </>
  );
}
