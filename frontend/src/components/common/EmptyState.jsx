import { PackageOpen } from "lucide-react";

function EmptyState({
  title = "Chưa có dữ liệu",
  description = "Hiện chưa có dữ liệu để hiển thị.",
  icon: Icon = PackageOpen,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        <Icon size={28} />
      </div>

      <h3 className="text-base font-semibold text-gray-800">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-gray-500">
        {description}
      </p>

      {action && (
        <div className="mt-5">
          {action}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
