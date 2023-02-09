
export default function Button({children, className, outlined = false, ...props}){

    let classNameComponent = "disabled:opacity-50  text-sm font-bold uppercase px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 w-full ease-linear transition-all duration-150 " + (
        outlined 
            ? 'bg-white text-blueGray-800 border border-blueGray-600 active:bg-blueGray-600 '
            : 'bg-blueGray-800 text-white border border-blueGray-600 active:bg-blueGray-600 '
    )
    
    if(props.disabled)
        classNameComponent += " opacity-50 cursor-not-allowed"
      
    return <button
        // className="disabled:opacity-50 cursor-not-allowed bg-blueGray-800 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 w-full ease-linear transition-all duration-150"
        className={className + ' ' + classNameComponent}

        {...props}
    >
        {children}
    </button>
}