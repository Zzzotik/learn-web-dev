import { formatDay } from "./calendar.js";

export default function TimeSlots({ day, slots, selectedTime, onTimeSelect }) {
  const hasAvailability = slots.some((slot) => slot.available);

  return (
    <fieldset className="panel slots">
      <legend className="sr-only">Время визита</legend>
      <h2 className="panel__heading slots__date">{day ? formatDay(day) : "Доступное время"}</h2>
      {hasAvailability ? (
        <div className="slots__grid" aria-label="Интервалы записи">
          {slots.map(({ time, available }) => (
            <button
              key={time}
              type="button"
              className={`slot__option${available ? "" : " slot__option--busy"}`}
              disabled={!available}
              aria-label={available ? time : `${time}, занято`}
              aria-pressed={time === selectedTime}
              onClick={() => onTimeSelect(time)}
            >
              {time}
            </button>
          ))}
        </div>
      ) : (
        <p className="slots__message" role="status">
          {day ? "Свободных слотов нет. Выберите другую дату." : "Выберите дату в календаре."}
        </p>
      )}
    </fieldset>
  );
}
