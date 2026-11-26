import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../api/axiosClient";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { Camera, LogOut, Package, Truck } from "lucide-react";

const BASE_URL = "http://127.0.0.1:8000";

function ThongTinThuTien({ donHang }) {
  const cacThanhToan = Array.isArray(donHang.thanhtoan) ? donHang.thanhtoan : [];
  const daThanhToan = cacThanhToan.some(
    (thanhToan) => Number(thanhToan.trangthai) === 2
  );
  const phuongThuc = Number(cacThanhToan[0]?.phuongthuc);
  const tongTien = Number(donHang.tongtien || 0);
  const tienCanThu = phuongThuc === 1 && !daThanhToan ? tongTien : 0;
  const tenPhuongThuc = phuongThuc === 1 ? "COD" : phuongThuc === 2 ? "VNPay" : "Chưa xác định";
  const trangThaiThu = daThanhToan
    ? "Đã thanh toán trực tuyến · không thu thêm"
    : phuongThuc === 1
      ? "Thanh toán khi nhận hàng"
      : phuongThuc === 2
        ? "Chưa xác nhận thanh toán VNPay · không thu tiền mặt"
        : "Chưa xác định được số tiền cần thu";

  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
      <p className="text-stone-700">
        <strong>Phương thức thanh toán:</strong> {tenPhuongThuc}
      </p>
      <p className="mt-1 text-stone-700">
        <strong>Tình trạng:</strong> {trangThaiThu}
      </p>
      <p className="mt-2 text-base font-extrabold text-[#713f2b]">
        Cần thu: {tienCanThu.toLocaleString("vi-VN")} đ
      </p>
    </div>
  );
}

