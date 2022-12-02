
export default function TextareaGroup({
    label,
    name,
    rows,
    defaultValue,
    placeholder,
    disabled = false,
    ...props
}) {

    return (
      <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="mt-1">
          <textarea
            type={props.type || "text"}
            name={name}
            id={name}
            rows={rows}
            className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md ${disabled ? "bg-gray-100 text-gray-400" : ""}`}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={false}
            {...props}
          >
            {defaultValue}
          </textarea>
        </div>
      </div>
    )
  }