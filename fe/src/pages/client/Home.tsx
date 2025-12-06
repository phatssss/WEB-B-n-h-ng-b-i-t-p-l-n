import { getAllProducts } from "@/services/ProductService";
import * as CartService from "@/services/CartService";
import * as InvoiceService from "@/services/InvoiceService";
import { setCart } from "@/store/CartReducer";
import type { AppDispatch, RootState } from "@/store/store";
import type { Product } from "@/types/Product";
import type { ApiResponse } from "@/types/Response";
import { formatPrice } from "@/helpers/formatPrice";
import SearchInput from "@/components/SearchInput";
import CategorySelect from "@/components/CategorySelect";
import Pagination from "@/components/Pagination";
import { CATEGORIES } from "@/constants/categories";
import {
  MdShoppingCart,
  MdStar,
  MdAttachMoney,
  MdFlashOn,
  MdCheckCircle,
} from "react-icons/md";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 8;

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params: Record<string, string> = {
          page: currentPage.toString(),
          limit: itemsPerPage.toString(),
        };

        if (debouncedSearchTerm) params.search = debouncedSearchTerm;
        if (selectedCategory && selectedCategory !== "all")
          params.category = selectedCategory;

        const response: ApiResponse<Product[]> = await getAllProducts(params);

        if (response.success && response.data) {
          setProducts(response.data);
          if (response.totalPages) {
            setTotalPages(response.totalPages);
          }
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, debouncedSearchTerm, selectedCategory]);

  const handleAddToCart = async (product: Product) => {
    try {
      const response = await CartService.addToCart(product._id);
      if (response.success && response.data) {
        dispatch(setCart(response.data));
        alert("Đã thêm vào giỏ hàng!");
      }
    } catch (error) {
      alert("Thêm vào giỏ hàng thất bại!");
    }
  };

  const handleBuyNow = async (product: Product) => {
    if (!user) {
      alert("Vui lòng đăng nhập!");
      navigate("/login");
      return;
    }

    const discountedPrice =
      product.discountPercentage > 0
        ? calculateDiscountedPrice(product.price, product.discountPercentage)
        : product.price;

    const products = [
      {
        productId: product._id,
        quantity: 1,
        price: discountedPrice,
      },
    ];

    try {
      const response = await InvoiceService.createInvoice(
        user._id,
        products,
        false
      );

      if (response.success) {
        alert("Đặt hàng thành công!");
        navigate("/invoices");
      } else {
        alert("Đặt hàng thất bại!");
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Có lỗi xảy ra!");
    }
  };

  const calculateDiscountedPrice = (price: number, discount: number) => {
    return price - (price * discount) / 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-indigo-600 font-medium">
          <svg
            className="animate-spin h-6 w-6"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Đang tải dữ liệu sản phẩm...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white p-4 rounded-xl shadow-md flex flex-col md:flex-row gap-4">
          <SearchInput
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              setCurrentPage(1);
            }}
          />
        </div>
        <CategorySelect
          value={selectedCategory}
          onChange={(value) => {
            setSelectedCategory(value);
            setCurrentPage(1);
          }}
          categories={CATEGORIES}
        />
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Sản Phẩm Nổi Bật
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const discountedPrice = calculateDiscountedPrice(
                product.price,
                product.discountPercentage
              );

              return (
                <div
                  onClick={() => navigate(`products/${product._id}`)}
                  key={product._id}
                  className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer border border-gray-100"
                >
                  {/* Phần ảnh */}
                  <div className="relative overflow-hidden w-full h-64 bg-gray-100 flex items-center justify-center p-4">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />

                    {product.discountPercentage > 0 && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                        -{product.discountPercentage}%
                      </div>
                    )}

                    <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-md text-gray-700 px-2.5 py-1 rounded-full text-xs font-medium shadow-sm flex items-center gap-1">
                      <MdCheckCircle size={12} className="text-green-500" /> Còn{" "}
                      {product.stock}
                    </div>
                  </div>

                  {/* Phần thông tin */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-full">
                        <MdStar className="text-yellow-400" size={16} />
                        <span className="text-gray-800 font-semibold text-sm">
                          {product.rating}
                        </span>
                      </div>
                      <span className="text-gray-400 text-xs">
                        ({product.stock} đánh giá)
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-800 line-clamp-2 min-h-14 group-hover:text-indigo-600 transition-colors">
                      {product.title}
                    </h3>

                    <div className="pt-2 border-t border-gray-100">
                      {product.discountPercentage > 0 ? (
                        <div className="flex items-end gap-2">
                          <span className="text-2xl font-bold text-red-600">
                            {formatPrice(discountedPrice)}
                          </span>
                          <span className="text-gray-400 line-through text-sm mb-1">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-2xl font-bold text-gray-800">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 pt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          user ? handleBuyNow(product) : navigate("/login");
                        }}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-2.5 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                      >
                        {user ? "Mua ngay" : "Đăng nhập để mua"}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          user ? handleAddToCart(product) : navigate("/login");
                        }}
                        className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-2.5 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 border border-indigo-100 hover:border-indigo-200 active:scale-95"
                      >
                        {user ? (
                          <>
                            <MdShoppingCart size={18} />
                            <span>Thêm giỏ hàng</span>
                          </>
                        ) : (
                          <span className="text-sm">Đăng nhập để thêm giỏ</span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex justify-center">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              // Đảm bảo Pagination component hỗ trợ style mới
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          {/* Cam kết 1 */}
          <div className="bg-white rounded-2xl p-6 text-center shadow-md border border-indigo-50 hover:shadow-lg transition-shadow group">
            <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-600 transition-colors duration-300">
              <MdCheckCircle
                size={32}
                className="text-indigo-600 group-hover:text-white transition-colors duration-300"
              />
            </div>
            <h3 className="text-gray-800 font-bold text-lg mb-2">
              Chính hãng 100%
            </h3>
            <p className="text-gray-500 text-sm">
              Cam kết sản phẩm chính hãng, bảo hành đầy đủ
            </p>
          </div>

          {/* Cam kết 2 */}
          <div className="bg-white rounded-2xl p-6 text-center shadow-md border border-purple-50 hover:shadow-lg transition-shadow group">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-600 transition-colors duration-300">
              <MdAttachMoney
                size={32}
                className="text-purple-600 group-hover:text-white transition-colors duration-300"
              />
            </div>
            <h3 className="text-gray-800 font-bold text-lg mb-2">
              Giá tốt nhất
            </h3>
            <p className="text-gray-500 text-sm">
              Cam kết giá rẻ nhất thị trường
            </p>
          </div>

          {/* Cam kết 3 */}
          <div className="bg-white rounded-2xl p-6 text-center shadow-md border border-blue-50 hover:shadow-lg transition-shadow group">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-600 transition-colors duration-300">
              <MdFlashOn
                size={32}
                className="text-blue-600 group-hover:text-white transition-colors duration-300"
              />
            </div>
            <h3 className="text-gray-800 font-bold text-lg mb-2">
              Giao hàng nhanh
            </h3>
            <p className="text-gray-500 text-sm">Miễn phí ship đơn từ 500k</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
