import { useCallback, useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";
import ConfirmDialog from "../components/common/ConfirmDialog";

const BASE_URL = "http://127.0.0.1:8000";

function DemNguocThanhToan({ deadline }) {
  const [conLai, setConLai] = useState(() =>
    Math.max(0, new Date(deadline).getTime() - Date.now())
  );

  useEffect(() => {
    const capNhat = () =>
      setConLai(Math.max(0, new Date(deadline).getTime() - Date.now()));
    capNhat();
    const timer = window.setInterval(capNhat, 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);

  if (conLai <= 0) {
    return <span className="font-semibold text-red-700">Đã hết hạn, hệ thống đang cập nhật trạng thái đơn.</span>;
  }

  const tongGiay = Math.floor(conLai / 1000);
  const gio = Math.floor(tongGiay / 3600);
  const phut = Math.floor((tongGiay % 3600) / 60);

  return (
    <span className="font-semibold text-stone-700">
      Còn {gio} giờ {String(phut).padStart(2, "0")} phút để thanh toán
    </span>
  );
}

function LichSuDonHang() {
  const [danhSachDon, setDanhSachDon] = useState([]);
  const [tabTrangThai, setTabTrangThai] = useState("tat-ca");
  const [dangTai, setDangTai] = useState(true);
  const [dangXuLyVNPay, setDangXuLyVNPay] = useState(null);
  const [dangHuyDon, setDangHuyDon] = useState(null);
  const [donCanHuy, setDonCanHuy] = useState(null);

  const { user } = useAuth();
  const navigate = useNavigate();

  const taiLichSuDonHang = useCallback(async ({ imLang = false } = {}) => {
    if (!imLang) setDangTai(true);
    try {
      const res = await axiosClient.get("/donhang/");
      setDanhSachDon(res.data.results || res.data);
    } catch (error) {
      console.error("Lỗi khi tải lịch sử đơn hàng:", error);
      if (!imLang) {
        toast.error(error.response?.data?.detail || "Không thể tải lịch sử đơn hàng.");
      }
    } finally {
      if (!imLang) setDangTai(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/dangnhap");
      return;
    }

    taiLichSuDonHang();
  }, [user, navigate, taiLichSuDonHang]);

  const handleThanhToanVNPay = async (idDonHang) => {
    setDangXuLyVNPay(idDonHang);
    try {
      const res = await axiosClient.post(`/thanhtoan/vnpay/${idDonHang}/`);
      if (res.data?.payUrl) {
        window.location.href = res.data.payUrl;
      } else {
        toast.error("Chưa tạo được liên kết thanh toán. Vui lòng thử lại.");
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Chưa tạo được liên kết thanh toán. Vui lòng thử lại sau.");
    } finally {
      setDangXuLyVNPay(null);
    }
  };

  const handleHuyDon = async (idDonHang) => {
    setDangHuyDon(idDonHang);
    try {
      await axiosClient.post(`/donhang/${idDonHang}/huy/`);
      toast.success("Đã hủy đơn hàng.");
      await taiLichSuDonHang({ imLang: true });
    } catch (err) {
      const chiTiet = err.response?.data?.detail;
      toast.error(
        chiTiet || (err.response?.status === 401
          ? "Phiên đăng nhập không hợp lệ. Vui lòng đăng xuất rồi đăng nhập lại."
          : `Không thể hủy đơn hàng${err.response?.status ? ` (HTTP ${err.response.status})` : ""}.`)
      );
    } finally {
      setDangHuyDon(null);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/60?text=No+Img";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    return `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const renderTrangThai = (status) => {
    switch (Number(status)) {
      case 1:
        return (
          <span className="bg-orange-50 text-stone-700 px-3 py-1 rounded-full text-xs font-bold border border-orange-200">
            Chờ xác nhận
          </span>
        );
      case 2:
        return (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
            Đã xác nhận
          </span>
        );
      case 4:
        return (
          <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
            Chờ thanh toán
          </span>
        );
      case 5:
        return (
          <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold border border-amber-200">
            Đang giao
          </span>
        );
      case 6:
        return (
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
            Đã giao
          </span>
        );
      case 7:
        return (
          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
            Giao thất bại
          </span>
        );
      case 3:
        return (
          <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
            Đã hủy
          </span>
        );
      default:
        return (
          <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold border border-red-200">
            Đã hủy
          </span>
        );
    }
  };

  const formatTien = (val) =>
    new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
      val || 0
    );

  const cacTab = [
    { id: "tat-ca", ten: "Tất cả", loc: () => true },
    { id: "cho-xac-nhan", ten: "Chờ xác nhận", loc: (don) => Number(don.trangthai) === 1 },
    { id: "cho-thanh-toan", ten: "Chờ thanh toán", loc: (don) => Number(don.trangthai) === 4 },
    { id: "dang-giao", ten: "Đang giao", loc: (don) => Number(don.trangthai) === 5 },
    { id: "giao-that-bai", ten: "Giao thất bại", loc: (don) => Number(don.trangthai) === 7 },
    { id: "hoan-tat", ten: "Đã giao", loc: (don) => Number(don.trangthai) === 6 },
    { id: "da-huy", ten: "Đã hủy", loc: (don) => Number(don.trangthai) === 3 },
  ];
  const donTheoTab = danhSachDon.filter(
    (don) => cacTab.find((muc) => muc.id === tabTrangThai)?.loc(don)
  );

  if (dangTai) {
    return (
      <div className="text-center py-20 text-gray-500 font-medium">
        Đang tải lịch sử đơn hàng...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-extrabold text-gray-800">Lịch Sử Đơn Hàng</h1>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-orange-600 hover:underline font-semibold">
            ← Tiếp tục mua sắm
          </Link>
        </div>
      </div>

      {danhSachDon.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm text-center border border-gray-100">
          <p className="text-gray-500 mb-4 text-lg">Bạn chưa có đơn hàng nào.</p>
          <button
            onClick={() => navigate("/")}
            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2.5 rounded-xl transition shadow-sm"
          >
            Khám phá sản phẩm ngay
          </button>
        </div>
      ) : (
        <>
        <nav className="mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-orange-100 bg-white p-2 shadow-sm" aria-label="Lọc đơn hàng theo trạng thái">
          {cacTab.map((muc) => {
            const soDon = danhSachDon.filter(muc.loc).length;
            return (
              <button key={muc.id} type="button" onClick={() => setTabTrangThai(muc.id)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tabTrangThai === muc.id ? "bg-[#713f2b] text-white" : "text-stone-600 hover:bg-orange-50"}`}>
                {muc.ten} <span className="ml-1 opacity-75">{soDon}</span>
              </button>
            );
          })}
        </nav>
        {donTheoTab.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-gray-600">Không có đơn hàng ở trạng thái này.</div>
        ) : <div className="space-y-6">
          {donTheoTab.map((don) => {
            const idDon = don.id || don.id_donhang;
            const trangThai = don.trangthai ?? don.trang_thai;
            const thanhToanGanNhat = [...(don.thanhtoan || [])].sort(
              (a, b) => Number(b.id) - Number(a.id)
            )[0];
            const conHanThanhToan = don.thoihanthanhtoan
              ? new Date(don.thoihanthanhtoan).getTime() > Date.now()
              : true;
            const laGiaoDichVNPay = Number(thanhToanGanNhat?.phuongthuc) === 2;
            const dangChoThanhToanVNPay =
              Number(thanhToanGanNhat?.trangthai) === 1;
            const coTheThanhToanLai =
              Number(trangThai) === 4 &&
              conHanThanhToan &&
              laGiaoDichVNPay &&
              (dangChoThanhToanVNPay || Number(thanhToanGanNhat?.trangthai) === 3);

            return (
              <div
                key={idDon}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
              >

                <div className="bg-gray-50 p-4 border-b border-gray-100 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="font-bold text-gray-800 mr-3 text-base">
                      Đơn hàng #{idDon}
                    </span>
                    <span className="text-xs text-gray-500">
                      {don.ngaydat
                        ? new Date(don.ngaydat).toLocaleString("vi-VN")
                        : "Gần đây"}
                    </span>
                  </div>
                  <div>{renderTrangThai(trangThai)}</div>
                </div>

                {Number(trangThai) === 4 && don.thoihanthanhtoan && (
                  <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 text-sm">
                    <p className="mb-1 font-bold text-amber-900">Đơn hàng chưa thanh toán</p>
                    <DemNguocThanhToan deadline={don.thoihanthanhtoan} />
                    <div className="mt-1 text-xs text-gray-600">
                      Hạn thanh toán: {new Date(don.thoihanthanhtoan).toLocaleString("vi-VN")}
                    </div>
                    {coTheThanhToanLai && <p className="mt-2 text-xs text-amber-900">Hoàn tất thanh toán trước thời hạn để đơn hàng tiếp tục được xử lý.</p>}
                    {coTheThanhToanLai && (
                      <button
                        type="button"
                        onClick={() => handleThanhToanVNPay(idDon)}
                        disabled={dangXuLyVNPay === idDon}
                        className="mt-3 inline-flex items-center justify-center rounded-lg bg-[#c94f24] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#a83f1d] disabled:cursor-wait disabled:opacity-60"
                      >
                        {dangXuLyVNPay === idDon ? "Đang kết nối VNPay..." : dangChoThanhToanVNPay ? "Thanh toán qua VNPay" : "Thanh toán lại qua VNPay"}
                      </button>
                    )}
                  </div>
                )}

                <div className="p-4 bg-gray-50/50 text-xs text-gray-600 border-b border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <p>
                    <span className="font-semibold text-gray-700">Người nhận:</span>{" "}
                    {don.hoten || don.ho_ten} ({don.sdt})
                  </p>
                  <p>
                    <span className="font-semibold text-gray-700">Địa chỉ:</span>{" "}
                    {don.diachigiaohang || don.dia_chi}
                  </p>
                </div>

                {don.giaohang && (Number(trangThai) === 5 || Number(trangThai) === 6) && (
                  <div className="border-b border-amber-100 bg-amber-50/70 px-4 py-3 text-sm text-gray-700">
                    <h3 className="mb-2 font-semibold text-amber-900">Thông tin giao hàng</h3>
                    {don.giaohang.thoigianphancong && (
                      <p>
                        Đã phân công lúc: {new Date(don.giaohang.thoigianphancong).toLocaleString("vi-VN")}
                      </p>
                    )}
                    {Number(trangThai) === 5 && (
                      <p className="mt-1">Shipper đang giao đơn hàng đến bạn.</p>
                    )}
                    {Number(trangThai) === 6 && don.giaohang.thoigiangiaothanhcong && (
                      <p className="mt-1">
                        Giao thành công lúc: {new Date(don.giaohang.thoigiangiaothanhcong).toLocaleString("vi-VN")}
                      </p>
                    )}
                    {don.giaohang.ghichu && (
                      <p className="mt-1">Ghi chú giao hàng: {don.giaohang.ghichu}</p>
                    )}
                    {don.giaohang.anhxacnhan && (
                      <a
                        href={getImageUrl(don.giaohang.anhxacnhan)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-3 font-semibold text-orange-800 hover:underline"
                      >
                        <img
                          src={getImageUrl(don.giaohang.anhxacnhan)}
                          alt={`Ảnh xác nhận giao đơn hàng ${idDon}`}
                          className="h-16 w-16 rounded-lg border border-amber-200 object-cover"
                        />
                        Xem ảnh xác nhận giao hàng
                      </a>
                    )}
                  </div>
                )}

                <div className="divide-y divide-gray-100">
                  {(don.chitiet || don.chi_tiet)?.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex items-center justify-between gap-4 text-sm hover:bg-gray-50/50 transition"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(item.hinh || item.idsanpham?.hinh)}
                          alt={item.tensanpham || item.ten_san_pham}
                          className="w-14 h-14 object-cover rounded-lg border border-gray-200 shrink-0"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/60?text=No+Img";
                          }}
                        />
                        <div>
                          <p className="font-semibold text-gray-800 line-clamp-1">
                            {item.tensanpham || item.ten_san_pham}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatTien(item.dongia || item.don_gia)} x{" "}
                            <span className="font-bold text-gray-700">
                              {item.soluong || item.so_luong}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-800 shrink-0">
                        {formatTien(item.thanhtien || item.thanh_tien)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    {dangChoThanhToanVNPay && (
                      <span className="text-xs text-gray-600">
                        Đang chờ kết quả thanh toán VNPay.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    {Number(trangThai) === 1 && (
                      <button
                        type="button"
                        onClick={() => setDonCanHuy(idDon)}
                        disabled={dangHuyDon === idDon}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        {dangHuyDon === idDon ? "Đang hủy..." : "Hủy đơn hàng"}
                      </button>
                    )}
                    <div className="text-right">
                    <span className="text-xs text-gray-500 mr-2">Tổng thanh toán:</span>
                    <span className="text-lg font-extrabold text-orange-600">
                      {formatTien(don.tongtien || don.tong_tien)}
                    </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>}
        </>
      )}
      <ConfirmDialog
        open={donCanHuy !== null}
        title="Hủy đơn hàng?"
        message={donCanHuy ? `Bạn có chắc muốn hủy đơn hàng #${donCanHuy}?` : ""}
        confirmText="Hủy đơn hàng"
        variant="danger"
        loading={dangHuyDon !== null}
        onCancel={() => setDonCanHuy(null)}
        onConfirm={async () => {
          const idDon = donCanHuy;
          setDonCanHuy(null);
          if (idDon !== null) await handleHuyDon(idDon);
        }}
      />
    </div>
  );
}

export default LichSuDonHang;
