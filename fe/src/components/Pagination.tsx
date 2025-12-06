import { MdChevronLeft, MdChevronRight } from "react-icons/md";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-2 mt-8">
      {/* Nút Previous */}
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="
          p-2 rounded-lg border border-gray-200 bg-white text-gray-500 
          hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-500
          transition-all duration-200 shadow-sm
        "
      >
        <MdChevronLeft size={24} />
      </button>

      {/* Danh sách trang */}
      <div className="flex gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
           // Logic hiển thị thu gọn nếu có quá nhiều trang (Optional improvement)
           // Hiện tại giữ nguyên logic hiển thị tất cả như code cũ nhưng style lại
           
           const isActive = currentPage === page;
           
           return (
            <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`
                w-10 h-10 rounded-lg font-medium text-sm transition-all duration-200 flex items-center justify-center
                ${
                    isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 transform scale-105"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200"
                }
                `}
            >
                {page}
            </button>
           );
        })}
      </div>

      {/* Nút Next */}
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="
          p-2 rounded-lg border border-gray-200 bg-white text-gray-500 
          hover:bg-gray-50 hover:text-indigo-600 hover:border-indigo-200
          disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-500
          transition-all duration-200 shadow-sm
        "
      >
        <MdChevronRight size={24} />
      </button>
    </div>
  );
};

export default Pagination;