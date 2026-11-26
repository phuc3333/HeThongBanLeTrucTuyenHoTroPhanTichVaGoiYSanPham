import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, LayoutGrid } from "lucide-react";

const SidebarDanhMuc = ({ danhMuc = [] }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentDanhMuc = searchParams.get("danhmuc");

  const handleSelectDanhMuc = (id) => {
    if (id) {
      navigate(`/?danhmuc=${id}`);
    } else {
      navigate("/");
    }
  };

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-24 lg:p-5">
      <div className="mb-3 hidden border-b border-slate-100 pb-4 lg:block">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-700">Khám phá</p>
        <h2 className="mt-1 text-lg font-extrabold text-slate-900">Danh mục</h2>
      </div>
      <nav aria-label="Lọc sản phẩm theo danh mục" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        <button
          type="button"
          onClick={() => handleSelectDanhMuc(null)}
          aria-current={!currentDanhMuc ? "page" : undefined}
          className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition lg:w-full ${
            !currentDanhMuc
              ? "bg-orange-700 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-orange-800"
          }`}
        >
          <LayoutGrid size={17} />
          <span className="flex-1">Tất cả sản phẩm</span>
          {!currentDanhMuc && <ArrowRight size={15} className="hidden lg:block" />}
        </button>

        {danhMuc.map((item) => {
          const isSelected = String(currentDanhMuc) === String(item.id);
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => handleSelectDanhMuc(item.id)}
              aria-current={isSelected ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition lg:w-full ${
                isSelected
                  ? "bg-orange-50 font-bold text-orange-800 ring-1 ring-orange-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-orange-800"
              }`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isSelected ? "bg-orange-600" : "bg-slate-300"}`} />
              <span className="flex-1">{item.tendanhmuc || item.ten}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default SidebarDanhMuc;
