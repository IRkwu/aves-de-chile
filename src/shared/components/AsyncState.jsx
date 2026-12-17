export function LoadingSkeleton({ message = 'Cargando aves…', count = 8 }) {
  return (
    <div role="status">
      <p className="visually-hidden">{message}</p>
      <div className="skeleton-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div className="skeleton-card" key={index} />
        ))}
      </div>
    </div>
  );
}

export function FailureState({ title, detail, retryLabel = 'Reintentar', onRetry, extraAction = null }) {
  return (
    <div className="state-surface" role="alert">
      <h3>{title}</h3>
      {detail && <p>{detail}</p>}
      <div className="state-actions">
        {onRetry && (
          <button type="button" onClick={onRetry}>
            {retryLabel}
          </button>
        )}
        {extraAction}
      </div>
    </div>
  );
}

export function EmptyState({ title, detail, action = null }) {
  return (
    <div className="state-surface" role="status">
      <h3>{title}</h3>
      {detail && <p>{detail}</p>}
      {action && <div className="state-actions">{action}</div>}
    </div>
  );
}