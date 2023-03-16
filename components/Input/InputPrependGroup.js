import { useState } from "react";

export default function InputPrependGroup({
    prefix = '', // '$',
    sufix = '', // '%',
    label,
    name,
    defaultValue,
    placeholder,
    disabled = false,
    ...props
}) {

    // const [value, setValue] = useState(0);

    // const addCommas = num => num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    // const removeNonNumeric = num => num.toString().replace(/[^0-9]/g, "");
  
    // const handleChange = event =>
    //   setValue(addCommas(removeNonNumeric(event.target.value)));
    // }

    // function thousandSeprator(amount) {
    // 	if (amount !== 'c' || amount !== undefined || amount !== 0 || amount !== '0' || amount !== null) {
    //     return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    // } else {
    //     return amount;
    // }cccc
    // }

    return (
      <div>
        {!!label && (
            <label htmlFor={label} className="block text-sm font-medium leading-6 text-gray-900">
            {label}
            </label>
        )}
        <div className="relative mt-2 rounded-md shadow-sm">
            {prefix && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <span className="text-gray-500 sm:text-sm">{prefix}</span>
            </div>
            )}
            <input
                type="text"
                name={name}
                id={name}
                className={ (sufix && "pr-8 ") + (prefix && "pl-10 ") + "w-full block text-right w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"}
                aria-describedby="price-currency"
                {...props}
            />
            {sufix && (

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                <span className="text-gray-500 sm:text-sm" id="price-currency">
                    {sufix}
                </span>
            </div>
            )}
        </div>
      </div>
    )
  }
  