import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { MdFacebook, MdDashboard, MdPerson, MdHome, MdShoppingCart, MdReceipt } from "react-icons/md";
import { FaTwitter, FaInstagram } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { logout } from "@/store/UserReducer";
import { clearCart } from "@/store/CartReducer";
import logo from "@/assets/logo-shop-giay-8.jpg"; // Đảm bảo đường dẫn đúng

const ClientLayout: React.FC = () => {
  const navigate = useNavigate();

  const user = useSelector((state: RootState) => state.user.user);
  const cart = useSelector((state: RootState) => state.cart);

  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    navigate("/login");
  };

  // Helper để style NavLink
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
      isActive
        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 translate-x-1"
        : "text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 hover:pl-6"
    }`;

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar cố định bên trái */}
      <aside className="w-72 h-screen bg-white border-r border-gray-100 flex flex-col fixed left-0 top-0 z-50 shadow-xl shadow-gray-100/50">
        {/* Logo Section */}
        <div className="p-6 flex items-center gap-3 border-b border-gray-50">
          <div className="relative">
             <img
                src={logo}
                alt="Logo"
                className="w-12 h-12 rounded-full object-cover shadow-md border-2 border-white ring-2 ring-indigo-50"
             />
             <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              FootStyle
            </h1>
            <p className="text-xs text-gray-400 font-medium">Sneaker Store</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-hide">
          <NavLink to="/" className={getNavLinkClass}>
            <MdHome size={22} />
            Trang chủ
          </NavLink>
          
          <NavLink to="/cart" className={getNavLinkClass}>
            <div className="relative">
                <MdShoppingCart size={22} />
                {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                        {cart.length}
                    </span>
                )}
            </div>
            Giỏ hàng
          </NavLink>
          
          <NavLink to="/invoices" className={getNavLinkClass}>
            <MdReceipt size={22} />
            Đơn hàng
          </NavLink>
        </nav>

        {/* User Actions */}
        <div className="p-4 m-4 bg-gray-50 rounded-2xl border border-gray-100">
           {user ? (
               <div className="flex items-center gap-3 mb-4">
                   <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                       {user.username.charAt(0).toUpperCase()}
                   </div>
                   <div className="overflow-hidden">
                       <p className="text-sm font-bold text-gray-800 truncate">{user.username}</p>
                       <p className="text-xs text-gray-500 truncate">{user.role}</p>
                   </div>
               </div>
           ) : (
               <p className="text-sm text-gray-500 mb-4 text-center">Khách vãng lai</p>
           )}

          <div className="flex flex-col gap-2">
            {user?.role === "admin" && (
              <button
                onClick={() => navigate("/admin")}
                className="w-full bg-white hover:bg-indigo-50 border border-gray-200 text-indigo-600 px-4 py-2.5 rounded-xl flex gap-2 items-center justify-center transition-colors font-medium text-sm shadow-sm"
              >
                <MdDashboard size={18} /> Quản trị
              </button>
            )}

            <button
              onClick={() => (user ? handleLogout() : navigate("/login"))}
              className={`w-full px-4 py-2.5 rounded-xl flex gap-2 items-center justify-center transition-all font-medium text-sm shadow-sm ${
                user 
                ? "bg-white border border-red-100 text-red-500 hover:bg-red-50" 
                : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-indigo-200 hover:shadow-lg"
              }`}
            >
              <MdPerson size={18} /> {user ? "Đăng xuất" : "Đăng nhập"}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col ml-72 transition-all duration-300">
        <main className="flex-1 container mx-auto px-8 py-10">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
          <div className="container mx-auto px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="space-y-4">
                <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent inline-block">
                  FootStyle
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Điểm đến mua sắm trực tuyến đáng tin cậy của bạn với các sản
                  phẩm chất lượng và giá cả hợp lý. Khám phá phong cách của bạn ngay hôm nay.
                </p>
              </div>

              <div>
                <h3 className="text-gray-900 font-bold text-lg mb-6">
                  Liên kết nhanh
                </h3>
                <ul className="space-y-3 text-sm text-gray-500">
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> Về chúng tôi
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> Liên hệ
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span> Câu hỏi thường gặp
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-gray-900 font-bold text-lg mb-6">
                  Dịch vụ khách hàng
                </h3>
                <ul className="space-y-3 text-sm text-gray-500">
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                       Chính sách hoàn trả
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                       Bảo mật thông tin
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-indigo-600 transition-colors flex items-center gap-2">
                       Điều khoản sử dụng
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-gray-900 font-bold text-lg mb-6">
                  Kết nối
                </h3>
                <div className="flex gap-3">
                  <a
                    href="#"
                    className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-indigo-600 hover:text-white transition-all duration-300 shadow-sm"
                  >
                    <MdFacebook size={20} />
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-sky-500 hover:text-white transition-all duration-300 shadow-sm"
                  >
                    <FaTwitter size={18} />
                  </a>
                  <a
                    href="#"
                    className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-pink-600 hover:text-white transition-all duration-300 shadow-sm"
                  >
                    <FaInstagram size={18} />
                  </a>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-8 text-center">
              <p className="text-gray-400 text-sm">
                &copy; 2025 FootStyle. Designed for Modern Life.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default ClientLayout;