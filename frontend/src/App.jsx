import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import MainLayout from "./layouts/MainLayout";
import TrangChu from "./pages/TrangChu";
import ChiTietSanPham from "./pages/ChiTietSanPham";
import GioHang from "./pages/GioHang";
import DangNhap from "./pages/DangNhap";
import DangKy from "./pages/DangKy";
import XacThucEmail from "./pages/XacThucEmail";
import DatHang from "./pages/DatHang";
import LichSuDonHang from "./pages/LichSuDonHang";
import KetQuaDonHang from "./pages/KetQuaDonHang";
import ThongTinCaNhan from "./pages/ThongTinCaNhan";
import QuenMatKhau from "./pages/QuenMatKhau";
import DatLaiMatKhau from "./pages/DatLaiMatKhau";

import Admin from "./pages/admin/Admin";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./layouts/AdminLayout";
import QuanLyDanhMuc from "./pages/admin/danhmuc/QuanLyDanhMuc";
import ThemDanhMuc from "./pages/admin/danhmuc/ThemDanhMuc";
import SuaDanhMuc from "./pages/admin/danhmuc/SuaDanhMuc";
import QuanLySanPham from "./pages/admin/sanpham/QuanLySanPham";
import ThemSanPham from "./pages/admin/sanpham/ThemSanPham";
import SuaSanPham from "./pages/admin/sanpham/SuaSanPham";
import ChiTietSanPhamAdmin from "./pages/admin/sanpham/ChiTietSanPhamAdmin";
import QuanLyDonHang from "./pages/admin/donhang/QuanLyDonHang";
import QuanLyKhachHang from "./pages/admin/khachhang/QuanLyKhachHang";
import GoiYSanPham from "./pages/admin/GoiYSanPham";

import ShipperRoute from "./components/ShipperRoute";
import DonHangDuocGiao from "./pages/shipper/DonHangDuocGiao";

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<TrangChu />} />
        <Route path="/sanpham/:id" element={<ChiTietSanPham />} />
        <Route path="giohang" element={<GioHang />} />
        <Route path="dathang" element={<DatHang />} />
        <Route path="/donhang/ketqua" element={<KetQuaDonHang />} />
        <Route path="lichsudonhang" element={<LichSuDonHang />} />
        <Route path="/dangnhap" element={<DangNhap />} />
        <Route path="/dangky" element={<DangKy />} />
        <Route path="thongtincanhan" element={<ThongTinCaNhan />} />
        <Route path="quenmatkhau" element={<QuenMatKhau />} />
        <Route path="dat-lai-mat-khau/:maHoaId/:maXacThuc" element={<DatLaiMatKhau />} />
        <Route path="xacthuc/:ma_hoa_id/:ma_xac_thuc" element={<XacThucEmail />} />
      </Route>
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/danhmuc" element={<QuanLyDanhMuc />} />
          <Route path="/admin/danhmuc/them" element={<ThemDanhMuc />} />
          <Route path="/admin/danhmuc/:id/sua" element={<SuaDanhMuc />} />
          <Route path="/admin/sanpham" element={<QuanLySanPham />} />
          <Route path="/admin/sanpham/them" element={<ThemSanPham />} />
          <Route path="/admin/sanpham/:id" element={<ChiTietSanPhamAdmin />} />
          <Route path="/admin/sanpham/:id/sua" element={<SuaSanPham />} />
          <Route path="/admin/donhang" element={<QuanLyDonHang />} />
          <Route path="/admin/khachhang" element={<QuanLyKhachHang />} />
          <Route path="/admin/goiy" element={<GoiYSanPham />} />
        </Route>
      </Route>
      <Route element={<ShipperRoute />}>
        <Route path="/shipper" element={<DonHangDuocGiao />} />
      </Route>
    </Routes>
    </>
  );
}

export default App;
