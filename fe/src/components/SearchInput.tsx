import { MdSearch } from "react-icons/md";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchInput = ({
  value,
  onChange,
  placeholder = "Tìm kiếm sản phẩm...",
}: SearchInputProps) => {
  return (
    <div className="flex-1 relative group">
      <MdSearch
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-300 group-focus-within:text-indigo-600"
        size={22}
      />
      
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full pl-12 pr-4 py-3 
          bg-gray-50 border border-gray-200 rounded-xl 
          text-gray-800 placeholder-gray-400 
          
          transition-all duration-300
          
          hover:bg-white hover:border-gray-300 hover:shadow-sm
          
          focus:bg-white focus:border-indigo-500 focus:outline-none 
          focus:ring-4 focus:ring-indigo-500/10
        "
      />
    </div>
  );
};

export default SearchInput;