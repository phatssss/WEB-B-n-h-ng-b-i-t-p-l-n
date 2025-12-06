import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "@/store/store";
import type { Invoice } from "@/types/Invoice";
import * as InvoiceService from "@/services/InvoiceService";
import { formatPrice } from "@/helpers/formatPrice";
import { 
  MdArrowBack, 
  MdReceipt, 
  MdShoppingBag,
  MdAccessTime,
  MdAttachMoney,
  MdOutlineInventory2 
} from "react-icons/md";

const InvoiceList = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchInvoices = async () => {
      try {
        setLoading(true);
        const response = await InvoiceService.getInvoicesByUser(user._id);
        if (response.success && response.data) {
          const sortedInvoices = [...response.data].sort((a, b) => 
            new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime()
          );
          setInvoices(sortedInvoices);
        }
      } catch (error) {
        console.error("Lỗi tải hóa đơn:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-indigo-600"></div>
          <div className="text-indigo-600 text-sm font-medium">Đang tải dữ liệu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors w-fit"
          >
            <div className="p-2 rounded-full bg-white shadow-sm border border-gray-100 group-hover:border-indigo-100 transition-all">
              <MdArrowBack size={20} />
            </div>
            <span className="font-medium">Quay lại</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl shadow-md border border-indigo-50 text-indigo-600">
              <MdReceipt size={28} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 tracking-tight">
                Lịch sử đơn hàng
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Bạn có <span className="text-indigo-600 font-bold">{invoices.length}</span> đơn hàng đã đặt
              </p>
            </div>
          </div>
        </div>

        {/* Content Section */}
        {invoices.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center bg-white border border-gray-100 rounded-2xl p-12 text-center shadow-md">
            <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
              <MdShoppingBag size={48} className="text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Chưa có đơn hàng nào
            </h3>
            <p className="text-gray-500 mb-8 max-w-xs mx-auto">
              Giỏ hàng của bạn đang trống. Hãy khám phá các sản phẩm tuyệt vời của chúng tôi ngay!
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center gap-2"
            >
              <MdShoppingBag size={18} />
              Mua sắm ngay
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {invoices.map((invoice) => (
              <div
                key={invoice._id}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 group"
              >
                {/* Invoice Header */}
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between md:items-center gap-4 bg-gray-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="bg-white text-indigo-600 font-bold text-xs px-3 py-1 rounded-lg border border-indigo-100 shadow-sm font-mono">
                        #{invoice._id.slice(-8).toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1 text-gray-500 text-xs font-medium">
                        <MdAccessTime size={14} className="text-gray-400" />
                        {new Date(invoice.createdAt || "").toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-0.5">Tổng thanh toán</p>
                      <p className="text-xl font-bold text-indigo-600">
                        {formatPrice(invoice.totalAmount)}
                      </p>
                    </div>
                    <div className="hidden md:block bg-indigo-50 p-2 rounded-full text-indigo-600">
                      <MdAttachMoney size={20}/>
                    </div>
                  </div>
                </div>

                {/* Products List */}
                <div className="p-4 md:p-6 bg-white">
                  <div className="flex items-center gap-2 mb-4">
                    <MdOutlineInventory2 size={18} className="text-indigo-500" />
                    <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                      Danh sách sản phẩm ({invoice.products.length})
                    </h4>
                  </div>
                  
                  <div className="space-y-0 divider-y divide-gray-100">
                    {invoice.products.map((item, index) => {
                      const isPopulated = typeof item.productId !== "string";
                      const productTitle = isPopulated
                        ? (item.productId as any).title
                        : `Sản phẩm #${(item.productId as string).slice(-6)}`;

                      return (
                        <div
                          key={index}
                          className="flex justify-between items-center py-4 px-2 hover:bg-gray-50 rounded-lg transition-colors group/item"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-sm border border-gray-200 group-hover/item:border-indigo-200 group-hover/item:bg-indigo-50 group-hover/item:text-indigo-500 transition-colors">
                              {index + 1}
                            </div>
                            <div>
                              <p className="text-gray-800 font-medium line-clamp-1 group-hover/item:text-indigo-700 transition-colors">
                                {productTitle}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                  x{item.quantity}
                                </span>
                                <span className="text-gray-400 text-xs">
                                  {formatPrice(item.price)} / cái
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right pl-4">
                            <p className="text-gray-800 font-bold">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceList;