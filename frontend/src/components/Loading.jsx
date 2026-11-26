function Loading({ noiDung = "Đang tải dữ liệu..." }) {
  return (
    <div className="flex min-h-40 items-center justify-center">
      <div className="flex items-center gap-3 text-gray-600">
        <div className="h-6 w-6 animate-spin rounded-full border-4 border-gray-200 border-t-orange-800" />
        <span>{noiDung}</span>
      </div>
    </div>
  );
}

export default Loading;