function DonHangDuocGiao() {
  const [danhSachGiaoHang, setDanhSachGiaoHang] = useState([]);
  const [lichSuThatBai, setLichSuThatBai] = useState([]);
  const [tab, setTab] = useState("dang-giao");
  const [anhTheoDon, setAnhTheoDon] = useState({});
  const [anhXemTruocTheoDon, setAnhXemTruocTheoDon] = useState({});
  const [ghiChuTheoDon, setGhiChuTheoDon] = useState({});
  const [dangTai, setDangTai] = useState(true);
  const [donDangXuLy, setDonDangXuLy] = useState(null);
  const [donDangChup, setDonDangChup] = useState(null);
  const [luongCamera, setLuongCamera] = useState(null);
  const [donDangBaoThatBai, setDonDangBaoThatBai] = useState(null);
  const [lyDoThatBaiTheoDon, setLyDoThatBaiTheoDon] = useState({});
  const [ghiChuThatBaiTheoDon, setGhiChuThatBaiTheoDon] = useState({});
  const [anhBangChungTheoDon, setAnhBangChungTheoDon] = useState({});
  const videoRef = useRef(null);
  const { user, dangXuat } = useAuth();
  const navigate = useNavigate();

  const taiDanhSachDon = useCallback(async () => {
    setDangTai(true);
    try {
      const res = await axiosClient.get("giaohang/cua-toi/");
      setDanhSachGiaoHang(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể tải danh sách đơn giao."
      );
    }

    try {
      const res = await axiosClient.get("giaohang/lich-su-that-bai/");
      setLichSuThatBai(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể tải lịch sử giao thất bại."
      );
    } finally {
      setDangTai(false);
    }
  }, []);

  useEffect(() => {
    taiDanhSachDon();
  }, [taiDanhSachDon]);

  useEffect(() => {
    if (videoRef.current && luongCamera) {
      videoRef.current.srcObject = luongCamera;
    }

    return () => {
      luongCamera?.getTracks().forEach((track) => track.stop());
    };
  }, [luongCamera]);

  const moCamera = async (donHangId) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("Trình duyệt này không hỗ trợ mở camera.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      setDonDangChup(donHangId);
      setLuongCamera(stream);
    } catch (error) {
      console.error("Không thể mở camera:", error);
      toast.error("Không mở được camera. Hãy cấp quyền camera hoặc chọn ảnh tải lên.");
    }
  };

  const dongCamera = () => {
    setLuongCamera(null);
    setDonDangChup(null);
  };

  const chupAnh = (donHangId) => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      toast.error("Camera chưa sẵn sàng. Vui lòng thử lại.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const anhXemTruoc = canvas.toDataURL("image/jpeg", 0.9);

    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error("Không tạo được ảnh. Vui lòng thử lại.");
        return;
      }

      const tepAnh = new File([blob], `don-hang-${donHangId}.jpg`, {
        type: "image/jpeg",
      });
      setAnhTheoDon((hienTai) => ({ ...hienTai, [donHangId]: tepAnh }));
      setAnhXemTruocTheoDon((hienTai) => ({
        ...hienTai,
        [donHangId]: anhXemTruoc,
      }));
      dongCamera();
      toast.success("Đã chụp ảnh xác nhận.");
    }, "image/jpeg", 0.9);
  };

  const chonAnh = (donHangId, tepAnh) => {
    setAnhTheoDon((hienTai) => ({ ...hienTai, [donHangId]: tepAnh || null }));

    if (!tepAnh) {
      setAnhXemTruocTheoDon((hienTai) => ({ ...hienTai, [donHangId]: null }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAnhXemTruocTheoDon((hienTai) => ({
        ...hienTai,
        [donHangId]: reader.result,
      }));
    };
    reader.readAsDataURL(tepAnh);
  };

  const hoanTatGiaoHang = async (giaoHang) => {
    const donHangId = giaoHang.iddonhang.id;
    const duLieu = new FormData();

    if (anhTheoDon[donHangId]) {
      duLieu.append("anhxacnhan", anhTheoDon[donHangId]);
    }

    duLieu.append("ghichu", ghiChuTheoDon[donHangId] || "");
    setDonDangXuLy(donHangId);

    try {
      await axiosClient.post(`giaohang/${donHangId}/hoan-tat/`, duLieu);
      toast.success(`Đã hoàn tất giao đơn #${donHangId}.`);
      setAnhTheoDon((hienTai) => {
        const ketQua = { ...hienTai };
        delete ketQua[donHangId];
        return ketQua;
      });
      setAnhXemTruocTheoDon((hienTai) => {
        const ketQua = { ...hienTai };
        delete ketQua[donHangId];
        return ketQua;
      });
      await taiDanhSachDon();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể hoàn tất giao hàng."
      );
    } finally {
      setDonDangXuLy(null);
    }
  };

  const baoCaoGiaoThatBai = async (giaoHang) => {
    const donHangId = giaoHang.iddonhang.id;
    const lyDo = lyDoThatBaiTheoDon[donHangId];

    if (!lyDo) {
      toast.error("Vui lòng chọn lý do giao không thành công.");
      return;
    }

    const duLieu = new FormData();
    duLieu.append("lydo", lyDo);
    duLieu.append("ghichu", ghiChuThatBaiTheoDon[donHangId] || "");

    if (anhBangChungTheoDon[donHangId]) {
      duLieu.append("anhbangchung", anhBangChungTheoDon[donHangId]);
    }

    setDonDangXuLy(donHangId);

    try {
      await axiosClient.post(`giaohang/${donHangId}/that-bai/`, duLieu);
      toast.success(`Đã ghi nhận giao thất bại cho đơn #${donHangId}.`);
      setDonDangBaoThatBai(null);
      await taiDanhSachDon();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Không thể ghi nhận giao thất bại."
      );
    } finally {
      setDonDangXuLy(null);
    }
  };

  const dangXuatShipper = () => {
    dangXuat();
    navigate("/dangnhap");
  };

  if (dangTai) {
    return <div className="py-20 text-center font-semibold text-orange-800">Đang tải đơn được giao...</div>;
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#713f2b] px-6 py-7 text-white shadow-lg shadow-orange-950/10 sm:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffb000]">Mini Mart · Giao hàng</p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">Đơn hàng được giao</h1>
          <p className="mt-1 text-sm text-orange-50/75">Xin chào, {user?.email}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={dangXuatShipper}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffb000] px-3 py-2 text-sm font-bold text-[#713f2b] transition hover:bg-amber-300"
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 rounded-2xl border border-orange-100 bg-white p-2 shadow-sm" aria-label="Lọc đơn theo trạng thái">
        {[
          {
            id: "dang-giao",
            ten: "Đang giao",
            soDon: danhSachGiaoHang.filter(
              (giaoHang) => Number(giaoHang.iddonhang?.trangthai) === 5
            ).length,
          },
          {
            id: "da-giao",
            ten: "Đã giao",
            soDon: danhSachGiaoHang.filter(
              (giaoHang) => Number(giaoHang.iddonhang?.trangthai) === 6
            ).length,
          },
          {
            id: "that-bai",
            ten: "Giao thất bại",
            soDon: lichSuThatBai.length,
          },
        ].map((muc) => {
          return (
            <button
              key={muc.id}
              type="button"
              onClick={() => setTab(muc.id)}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === muc.id ? "bg-[#713f2b] text-white" : "text-stone-600 hover:bg-orange-50"}`}
            >
              {muc.ten} <span className="ml-1 opacity-75">{muc.soDon}</span>
            </button>
          );
        })}
      </nav>

      {tab === "that-bai" ? (
        lichSuThatBai.length === 0 ? (
          <div className="rounded-3xl border border-orange-100 bg-white p-10 text-center text-gray-600 shadow-sm">
            <Truck className="mx-auto mb-3 text-orange-500" size={34} />
            <p className="font-semibold">Chưa có lần giao thất bại nào.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {lichSuThatBai.map((lan) => {
              const donHang = lan.iddonhang;
              return (
                <section
                  key={lan.id}
                  className="space-y-4 rounded-2xl border border-red-100 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="inline-flex items-center gap-2 text-lg font-black text-[#713f2b]">
                      <Package size={19} className="text-red-600" /> Đơn hàng #{donHang.id}
                    </h2>
                    <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-800">
                      Giao không thành công
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-700">
                    <p><strong>Lý do:</strong> {lan.lydo}</p>
                    <p><strong>Thời điểm:</strong> {new Date(lan.thoigian).toLocaleString("vi-VN")}</p>
                    <p><strong>Người nhận:</strong> {donHang.hoten}</p>
                    <p><strong>Địa chỉ:</strong> {donHang.diachigiaohang}</p>
                    {lan.ghichu && <p><strong>Ghi chú:</strong> {lan.ghichu}</p>}
                  </div>
                  <ThongTinThuTien donHang={donHang} />
                  {lan.anhbangchung && (
                    <a href={lan.anhbangchung} target="_blank" rel="noreferrer" className="inline-block">
                      <img
                        src={lan.anhbangchung}
                        alt={`Bằng chứng giao thất bại đơn ${donHang.id}`}
                        className="max-h-64 rounded-xl border border-red-100 object-contain"
                      />
                    </a>
                  )}
                  <div>
                    <h3 className="mb-2 font-semibold">Sản phẩm</h3>
                    <ul className="list-inside list-disc text-sm text-gray-700">
                      {donHang.chitiet?.map((sanPham) => (
                        <li key={sanPham.id}>
                          {sanPham.tensanpham} × {sanPham.soluong}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              );
            })}
          </div>
        )
      ) : danhSachGiaoHang.filter((giaoHang) => Number(giaoHang.iddonhang?.trangthai) === (tab === "dang-giao" ? 5 : 6)).length === 0 ? (
        <div className="rounded-3xl border border-orange-100 bg-white p-10 text-center text-gray-600 shadow-sm">
          <Truck className="mx-auto mb-3 text-orange-500" size={34} />
          <p className="font-semibold">{tab === "dang-giao" ? "Không có đơn đang giao." : "Chưa có đơn đã giao."}</p>
        </div>
      ) : (
        danhSachGiaoHang.filter((giaoHang) => Number(giaoHang.iddonhang?.trangthai) === (tab === "dang-giao" ? 5 : 6)).map((giaoHang) => {
          const donHang = giaoHang.iddonhang;
          const donHangId = donHang.id;
          const daGiao = Number(donHang.trangthai) === 6;

          return (
            <section
              key={giaoHang.id}
              className="space-y-5 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-lg font-black text-[#713f2b]"><Package size={19} className="text-orange-600" /> Đơn hàng #{donHangId}</h2>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${daGiao ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                  {daGiao ? "Đã giao" : "Đang giao"}
                </span>
              </div>

              <div className="space-y-1 text-sm text-gray-700">
                <p><strong>Người nhận:</strong> {donHang.hoten}</p>
                <p><strong>Số điện thoại:</strong> <a href={`tel:${donHang.sdt}`} className="text-stone-700 underline">{donHang.sdt}</a></p>
                <p><strong>Địa chỉ:</strong> {donHang.diachigiaohang}</p>
                <ThongTinThuTien donHang={donHang} />
              </div>

              <div>
                <h3 className="mb-2 font-semibold">Sản phẩm</h3>
                <ul className="list-inside list-disc text-sm text-gray-700">
                  {donHang.chitiet?.map((sanPham) => (
                    <li key={sanPham.id}>
                      {sanPham.tensanpham} × {sanPham.soluong}
                    </li>
                  ))}
                </ul>
              </div>

              {daGiao && (giaoHang.anhxacnhan || giaoHang.ghichu) && (
                <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                  <h3 className="font-bold text-[#713f2b]">Xác nhận giao hàng</h3>
                  {giaoHang.anhxacnhan && (
                    <a
                      href={giaoHang.anhxacnhan.startsWith("http") ? giaoHang.anhxacnhan : `${BASE_URL}${giaoHang.anhxacnhan}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block"
                    >
                      <img
                        src={giaoHang.anhxacnhan.startsWith("http") ? giaoHang.anhxacnhan : `${BASE_URL}${giaoHang.anhxacnhan}`}
                        alt={`Ảnh xác nhận giao đơn ${donHangId}`}
                        className="max-h-72 rounded-xl border border-amber-200 object-contain"
                      />
                    </a>
                  )}
                  {giaoHang.ghichu && <p className="mt-3 text-sm text-stone-700">{giaoHang.ghichu}</p>}
                </div>
              )}

              {!daGiao && <div className="space-y-3 rounded-lg bg-gray-50 p-4">
                <label className="block text-sm font-medium text-gray-700">
                  Ảnh xác nhận giao hàng (không bắt buộc)
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="mt-2 block w-full text-sm"
                    onChange={(event) => chonAnh(donHangId, event.target.files?.[0])}
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  {donDangChup === donHangId ? (
                    <>
                      <button
                        type="button"
                        onClick={() => chupAnh(donHangId)}
                        className="rounded-lg bg-[#c94f24] px-3 py-2 text-sm font-semibold text-white hover:bg-[#a83f1d]"
                      >
                        Chụp ảnh
                      </button>
                      <button
                        type="button"
                        onClick={dongCamera}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700"
                      >
                        Đóng camera
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => moCamera(donHangId)}
                      className="rounded-lg border border-amber-300 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"
                    >
                      Mở camera
                    </button>
                  )}
                </div>

                {donDangChup === donHangId && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="max-h-80 w-full rounded-lg bg-black object-contain"
                  />
                )}

                {anhXemTruocTheoDon[donHangId] && (
                  <div className="flex items-center gap-3">
                    <img
                      src={anhXemTruocTheoDon[donHangId]}
                      alt="Ảnh xác nhận giao hàng đã chọn"
                      className="h-20 w-20 rounded-lg border object-cover"
                    />
                    <span className="break-all text-sm text-gray-600">
                      {anhTheoDon[donHangId]?.name || "Ảnh vừa chụp"}
                    </span>
                  </div>
                )}

                <label className="block text-sm font-medium text-gray-700">
                  Ghi chú
                  <textarea
                    value={ghiChuTheoDon[donHangId] || ""}
                    onChange={(event) =>
                      setGhiChuTheoDon((hienTai) => ({
                        ...hienTai,
                        [donHangId]: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-lg border p-3"
                    rows={2}
                    maxLength={500}
                  />
                </label>
              </div>}
              {!daGiao && (
                <button
                  type="button"
                  onClick={() =>
                    setDonDangBaoThatBai((idHienTai) =>
                      idHienTai === donHangId ? null : donHangId
                    )
                  }
                  disabled={donDangXuLy === donHangId}
                  className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Báo giao không thành công
                </button>
              )}

              {!daGiao && donDangBaoThatBai === donHangId && (
                <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4">
                  <label className="block text-sm font-medium text-gray-700">
                    Lý do giao không thành công
                    <select
                      value={lyDoThatBaiTheoDon[donHangId] || ""}
                      onChange={(event) =>
                        setLyDoThatBaiTheoDon((hienTai) => ({
                          ...hienTai,
                          [donHangId]: event.target.value,
                        }))
                      }
                      className="mt-2 w-full rounded-lg border bg-white p-3"
                    >
                      <option value="">Chọn lý do</option>
                      <option value="Không liên lạc được">Không liên lạc được</option>
                      <option value="Khách hẹn giao lại">Khách hẹn giao lại</option>
                      <option value="Khách từ chối nhận">Khách từ chối nhận</option>
                      <option value="Không tìm thấy địa chỉ">Không tìm thấy địa chỉ</option>
                      <option value="Lý do khác">Lý do khác</option>
                    </select>
                  </label>

                  <label className="block text-sm font-medium text-gray-700">
                    Ghi chú (không bắt buộc)
                    <textarea
                      value={ghiChuThatBaiTheoDon[donHangId] || ""}
                      onChange={(event) =>
                        setGhiChuThatBaiTheoDon((hienTai) => ({
                          ...hienTai,
                          [donHangId]: event.target.value,
                        }))
                      }
                      maxLength={500}
                      rows={2}
                      className="mt-2 w-full rounded-lg border p-3"
                    />
                  </label>

                  <label className="block text-sm font-medium text-gray-700">
                    Ảnh bằng chứng (không bắt buộc)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setAnhBangChungTheoDon((hienTai) => ({
                          ...hienTai,
                          [donHangId]: event.target.files?.[0] || null,
                        }))
                      }
                      className="mt-2 block w-full text-sm"
                    />
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDonDangBaoThatBai(null)}
                      className="rounded-lg border px-4 py-2 font-semibold text-gray-700"
                    >
                      Đóng
                    </button>

                    <button
                      type="button"
                      onClick={() => baoCaoGiaoThatBai(giaoHang)}
                      disabled={donDangXuLy === donHangId}
                      className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      {donDangXuLy === donHangId ? "Đang gửi..." : "Gửi báo cáo"}
                    </button>
                  </div>
                </div>
              )}
              {!daGiao && <button
                type="button"
                disabled={donDangXuLy === donHangId}
                onClick={() => hoanTatGiaoHang(giaoHang)}
                className="rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                {donDangXuLy === donHangId ? "Đang cập nhật..." : "Đã giao"}
              </button>}
            </section>
          );
        })
      )}
    </main>
  );
}

export default DonHangDuocGiao;
