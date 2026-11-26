import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user_info");
    const token = localStorage.getItem("access_token");

    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const dangNhap = async (email, password) => {
    const res = await axiosClient.post("/nguoidung/dang-nhap/", { email, password });

    const { access, refresh, user: userInfo } = res.data;

    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    localStorage.setItem("user_info", JSON.stringify(userInfo));

    setUser(userInfo);
    return res.data;
  };

  const dangXuat = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_info");
    setUser(null);
  };

  const capNhatUser = (thongTinMoi) => {
    setUser((userHienTai) => {
      if (!userHienTai) return userHienTai;

      const userCapNhat = {...userHienTai, ...thongTinMoi};
      localStorage.setItem("user_info", JSON.stringify(userCapNhat));
      return userCapNhat;
    });
  };

  return (
    <AuthContext.Provider value={{ user, dangNhap, dangXuat, capNhatUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
