
import { useEffect, useState } from 'react'
import Select from 'react-select'

export default function SelectGroup({
    label,
    name,
    placeholder,
    options,
    onChange,
    defaultValue,
    isMulti = false,
    ...props
}) {
   const [body, setBody] = useState('')
   useEffect(() => {
     setBody(document.querySelector("body"))
   }, [])
    return (
      <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="mt-1">
          <Select
              isMulti={isMulti}
              name={name}
              id={name}
              options={options}
              onChange={onChange}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              defaultValue={defaultValue}
              menuPosition={'fixed'} 
              // menuPortalTarget={document.body} 
              menuPortalTarget={body} 
              styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
              {...props}
            />
        </div>
      </div>
    )
  }