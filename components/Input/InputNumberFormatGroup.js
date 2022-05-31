import NumberFormat from 'react-number-format';

export default function InputNumberFormatGroups({
    label,
    name,
    // defaultValue,
    placeholder,
    ...props
}) {
    return (
      <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="mt-1">
          <NumberFormat
            name={name}
            id={name}
            placeholder={placeholder}
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            {...props}
          />
        </div>
      </div>
    )
  }