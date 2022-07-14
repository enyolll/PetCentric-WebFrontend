
export default function CheckboxGroup({
    data,
    label,
    name,
    onChange,
    defaultValues,
    values = [],
    onCheckAll,
    ...props
}) {
    return (
      <div role="group" aria-labelledby="label-notifications">
        <div className="sm:grid sm:grid-cols-1 sm:gap-4 sm:items-baseline">
          <div className="sm:col-span-2">
              <div
              className="text-base font-medium text-gray-900 sm:text-sm sm:text-gray-700"
              id="label-notifications"
              >
              {label}
              </div>
          </div>
          <div className="sm:col-span-2">
            {/* {onCheckAll !== null  &&  */}
              <div className="px-2 w-full flex justify-end items-center space-x-4">
              
                <label htmlFor="check-all" className="mr-3 block text-sm font-medium text-gray-700">
                    Check All
                </label>
                <input 
                 id="check-all"
                  type="checkbox" 
                  onChange={onCheckAll}
                  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"      
                />
              </div>
            {/* } */}
            <div className="max-w-full">
            <div className="grid sm:grid-cols-2  gap-4 px-2 my-4 space-y-4 overflow-y-scroll w-full" style={{ maxHeight:'40vh' }}>
                {data && data.map((item, index) => (
                  <div className="flex items-center " key={index}>
                    <input
                        id={`data-${index}`}
                        name={name}
                        type="checkbox"
                        value={item.value}
                        onChange={onChange}
                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                        defaultChecked={(defaultValues === undefined) ? false : (defaultValues?.includes(item.value)) }
                        checked={values?.includes(item.value) ? true : false}
                        
                        // defaultChecked={true}
                        // {...props}
                    />
                    <label htmlFor={`data-${index}`} className="ml-3 block text-sm font-medium text-gray-700">
                        {item.label}
                    </label>
                  </div>
                ))}
              
            </div>
            </div>
          </div>
        </div>
      </div>
    )
  }