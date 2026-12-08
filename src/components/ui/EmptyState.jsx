
export default function EmptyState({ title, description, icon, action }){
  return(
    <div className="empty-state">
      {icon && (
        <span className="empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      )}

      <h2 className="empty-state-title">{title}</h2>

      {description && (
        <p className="empty-state-description">
          {description}
        </p>
      )}

      {action && (
        <div className="empty-state-action">
          {action}
        </div>
      )}
    </div>
  )
}