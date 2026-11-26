import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import SidebarDanhMuc from "../components/SidebarDanhMuc";
import { ArrowRight, BadgeCheck, Clock3, PackageCheck, ShoppingCart, Sparkles, SlidersHorizontal, ChevronRight, ChevronLeft } from "lucide-react";
import { toast } from "react-hot-toast";

function TrangChu() {
  const SAN_PHAM_MOI_TRANG = 16;
  const [sanPham, setSanPham] = useState([]);
  const [sanPhamBanChay, setSanPhamBanChay] = useState([]);
  const [viTriBanChay, setViTriBanChay] = useState(0);
  const [danhMuc, setDanhMuc] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tongSoSanPham, setTongSoSanPham] = useState(0);
  const [tongSoTrang, setTongSoTrang] = useState(1);
  const [sapXep, setSapXep] = useState("moi_nhat");

  const [searchParams, setSearchParams] = useSearchParams();
  const danhMucDaChon = searchParams.get("danhmuc");
  const tuKhoa = searchParams.get("q");
  const trangHienTai = Math.max(1, Number(searchParams.get("page") || 1));

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axiosClient
      .get("danhmuc/")
      .then((res) => setDanhMuc(res.data.results || res.data))
      .catch((err) => console.error("Lỗi lấy danh mục:", err));
  }, []);

  useEffect(() => {
    axiosClient
      .get("sanpham/ban-chay/")
      .then((res) => setSanPhamBanChay(Array.isArray(res.data) ? res.data : res.data.results || []))
      .catch((err) => {
        console.error("Lỗi tải sản phẩm bán chạy:", err);
        setSanPhamBanChay([]);
      });
  }, []);

  useEffect(() => {
    setLoading(true);

    const apiParams = {};
    if (danhMucDaChon) apiParams.danhmuc = danhMucDaChon;
    if (tuKhoa) apiParams.q = tuKhoa;
    apiParams.page = trangHienTai;
    apiParams.sapxep = sapXep;

    axiosClient
      .get("sanpham/", { params: apiParams })
      .then((res) => {
        setSanPham(res.data.results || res.data);
        setTongSoSanPham(res.data.count ?? res.data.length ?? 0);
        setTongSoTrang(res.data.count ? Math.ceil(res.data.count / SAN_PHAM_MOI_TRANG) : 1);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi lấy sản phẩm:", err);
        setLoading(false);
      });
  }, [danhMucDaChon, tuKhoa, trangHienTai, sapXep]);

  const danhMucHienTai = danhMuc.find((dm) => String(dm.id) === String(danhMucDaChon));
  const dangLoc = Boolean(tuKhoa || danhMucDaChon);
  const sanPhamHienThi = sanPham;
  const sanPhamBanChayDangHien = Array.from(
    { length: Math.min(4, sanPhamBanChay.length) },
    (_, index) => sanPhamBanChay[(viTriBanChay + index) % sanPhamBanChay.length],
  );

  const doiTrang = (trangMoi) => {
    const params = new URLSearchParams(searchParams);
    if (trangMoi <= 1) params.delete("page");
    else params.set("page", String(trangMoi));
    setSearchParams(params);
    document.getElementById("san-pham")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const doiSapXep = (giaTri) => {
    setSapXep(giaTri);
    const params = new URLSearchParams(searchParams);
    params.delete("page");
    setSearchParams(params);
  };

  const tieuDeDanhSach = tuKhoa
    ? `Kết quả cho “${tuKhoa}”`
    : danhMucHienTai
    ? danhMucHienTai.tendanhmuc || danhMucHienTai.ten
    : "Sản phẩm mới cập nhật";

  const formatTien = (gia) => `${Number(gia || 0).toLocaleString("vi-VN")} đ`;

  const themVaoGio = async (idSanPham) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
      navigate("/dangnhap");
      return;
    }

    try {
      await axiosClient.post("giohang/them/", {
        idsanpham: idSanPham,
        soluong: 1,
      });
      window.dispatchEvent(new Event("giohang-capnhat"));
      toast.success("Đã thêm sản phẩm vào giỏ hàng!");
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
        navigate("/dangnhap");
      } else {
        toast.error("Lỗi thêm vào giỏ hàng!");
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7">
        <a href="#san-pham" aria-label="Khám phá sản phẩm tại Mini Mart" className="group relative block w-full overflow-hidden rounded-xl border border-orange-200 bg-[#fff9e9] shadow-sm transition hover:shadow-lg hover:shadow-orange-900/10 sm:rounded-2xl">
          <img src="/minimart_banner.png" alt="Mini Mart - Now Open" className="block h-auto w-full transition duration-500 group-hover:brightness-[0.98]" />
        </a>
      </section>
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-950 via-orange-800 to-orange-700 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-amber-400/15 blur-2xl" />
          <div className="absolute -bottom-40 right-1/4 -z-10 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-orange-50 backdrop-blur">
                <Sparkles size={16} className="text-amber-400" /> Mua sắm tiện lợi mỗi ngày
              </div>
              <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Đủ đầy cho nhà,
                <span className="block text-amber-400">tiện lợi cho bạn.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-orange-50/85 sm:text-lg">
                Tìm nhanh sản phẩm thiết yếu, chọn món yêu thích và đặt hàng chỉ với vài thao tác.
              </p>
              <a
                href="#san-pham"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-bold text-orange-950 shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
              >
                Khám phá sản phẩm <ArrowRight size={18} />
              </a>
            </div>

            <div className="relative mx-auto hidden w-full max-w-sm lg:block">
              <div className="absolute inset-5 rounded-full bg-amber-400/20 blur-3xl" />
              <div className="relative rounded-[2rem] border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <p className="text-sm text-orange-100">Mini Mart chọn lọc</p>
                    <p className="mt-1 text-lg font-bold">Đủ lựa chọn, dễ tìm</p>
                  </div>
                  <span className="rounded-2xl bg-amber-400 p-3 text-orange-950"><ShoppingCart size={24} /></span>
                </div>
                <div className="space-y-3 py-4">
                  {[
                    ["Đồ dùng hằng ngày", "Những món bạn thường cần"],
                    ["Sản phẩm cho gia đình", "Nhiều lựa chọn trong một nơi"],
                    ["Món yêu thích", "Tìm lại và đặt mua nhanh"],
                  ].map(([title, detail]) => (
                    <div key={title} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-amber-300"><PackageCheck size={20} /></span>
                      <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="mt-0.5 text-xs text-orange-100/75">{detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-amber-400/15 px-3 py-2.5 text-sm text-amber-100">
                  <BadgeCheck size={17} /> Chọn sản phẩm phù hợp với bạn
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="-mt-5 mx-4 grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-lg shadow-slate-900/5 sm:mx-8 sm:grid-cols-3 sm:p-5">
          <div className="flex items-center gap-3 px-2 py-1">
            <span className="rounded-xl bg-orange-50 p-2.5 text-orange-700"><PackageCheck size={20} /></span>
            <div><p className="text-sm font-bold text-slate-800">Đa dạng sản phẩm</p><p className="text-xs text-slate-500">Nhiều lựa chọn cho gia đình</p></div>
          </div>
          <div className="flex items-center gap-3 border-slate-100 px-2 py-1 sm:border-x sm:px-5">
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600"><BadgeCheck size={20} /></span>
            <div><p className="text-sm font-bold text-slate-800">Thông tin rõ ràng</p><p className="text-xs text-slate-500">Giá và tình trạng dễ xem</p></div>
          </div>
          <div className="flex items-center gap-3 px-2 py-1">
            <span className="rounded-xl bg-orange-50 p-2.5 text-stone-700"><Clock3 size={20} /></span>
            <div><p className="text-sm font-bold text-slate-800">Đặt hàng nhanh</p><p className="text-xs text-slate-500">Hoàn tất đơn trong vài bước</p></div>
          </div>
        </div>
      </section>

      {!dangLoc && sanPhamBanChay.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Sản phẩm bán chạy</h2></div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" aria-label="Sản phẩm bán chạy trước đó" onClick={() => setViTriBanChay((index) => (index - 1 + sanPhamBanChay.length) % sanPhamBanChay.length)} className="flex h-9 w-9 items-center justify-center rounded-full border border-orange-200 bg-white text-orange-800 shadow-sm transition hover:bg-orange-50"><ChevronLeft size={18} /></button>
              <button type="button" aria-label="Sản phẩm bán chạy tiếp theo" onClick={() => setViTriBanChay((index) => (index + 1) % sanPhamBanChay.length)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c94f24] text-white shadow-sm transition hover:bg-[#a83f1d]"><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sanPhamBanChayDangHien.map((item) => (
              <article key={item.id} className="group relative overflow-hidden rounded-xl border border-orange-100 bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-2.5">
                <span className="absolute left-3 top-3 z-10 rounded-full bg-[#c94f24] px-2 py-1 text-[9px] font-black uppercase tracking-wide text-white">Bán chạy</span>
                <Link to={`/sanpham/${item.id}`}>
                  <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-[#fff8ec] p-3">
                    {item.hinh ? <img src={item.danh_sach_anh?.[0] || item.hinh} alt={item.tensanpham} loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" /> : <span className="text-sm text-slate-400">Chưa có hình ảnh</span>}
                  </div>
                  <div className="px-1 pb-1 pt-2"><h3 className="line-clamp-2 min-h-9 text-xs font-semibold leading-4 text-slate-800 group-hover:text-orange-800 sm:text-sm">{item.tensanpham}</h3><p className="mt-1.5 text-base font-black text-orange-800">{formatTien(item.gia)}</p><p className="mt-1 text-[10px] font-medium text-stone-500 sm:text-xs">Đã giao {item.soluong_daban} sản phẩm</p></div>
                </Link>
                <button onClick={() => themVaoGio(item.id)} disabled={Number(item.soluong) <= 0} className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#c94f24] px-2 py-2 text-[11px] font-bold text-white transition hover:bg-[#a83f1d] disabled:bg-slate-300"><ShoppingCart size={13} /> Thêm vào giỏ</button>
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="san-pham" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-12">


        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <SidebarDanhMuc danhMuc={danhMuc} />
          <main>
            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                    <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-100" />
                    <div className="space-y-3 p-2 pt-4">
                      <div className="h-4 animate-pulse rounded bg-slate-100" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                      <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : sanPham.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><ShoppingCart size={25} /></span>
                <h3 className="mt-4 text-lg font-bold text-slate-800">Chưa tìm thấy sản phẩm</h3>
                <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác hoặc xem toàn bộ sản phẩm.</p>
                <Link to="/" className="mt-5 inline-flex rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800">
                  Xem tất cả sản phẩm
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-500"><SlidersHorizontal size={15} /> Sắp xếp
                    <select value={sapXep} onChange={(event) => doiSapXep(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-orange-500">
                      <option value="moi_nhat">Mới nhất</option><option value="gia_tang">Giá tăng dần</option><option value="gia_giam">Giá giảm dần</option>
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                  {sanPhamHienThi.map((item) => (
                    <article key={item.id} className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white p-2 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md sm:p-2.5">
                      <Link to={`/sanpham/${item.id}`} className="block">
                        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-50 to-orange-50/70 p-3">
                          {item.hinh ? (
                            <img src={item.hinh} alt={item.tensanpham} loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" />
                          ) : (
                            <span className="text-sm text-slate-400">Chưa có hình ảnh</span>
                          )}
                          <span className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[9px] font-bold ${Number(item.soluong) > 0 ? "bg-white/90 text-orange-700" : "bg-rose-100 text-rose-700"}`}>
                            {Number(item.soluong) > 0 ? "Còn hàng" : "Tạm hết hàng"}
                          </span>
                        </div>
                        <div className="px-0.5 pb-1 pt-2.5">
                          <h3 className="line-clamp-2 min-h-9 text-xs font-semibold leading-4 text-slate-800 transition group-hover:text-orange-700 sm:text-sm">{item.tensanpham}</h3>
                          <p className="mt-1.5 text-base font-black tracking-tight text-orange-700">{formatTien(item.gia)}</p>
                        </div>
                      </Link>
                      <button
                        onClick={() => themVaoGio(item.id)}
                        disabled={Number(item.soluong) <= 0}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-700 px-2 py-2.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-orange-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 sm:text-xs"
                      >
                        <ShoppingCart size={14} />
                        {Number(item.soluong) > 0 ? "Thêm vào giỏ" : "Hết hàng"}
                      </button>
                    </article>
                  ))}
                </div>
                {tongSoTrang > 1 && (
                  <nav aria-label="Phân trang sản phẩm" className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
                    <button type="button" onClick={() => doiTrang(trangHienTai - 1)} disabled={trangHienTai <= 1} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-800 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={16} /><span className="hidden sm:inline">Trước</span></button>
                    {Array.from({ length: tongSoTrang }, (_, index) => index + 1).filter((page) => page === 1 || page === tongSoTrang || Math.abs(page - trangHienTai) <= 1).map((page, index, pages) => (
                      <span key={page} className="contents">
                        {index > 0 && page - pages[index - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
                        <button type="button" onClick={() => doiTrang(page)} aria-current={page === trangHienTai ? "page" : undefined} className={`h-9 min-w-9 rounded-lg border px-3 text-sm font-bold transition ${page === trangHienTai ? "border-[#c94f24] bg-[#c94f24] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-800"}`}>{page}</button>
                      </span>
                    ))}
                    <button type="button" onClick={() => doiTrang(trangHienTai + 1)} disabled={trangHienTai >= tongSoTrang} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-800 disabled:cursor-not-allowed disabled:opacity-40"><span className="hidden sm:inline">Sau</span><ChevronRight size={16} /></button>
                  </nav>
                )}
              </>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}

export default TrangChu;
