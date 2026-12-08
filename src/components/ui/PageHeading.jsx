

export default function PageHeading({
  title,
  description,
  action,
}) {
  return (
    <div className="page-heading">
      <div className="page-heading-text">
        <h1>{title}</h1>

        {description && <p>{description}</p>}
      </div>

      {action && (
        <div className="page-heading-action">
          {action}
        </div>
      )}
    </div>
  );
}