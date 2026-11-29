const DETAILS = [
  ["Мастер", "Артём Волков"],
  ["Услуга", "Мужская стрижка · 45 мин"],
  ["Стоимость", "1 700 ₽"],
];

export default function BookingSummary() {
  return (
    <aside className="summary" aria-labelledby="summary-title">
      <h2 className="summary__heading" id="summary-title">Ваша запись</h2>
      <dl className="summary__list">
        {DETAILS.map(([label, value]) => (
          <div className="summary__item" key={label}>
            <dt className="summary__label">{label}</dt>
            <dd className="summary__value">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
