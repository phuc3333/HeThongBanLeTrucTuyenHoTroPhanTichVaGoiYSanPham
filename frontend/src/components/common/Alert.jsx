import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

function Alert({
  type = "info",
  title,
  children,
  onClose,
  className = "",
}) {
  const styles = {
    success: {
      wrapper: "border-green-200 bg-green-50 text-green-800",
      icon: "text-green-600",
      Icon: CheckCircle,
    },
    error: {
      wrapper: "border-red-200 bg-red-50 text-red-800",
      icon: "text-red-600",
      Icon: AlertCircle,
    },
    info: {
      wrapper: "border-orange-200 bg-orange-50 text-stone-800",
      icon: "text-orange-800",
      Icon: Info,
    },
  };

  const current = styles[type] || styles.info;
  const Icon = current.Icon;

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border p-4 ${current.wrapper} ${className}`}
    >
      <Icon size={20} className={`mt-0.5 shrink-0 ${current.icon}`} />

      <div className="min-w-0 flex-1">
        {title && <p className="mb-1 text-sm font-semibold">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="rounded p-1 opacity-70 hover:bg-black/5 hover:opacity-100"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default Alert;

