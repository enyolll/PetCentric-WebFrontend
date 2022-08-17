import { useRef } from "react"

export default function InputGroups({
    label,
    name,
    defaultValue,
    placeholder,
    disabled = false,
    withResetButton = false,
    ...props
}) {

    const inputRef = useRef()

    return (
      <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="mt-1 inline-flex space-x-4 w-full">
          <input
            ref={inputRef}
            type={props.type || "text"}
            name={name}
            defaultValue={defaultValue}
            id={name}
            className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md ${disabled ? "bg-gray-100 text-gray-400" : ""}`}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={false}
            {...props}
          />
          {withResetButton &&
            <button
              type="button"
              onClick={() => inputRef.current.value = ''}
              className="px-2 bg-blueGray-800 text-white w-4 h-4"
            >
              <i className="fas fa-arrow-rotate-left"></i>
            </button>
          }
        </div>
      </div>
    )
  }