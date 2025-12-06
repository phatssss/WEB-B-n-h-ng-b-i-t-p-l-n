import { useEffect, useState } from "react";

import type { Invoice } from "@/types/Invoice";
import * as InvoiceService from "@/services/InvoiceService";
import { formatPrice } from "@/helpers/formatPrice";
import { MdReceipt, MdShoppingBag, MdPerson } from "react-icons/md";

const AdminInvoice = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        const response = await InvoiceService.getAllInvoices();
        if (response.success && response.data) {
          setInvoices(response.data);
        }
      } catch (error) {
        alert("Không thể tải danh sách hóa đơn!");
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
          <div className="text-gray-500 font-medium">Đang tải dữ liệu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center gap-4">
        <div className="bg-indigo-100 p-3 rounded-xl shadow-sm text-indigo-600">
          <MdReceipt size={32} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quản lý hóa đơn</h1>
          <p className="text-gray-500 mt-1">Tổng số {invoices.length} hóa đơn</p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <MdShoppingBag size={48} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Chưa có hóa đơn nào
          </h3>
          <p className="text-gray-500">Chưa có đơn hàng nào trong hệ thống</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <div
              key={invoice._id}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300"
            >
              <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-indigo-50 rounded text-indigo-600">
                        <MdReceipt size={18} />
                    </div>
                    <span className="text-gray-500 text-sm font-medium">
                      Mã đơn hàng: <span className="text-gray-800 font-bold uppercase">#{invoice._id.slice(-8)}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <MdPerson size={18} className="text-gray-400" />
                    <span className="text-gray-600 text-sm">
                      {typeof invoice.userId === "string"
                        ? `User ID: ${invoice.userId}`
                        : `Khách hàng: ${(invoice.userId as any).username}`}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs ml-7">
                    {new Date(invoice.createdAt || "").toLocaleString("vi-VN")}
                  </p>
                </div>
                <div className="text-left md:text-right w-full md:w-auto bg-gray-50 md:bg-transparent p-3 md:p-0 rounded-lg">
                  <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mb-1">Tổng tiền</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {formatPrice(invoice.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-gray-800 font-semibold mb-3 flex items-center gap-2">
                    <MdShoppingBag size={18} className="text-indigo-500"/>
                    Sản phẩm ({invoice.products.length})
                </h4>
                <div className="space-y-2">
                  {invoice.products.map((item, index) => {
                    const isPopulated = typeof item.productId !== "string";
                    const productTitle = isPopulated
                      ? (item.productId as any).title
                      : `SP #${(item.productId as string)
                          .slice(-8)
                          .toUpperCase()}`;

                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center bg-gray-50 rounded-xl p-3 border border-gray-100 hover:border-gray-200 transition-colors"
                      >
                        <div className="flex-1 pr-4">
                          <p className="text-gray-800 text-sm font-medium line-clamp-1">
                            {productTitle}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            Số lượng: <span className="font-semibold text-gray-700">{item.quantity}</span>
                          </p>
                        </div>
                        <div className="text-right whitespace-nowrap">
                          <p className="text-gray-800 font-semibold text-sm">
                            {formatPrice(item.price)}
                          </p>
                          <p className="text-gray-400 text-xs">
                            Thành tiền:{" "}
                            <span className="text-gray-600 font-medium">
                                {formatPrice(item.price * item.quantity)}
                            </span>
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
  );
};

export default AdminInvoice;