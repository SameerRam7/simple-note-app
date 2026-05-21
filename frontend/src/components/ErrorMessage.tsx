interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="error-banner" role="alert">
      <span className="error-icon">⚠️</span>
      <div className="error-body">
        <div className="error-title">Something went wrong</div>
        <div className="error-message">{message}</div>
        {onRetry && (
          <div className="error-retry">
            <button className="btn btn-secondary btn-sm" onClick={onRetry}>
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
