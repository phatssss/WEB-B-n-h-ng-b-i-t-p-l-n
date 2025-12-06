import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as CartService from "@/services/CartService";
import * as InvoiceService from "@/services/InvoiceService";
import { setCart } from "@/store/CartReducer";
import type { AppDispatch, RootState } from "@/store/store";
import type { LocalCartItem } from "@/types/Cart";
import { formatPrice } from "@/helpers/formatPrice";

// Sử dụng React Icons (Material Design) để đồng bộ với dự án của bạn
import { 
  MdDelete, 
  MdRemove, 
  MdAdd, 
  MdShoppingCart, 
  MdArrowBack,
  MdLocalShipping,
  MdCheckCircle,
  MdVerified,
  MdReceipt
} from "react-icons/md";

const CartPage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  // Định nghĩa kiểu rõ ràng cho cartList để tránh lỗi item.product
  const cartList: LocalCartItem[] = useSelector(
    (state: RootState) => state.cart
  );
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const response = await CartService.getCart();
        if (response.success && response.data) {
          dispatch(setCart(response.data));
        }
      } catch (error) {
        console.error("Lỗi tải giỏ hàng:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [dispatch]);

  const total: number = cartList.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  const handleRemove = async (_id: string) => {
    if (window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
      try {
        const response = await CartService.removeFromCart(_id);
        if (response.success && response.data) {
          dispatch(setCart(response.data));
        }
      } catch (error) {
        console.error("Lỗi xóa sản phẩm:", error);
      }
    }
  };

  const handleClear = async () => {
    if (window.confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng?")) {
      try {
        const response = await CartService.clearCart();
        if (response.success && response.data) {
          dispatch(setCart(response.data));
        }
      } catch (error) {
        console.error("Lỗi xóa giỏ hàng:", error);
      }
    }
  };

  const handleUpdateQuantity = async (
    productId: string,
    newQuantity: number
  ) => {
    try {
      if (newQuantity <= 0) {
        // Nếu giảm về 0 thì gọi hàm xóa (nhưng cần confirm ở handleRemove nên có thể xử lý riêng nếu muốn UX mượt hơn)
        // Ở đây ta chặn không cho giảm dưới 1 hoặc gọi API update với số lượng 0 nếu backend hỗ trợ xóa
        if (window.confirm("Bạn muốn xóa sản phẩm này?")) {
            const response = await CartService.removeFromCart(productId); // Lưu ý: API cần ID của cart item hay product ID tùy logic backend
             if (response.success && response.data) dispatch(setCart(response.data));
        }
        return;
      }

      const response = await CartService.updateCartItem(productId, newQuantity);
      if (response.success && response.data) {
        dispatch(setCart(response.data));
      }
    } catch (error) {
        console.error("Lỗi cập nhật số lượng:", error);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập để thanh toán!");
      navigate("/login");
      return;
    }

    if (cartList.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }

    const products = cartList.map((item) => ({
      productId: item.product._id,
      quantity: item.quantity,
      price: item.product.price,
    }));

    try {
      const response = await InvoiceService.createInvoice(
        user._id,
        products,
        true
      );

      if (response.success) {
        alert("Đặt hàng thành công!");
        navigate("/invoices");
      } else {
        alert("Đặt hàng thất bại!");
      }
    } catch (error: any) {
      alert("Có lỗi xảy ra: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-600"></div>
          <div className="text-indigo-600 text-sm font-medium">Đang tải giỏ hàng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <span className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
                <MdShoppingCart size={28} />
              </span>
              Giỏ hàng của bạn
            </h2>
            <p className="text-gray-500 mt-2 ml-1">
              Bạn đang có <strong className="text-indigo-600">{cartList.length}</strong> sản phẩm trong giỏ hàng
            </p>
          </div>
          
          {cartList.length > 0 && (
            <button
              onClick={handleClear}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 border border-red-100 rounded-xl font-medium hover:bg-red-100 hover:shadow-sm transition-all active:scale-95"
            >
              <MdDelete size={18} />
              Xóa tất cả
            </button>
          )}
        </div>

        {cartList.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartList.map((item) => (
                <div
                  key={item._id}
                  className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300 group"
                >
                  <div className="flex gap-4 sm:gap-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 overflow-hidden rounded-xl bg-gray-100 border border-gray-100 p-2">
                      <img
                        src={item.product.thumbnail}
                        alt={item.product.title}
                        className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          // Fix lỗi TypeScript: ép kiểu e.currentTarget thành HTMLImageElement
                          const target = e.currentTarget as HTMLImageElement;
                          target.src = "https://via.placeholder.com/96?text=No+Image";
                        }}
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="text-base sm:text-lg font-bold text-gray-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                            {item.product.title}
                          </h3>
                          <button
                            onClick={() => handleRemove(item._id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa sản phẩm"
                          >
                            <MdDelete size={20} />
                          </button>
                        </div>
                        <p className="text-gray-500 text-sm mt-1">
                            Mã SP: #{item.product._id.slice(-6).toUpperCase()}
                        </p>
                      </div>

                      {/* Price & Quantity Control */}
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-4">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1 shadow-inner">
                                <button
                                    onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                                    className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm disabled:opacity-50"
                                >
                                    <MdRemove size={16} />
                                </button>
                                <span className="text-gray-800 font-bold min-w-[2rem] text-center text-sm">
                                    {item.quantity}
                                </span>
                                <button
                                    onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                                    className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm"
                                >
                                    <MdAdd size={16} />
                                </button>
                            </div>
                            <span className="text-xs text-gray-400">
                                {formatPrice(item.product.price)} / cái
                            </span>
                        </div>

                        <div className="text-right">
                          <p className="text-lg sm:text-xl font-bold text-indigo-600">
                            {formatPrice(item.product.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-md sticky top-6 space-y-6">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 pb-4 border-b border-gray-100">
                  <MdReceipt size={20} className="text-indigo-600"/>
                  Tóm tắt đơn hàng
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Tạm tính</span>
                    <span className="font-medium">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Phí vận chuyển</span>
                    <span className="text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-md">Miễn phí</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Giảm giá</span>
                    <span className="font-medium">0 ₫</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex justify-between items-end">
                    <span className="text-gray-600 font-medium">Tổng cộng</span>
                    <div className="text-right">
                        <span className="block text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {formatPrice(total)}
                        </span>
                        <span className="text-xs text-gray-400">(Đã bao gồm VAT)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                    <button
                    onClick={handleCheckout}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                    Tiến hành thanh toán
                    <MdArrowBack size={18} className="rotate-180" />
                    </button>

                    <button
                    onClick={() => navigate("/")}
                    className="block w-full bg-indigo-50 text-indigo-600 py-3.5 rounded-xl font-semibold hover:bg-indigo-100 transition-colors text-center"
                    >
                    Tiếp tục mua hàng
                    </button>
                </div>

                {/* Trust Badges */}
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="space-y-3 text-xs text-gray-500 font-medium">
                    <div className="flex items-center gap-2">
                      <MdLocalShipping size={16} className="text-indigo-500" />
                      <span>Miễn phí vận chuyển đơn từ 500k</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MdCheckCircle size={16} className="text-green-500" />
                      <span>Đổi trả miễn phí trong 30 ngày</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MdVerified size={16} className="text-blue-500" />
                      <span>Bảo hành chính hãng 12 tháng</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white border border-gray-100 rounded-2xl p-12 shadow-sm text-center max-w-2xl mx-auto mt-10">
            <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <MdShoppingCart className="text-indigo-400" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Giỏ hàng của bạn đang trống
            </h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">
              Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ hàng. Hãy khám phá thêm các sản phẩm tuyệt vời nhé!
            </p>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-95"
            >
              <MdArrowBack size={18} />
              Khám phá sản phẩm
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;