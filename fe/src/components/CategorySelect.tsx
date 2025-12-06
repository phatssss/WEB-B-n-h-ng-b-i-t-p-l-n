

interface Category {
  value: string;
  label: string;
}

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  categories: Category[];
}

const CategorySelect = ({
  value,
  onChange,
  categories,
}: CategorySelectProps) => {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      {categories.map((category) => {
        const isActive = category.value === value;
        
        return (
          <button
            key={category.value}
            type="button"
            onClick={() => onChange(category.value)}
            className={`
              relative px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 border
              flex items-center justify-center
              ${
                isActive
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 transform -translate-y-0.5"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-indigo-300 hover:text-indigo-600"
              }
            `}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
};

export default CategorySelect;