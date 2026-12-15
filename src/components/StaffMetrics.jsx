export default function StaffMetrics({ stats }) {
  return (
    <dl className="staff-statistics" aria-label="Case statistics">
      {stats.map(({ key, label, value }) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd>{value == null ? '–' : String(value).padStart(2, '0')}</dd>
        </div>
      ))}
    </dl>
  );
}
