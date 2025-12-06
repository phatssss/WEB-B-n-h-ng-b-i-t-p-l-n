import { loginUser } from "@/services/UserService";
import * as CartService from "@/services/CartService";
import type { AppDispatch, RootState } from "@/store/store";
import { setUser } from "@/store/UserReducer";
import { setCart } from "@/store/CartReducer";
import type { ApiResponse } from "@/types/Response";
import type { User } from "@/types/User";
import Input from "@/components/Input";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Thêm state để quản lý loading và lỗi
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const user = useSelector((state: RootState) => state.user.user);

  useEffect(() => {
    if (!user) return;
    if (user.role === "user") navigate("/home");
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true); // Bắt đầu loading
    setErrorMessage(null); // Reset lỗi cũ

    try {
      const response: ApiResponse<User> = await loginUser(username, password);
      
      if (response.success && response.data) {
        dispatch(setUser(response.data));

        // Lấy giỏ hàng song song hoặc sau khi login
        try {
          const cartResponse = await CartService.getCart();
          if (cartResponse.success && cartResponse.data) {
            dispatch(setCart(cartResponse.data));
          }
        } catch (cartError) {
          console.error("Lỗi lấy giỏ hàng:", cartError);
          // Không block login nếu lỗi giỏ hàng
        }
        
        // Điều hướng sẽ được xử lý bởi useEffect ở trên khi user state thay đổi
      } else {
        setErrorMessage("Thông tin đăng nhập không chính xác.");
      }
    } catch (error: any) {
      setErrorMessage(error?.message || "Đã xảy ra lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setIsLoading(false); // Kết thúc loading dù thành công hay thất bại
    }
  };

  return (
    // 1. Background Gradient nhẹ nhàng thay vì màu đen
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-4">
      
      {/* 2. Box shadow mềm (shadow-2xl), bo góc lớn, nền trắng */}
      <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-2xl shadow-indigo-200/50 w-full max-w-md border border-white/20 relative overflow-hidden">
        
        {/* Trang trí nền (Optional): Vòng tròn mờ phía sau */}
        <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-[-50px] right-[-50px] w-32 h-32 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>

        <div className="relative">
            <h1 className="text-3xl text-center font-bold text-slate-800 mb-2">
            Chào mừng trở lại!
            </h1>
            <p className="text-center text-slate-500 mb-8 text-sm">
            Vui lòng đăng nhập để tiếp tục mua sắm
            </p>

            {/* Hiển thị lỗi nếu có */}
            {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errorMessage}
            </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
                type="text"
                id="username"
                name="username"
                label="Tên đăng nhập"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập username..."
                // Lưu ý: Input component của bạn cần hỗ trợ nhận className hoặc style props để chỉnh sửa thêm nếu cần
            />

            <Input
                type="password"
                id="password"
                name="password"
                label="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
            />

            {/* Nút đăng nhập với Gradient và hiệu ứng Hover/Active */}
            <button
                type="submit"
                disabled={isLoading}
                className={`
                w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all duration-300 transform
                ${isLoading 
                    ? "bg-slate-400 cursor-not-allowed" 
                    : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:translate-y-0"
                }
                `}
            >
                {isLoading ? (
                <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Đang xử lý...
                </span>
                ) : (
                "Đăng nhập"
                )}
            </button>
            </form>
            
            {/* Link phụ */}
            <div className="mt-6 text-center text-sm text-slate-500">
                Chưa có tài khoản?{" "}
                <a href="/register" className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline">
                    Đăng ký ngay
                </a>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;