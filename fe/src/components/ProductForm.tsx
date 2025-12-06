import { formatPrice } from "@/helpers/formatPrice";
import { generateSlug } from "@/helpers/generateSlug";
import type { ProductForm as ProductFormType } from "@/types/Product";
import Input from "@/components/Input";
import TextArea from "@/components/TextArea";
import { MdArrowBack, MdSave, MdImage } from "react-icons/md";
import { useNavigate } from "react-router-dom";

interface ProductFormProps {
  mode: "create" | "edit";
  formData: ProductFormType;
  loading: boolean;
  onFormDataChange: (formData: ProductFormType) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const ProductForm = ({
  mode,
  formData,
  loading,
  onFormDataChange,
  onSubmit,
}: ProductFormProps) => {
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      onFormDataChange({
        ...formData,
        [name]: checked,
      });
    } else {
      onFormDataChange({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    onFormDataChange({
      ...formData,
      title,
      slug: generateSlug(title),
    });
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/admin/products")}
          className="p-2.5 bg-white border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200 rounded-xl transition-all shadow-sm"
        >
          <MdArrowBack size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {mode === "create" ? "Tạo sản phẩm mới" : "Chỉnh sửa sản phẩm"}
          </h2>
          <p className="text-gray-500 mt-1 text-sm">
            {mode === "create"
              ? "Điền thông tin chi tiết để tạo sản phẩm"
              : "Cập nhật các thông tin thay đổi cho sản phẩm"}
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột trái */}
          <div className="lg:col-span-2 space-y-6">
            {/* Thông tin cơ bản */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
                Thông tin cơ bản
              </h3>

              <Input
                type="text"
                name="title"
                label="Tên sản phẩm"
                value={formData.title}
                onChange={handleTitleChange}
                placeholder="VD: Giày thể thao Nike Air Max"
                required
              />

              <Input
                type="text"
                name="slug"
                label="Đường dẫn (Slug)"
                value={formData.slug}
                onChange={handleChange}
                placeholder="giay-the-thao-nike-air-max"
                helperText="Tự động tạo từ tên sản phẩm"
              />

              <TextArea
                name="description"
                label="Mô tả"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Mô tả chi tiết về sản phẩm..."
              />
            </div>

            {/* Giá & Khuyến mãi */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
                Giá & Khuyến mãi
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  type="number"
                  name="price"
                  label="Giá bán (VNĐ)"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="1800000"
                  min="0"
                  required
                />

                <Input
                  type="number"
                  name="discountPercentage"
                  label="Giảm giá (%)"
                  value={formData.discountPercentage}
                  onChange={handleChange}
                  placeholder="12"
                  min="0"
                  max="100"
                />
              </div>

              {formData.price && Number(formData.price) > 0 && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-800 font-medium text-sm">Giá sau giảm:</span>
                    <div className="text-right">
                      <div className="text-xl font-bold text-indigo-600">
                        {formatPrice(
                          Number(formData.price) -
                            (Number(formData.price) *
                              Number(formData.discountPercentage)) /
                              100
                        )}
                      </div>
                      {Number(formData.discountPercentage) > 0 && (
                        <div className="text-sm text-indigo-400 line-through mt-0.5">
                          {formatPrice(Number(formData.price))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tồn kho & Đánh giá */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
                Tồn kho & Đánh giá
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  type="number"
                  name="stock"
                  label="Số lượng tồn kho"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="40"
                  min="0"
                  required
                />

                <Input
                  type="number"
                  name="rating"
                  label="Đánh giá (1-5 sao)"
                  value={formData.rating}
                  onChange={handleChange}
                  placeholder="4.8"
                  min="1"
                  max="5"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* Cột phải */}
          <div className="space-y-6">
            {/* Trạng thái */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
                Trạng thái
              </h3>

              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-300 bg-white transition-all checked:border-indigo-600 checked:bg-indigo-600 hover:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  />
                  <svg
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div>
                  <div className="text-gray-800 font-medium group-hover:text-indigo-600 transition-colors">
                    Hiển thị sản phẩm
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    Sản phẩm sẽ xuất hiện trên trang chủ
                  </div>
                </div>
              </label>
            </div>

            {/* Hình ảnh */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
                Hình ảnh
              </h3>

              <Input
                type="url"
                name="thumbnail"
                label="URL hình ảnh"
                value={formData.thumbnail}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />

              {formData.thumbnail ? (
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm group relative">
                  <img
                    src={formData.thumbnail}
                    alt="Preview"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <div className="text-center p-4">
                    <div className="bg-white p-3 rounded-full shadow-sm inline-block mb-3 border border-gray-100">
                      <MdImage className="text-gray-400" size={32} />
                    </div>
                    <p className="text-sm font-medium text-gray-500">
                      Chưa có hình ảnh
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Nhập URL để xem trước
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3.5 rounded-xl font-bold shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <MdSave size={20} />
                {loading
                  ? mode === "create"
                    ? "Đang lưu..."
                    : "Đang cập nhật..."
                  : mode === "create"
                  ? "Tạo sản phẩm"
                  : "Cập nhật sản phẩm"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="w-full px-6 py-3.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-semibold hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm"
              >
                Hủy bỏ
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;