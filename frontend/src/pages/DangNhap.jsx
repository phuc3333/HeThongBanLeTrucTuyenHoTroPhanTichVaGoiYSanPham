import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Store, ShieldCheck } from "lucide-react";
import miniMartLogo from "../assets/mini-mart-logo.png";

function DangNhap() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loi, setLoi] = useState("");
  const [loading, setLoading] = useState(false);

  const { dangNhap } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoi("");
    setLoading(true);

    try {
      const resData = await dangNhap(email, password);
      const userInfo = resData.user;
      const isAdmin = userInfo?.is_staff || userInfo?.is_superuser || userInfo?.vai_tro === "ADMIN";
      if (isAdmin) {
        navigate("/admin");
      } else if (Number(userInfo?.vaitro) === 3) {
        navigate("/shipper");
      } else {
        navigate("/");
      }
    } catch (err) {
      setLoi(err.response?.data?.loi || "Đăng nhập thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-[1fr_0.85fr] lg:px-8">
      <section className="relative hidden min-h-[480px] overflow-hidden rounded-[2rem] bg-[#713f2b] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-16 h-72 w-72 rounded-full border-[38px] border-[#ffb000]/10" />
        <div className="relative"><Link to="/" className="inline-flex items-center gap-3 text-sm font-black tracking-widest"><img src={miniMartLogo} alt="" className="h-11 w-11 rounded-xl object-cover" /> MINI MART</Link></div>
        <div className="relative max-w-md"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffb000]">Chào mừng trở lại</p><h1 className="mt-4 text-4xl font-black leading-tight">Những điều bạn cần, mua sắm theo cách của bạn.</h1><p className="mt-4 text-base leading-7 text-orange-50/75">Đăng nhập để tiếp tục mua sắm, theo dõi đơn hàng và lưu lại những lựa chọn yêu thích.</p></div>
        <div className="relative flex items-center gap-2 text-sm text-orange-50/70"><ShieldCheck size={17} className="text-[#ffb000]" /> Thông tin tài khoản được bảo vệ</div>
      </section>
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(18,61,50,0.28)] sm:p-9">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-xs font-black tracking-widest text-orange-900 lg:hidden"><img src={miniMartLogo} alt="" className="h-9 w-9 rounded-lg object-cover" /> MINI MART</Link>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">Tài khoản của bạn</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Đăng nhập</h2>
        <p className="mt-2 mb-7 text-sm leading-6 text-slate-500">Nhập thông tin để tiếp tục đến cửa hàng.</p>

        {loi && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">
            {loi}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 outline-none transition focus:border-orange-700 focus:bg-white focus:ring-4 focus:ring-orange-700/10"
            placeholder="example@gmail.com"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Mật khẩu</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 outline-none transition focus:border-orange-700 focus:bg-white focus:ring-4 focus:ring-orange-700/10"
          />
        </div>
        <p className="-mt-4 mb-5 text-right text-sm">
          <Link
            to="/quenmatkhau"
            className="font-semibold text-orange-600 hover:underline"
            >
              Quên mật khẩu
          </Link>
        </p>
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-[#ff4b16] py-3.5 font-bold text-white shadow-sm transition hover:bg-[#e94312] focus:outline-none focus:ring-4 focus:ring-orange-700/20 disabled:bg-gray-400"
        >
          {loading ? "Đang xử lý..." : "Đăng Nhập"}
        </button>

        <p className="text-center text-sm mt-4">
          Chưa có tài khoản?{" "}
          <Link to="/dangky" className="text-orange-600 font-semibold hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </form>
    </div>
  );
}

export default DangNhap;
