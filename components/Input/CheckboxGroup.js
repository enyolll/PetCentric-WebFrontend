
export default function CheckboxGroup({
    data,
    label,
    name,
    onChange,
    defaultValues,
    ...props
}) {
    return (
      <div role="group" aria-labelledby="label-notifications">
        <div className="sm:grid sm:grid-cols-3 sm:gap-4 sm:items-baseline">
          <div>
              <div
              className="text-base font-medium text-gray-900 sm:text-sm sm:text-gray-700"
              id="label-notifications"
              >
              {label}
              </div>
          </div>
          <div className="sm:col-span-2">
            <div className="max-w-lg">
            <div className="mt-4 space-y-4">
                {data && data.map((data, index) => (
                  <div className="flex items-center" key={index}>
                    <input
                        id={`data-${index}`}
                        name="data"
                        type="checkbox"
                        value={data.id}
                        onChange={onChange}
                        className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                        defaultChecked={() => {
                          console.log(defaultValues)
                          defaultValues.map(item=>item.toString()).includes(data.id)
                        } }
                        // defaultChecked={true}
                        // {...props}
                    />
                    <label htmlFor={`data-${index}`} className="ml-3 block text-sm font-medium text-gray-700">
                        {data.name}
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