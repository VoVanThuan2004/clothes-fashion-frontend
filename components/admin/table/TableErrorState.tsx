type TableErrorStateProps = {
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function TableErrorState({
  message = "Không thể tải dữ liệu.",
  retryLabel = "Thử lại",
  onRetry,
}: TableErrorStateProps) {
  return (
    <div className="mt-5 rounded-2xl bg-red-50 p-5 text-sm text-red-700">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 font-medium underline">
          {retryLabel}
        </button>
      )}
    </div>
  );
}
