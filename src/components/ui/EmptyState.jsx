export function EmptyState({ title, description, label = 'CONTENT SLOT' }) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-label">{label}</span>
      <h3 className="type-h3">{title}</h3>
      <p className="type-body">{description}</p>
    </div>
  );
}
