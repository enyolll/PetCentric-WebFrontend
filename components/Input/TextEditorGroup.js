import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css'
const QuillNoSSRWrapper = dynamic(import('react-quill'), {	
	ssr: false,
	loading: () => <p>Loading ...</p>,
})

export default function TextEditorGroup({
    label,
    name,
    // defaultValue,
    placeholder,
    // handleChangeField,
    ...props
}) {
    return (
      <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <div className="mt-1" style={{ height: '40vh' }}>
          <QuillNoSSRWrapper  
              // type={props.type || "text"}
              id={name}
              name={name}
              // defaultValue={defaultValue}
              placeholder={placeholder}
              {...props}


              theme="snow" 
              style={{ height: '30vh' }}
              // onChange={handleChangeField}
              {...props}
          /> 
        </div>
      </div>
    )
  }