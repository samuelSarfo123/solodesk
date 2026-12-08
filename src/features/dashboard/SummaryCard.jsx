export default function SummaryCard({
  title,
  value,
  description,
  icon,
}) {
  return (
    <div className="summary-card">
      <div className="summary-card-heading">
        <p>{title}</p>

        {icon && (
          <span className="summary-card-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <p className="summary-card-value">{value}</p>

      {description && (
        <p className="summary-card-description">
          {description}
        </p>
      )}
    </div>
  );
}