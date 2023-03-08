import {parse} from 'postcss';
import {useEffect, useState} from 'react'
import {renderToString} from 'react-dom/server'

const color = 'light'

const getIndex = (obj, i) => !!obj[i] ? obj[i] : ''
const getNestedDottedObject = (dotted, obj) => dotted.split('.').reduce(getIndex, obj)
// 'a'.split('.').reduce(getIndex, a)

export default function Table({
                                  columns = [{
                                      name: '',
                                      text: '',
                                  }],
                                  rows,
                                  setRows,
                                  pagination = 15,
                                  onShowCallback,
                                  onEditCallback,
                                  onDeleteCallback,
                                  otherRawAction,
                                  customClass,
                                  ...props
                              }) {
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState({
        column: null,
        asc: true,
    });
    const [currentPage, setCurrentPage] = useState(1);
    // const [numberPagination, setNumberPagination] = useState(
    //     [...(new Array(pagination))].map((item, index) => (index+1))
    // )

    const sortTable = (column) => {
        let sorted = rows;
        if (sort.asc) {
            // if(!!column?.render) 
            //     sorted = rows.sort( (a,b) => (column.render(b) >= column.render(a)) ? 1 : -1 ) 
            // else
            sorted = rows.sort((a, b) => (typeof eval('b.' + column.name) === 'number')
                ? (eval('b.' + column.name) >= eval('a.' + column.name) ? 1 : -1)
                : ((eval('b.' + column.name) ?? '')?.toLowerCase() >= (eval('a.' + column.name) ?? '')?.toLowerCase() ? 1 : -1)
            )

        } else {
            // if(!!column?.render) 
            //     sorted = rows.sort( (a,b) => (column.render(a) < column.render(b)) ? 1 : -1 ) 
            // else
            sorted = rows.sort((a, b) => (typeof eval('b.' + column.name) === 'number')
                ? (eval('b.' + column.name) < eval('a.' + column.name) ? 1 : -1)
                : ((eval('b.' + column.name) ?? '')?.toLowerCase() < (eval('a.' + column.name) ?? '')?.toLowerCase() ? 1 : -1)
            )

        }
        // const sorted = rows.sort((a,b) => (getNestedDottedObject(column.name, b) < getNestedDottedObject(column.name, a)))
        // console.log( getNestedDottedObject(column.name, sorted))
        // const sorted = rows.sort((a,b) => {
        //     if(sort.asc){
        //         // if(!!column?.render) 
        //         //     return ('' + b?.render).localeCompare(a?.render)
        //         // else
        //         //     return eval('b.' + column.name) > eval('a.' + column.name)
        //             return getNestedDottedObject(column.name, b) > getNestedDottedObject(column.name, a)
        //     }else{
        //         // if(!!column?.render) 
        //         //     return ('' + a?.render).localeCompare(b?.render)
        //         // else
        //         //     return eval('b.' + column.name) < eval('a.' + column.name)
        //             return getNestedDottedObject(column.name, b) < getNestedDottedObject(column.name, a)
        //     }
        //     // (column?.render !== undefined) ? (
        //     //     (sort.asc)
        //     //         ? (eval('a.' + column?.name)?.toString().toLowerCase() > eval('a.' + column?.name)?.toString().toLowerCase() ? 1 : -1)
        //     //         : (eval('a.' + column?.name)?.toString().toLowerCase() < eval('a.' + column?.name)?.toString().toLowerCase() ? 1 : -1 )
        //     // ) : (
        //     //     (sort.asc)
        //     //         ? (column?.render?.toString().toLowerCase() > column?.render?.toString().toLowerCase() ? 1 : -1)
        //     //         : (column?.render?.toString().toLowerCase() < column?.render?.toString().toLowerCase() ? 1 : -1 )
        //     // )   
        // })
        setRows(sorted)
        setSort({
            column: column.name,
            asc: !sort.asc
        })
        setCurrentPage(1)
    }

    const filteredRows = rows
        .filter(item => columns.some(column => {
            {/* const condition = item[column.name]?.toString().toLowerCase().includes(search) */
            }
            const condition = (column?.render !== undefined)
                ? renderToString(column.render(item))?.toString().toLowerCase().includes(search)
                : eval('item.' + column.name)?.toString().toLowerCase().includes(search)
            return (condition === undefined) ? false : condition
        }))

    const numberPagination = Math.ceil(filteredRows.length / pagination)

    return <>

        <div className="flex justify-end m-3">
            <input
                type="text"
                name="search"
                id="search"
                placeholder="search"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-3/12 sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => {
                    setSearch(e.target.value)
                    setCurrentPage(1)
                }}
            />
        </div>
        <div className="block overflow-x-scroll w-full">
            <table className="table-auto w-full">
                <thead>
                <tr className="py-0 relative grid grid-flow-col items-stretch" style={{ gridAutoColumns: 'minmax(0, 4fr)' }}>
                    {columns.map((column, index) => (
                        <th
                            key={index}
                            className={
                                "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100 cursor-pointer  " +
                                (color === "light"
                                    ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                                    : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                            }
                            onClick={() => sortTable(column)}
                        >
                            {`${column.text} `}
                            {sort.column === column.name && (sort.asc ? (
                                <i className="fas fa-sort-down"></i>
                            ) : (
                                <i className="fas fa-sort-up"></i>
                            ))}
                        </th>
                    ))}
                    {(onEditCallback !== undefined || onDeleteCallback !== undefined || onShowCallback !== undefined || otherRawAction !== undefined) && (
                        <th
                            style={{ width: 'max-content', flexWrap:'nowrap' }}
                            className={
                                "sticky right-0  px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-center   " +
                                (color === "light"
                                    ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                                    : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                            }
                        >Action</th>
                    )}
                </tr>
                </thead>
                <tbody>
                {rows.length === 0 ? (
                    <tr>
                        <td colSpan={columns.length} className="text-center text-gray-500 py-5 italic">No Data</td>
                    </tr>
                ) : (
                    filteredRows
                        .slice(
                            0 + (currentPage - 1) * pagination,
                            pagination + (currentPage - 1) * pagination,
                        )
                        .map((item, index) => (
                            <>
                                <tr key={index} className="py-0 relative grid grid-flow-col items-stretch" style={{ gridAutoColumns: 'minmax(0, 4fr)' }}>
                                    {columns.map((column, indexColumn) =>
                                        column.name === 'no' ? (
                                            <th key={indexColumn}
                                                className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                                                {/* {item[column.name]} */}
                                                {(eval('item.' + column.name))}
                                            </th>
                                        ) : (
                                            <td key={indexColumn}
                                                className="border-t-0 px-8 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4"
                                                style={((indexColumn + 1) === columns.length) ? {paddingRight: '9rem'} : {}}
                                            >
                                                {column?.render
                                                    ? column.render(item)
                                                    : (eval('item.' + column.name))}
                                            </td>
                                        )
                                    )}
                                    {(onEditCallback !== undefined || onDeleteCallback !== undefined || onShowCallback !== undefined || otherRawAction !== undefined) && (
                                        <td style={{ width: 'max-content', flexWrap:'nowrap' }} className={'sticky h-full inset-y-0 right-0 bg-blueGray-50  align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-2  text-right flex flex-row justify-between items-center bg-center ' + customClass}>
                                            {/* <ActionDropdown
                                        // onShowAction={() => {}}
                                        // onEditAction={() => {router.push(`/membership/${item.id}/edit`)}}
                                        onEditAction={() => openEditModal(item)}
                                        onDeleteAction={() => handleDelete(item.id)}
                                        /> */}
                                            {(onShowCallback !== undefined) && (
                                                <button
                                                    // onClick={() => openEditModal(item)}
                                                    onClick={() => onShowCallback(item)}
                                                    className="bg-blueGray-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150"
                                                ><i className="fas fa-list"></i></button>
                                            )}

                                            {(onEditCallback !== undefined) && (
                                                <button
                                                    // onClick={() => openEditModal(item)}
                                                    onClick={() => onEditCallback(item)}
                                                    className="bg-orange-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150"
                                                ><i className="fas fa-edit"></i></button>
                                            )}
                                            {(onDeleteCallback !== undefined) && (
                                                <button
                                                    className="bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150"
                                                    // onClick={() => handleDelete(item.id)}
                                                    onClick={() => onDeleteCallback(item.id)}
                                                ><i className="fas fa-trash"></i></button>
                                            )}
                                            {otherRawAction && otherRawAction(item)}
                                        </td>
                                    )}
                                </tr>

                            </>
                        ))
                )}
                </tbody>
            </table>
        </div>
        <div className="flex-inline w-full text-right my-6 select-none">
            <span
                className="p-2 bg-blueGray-100 cursor-pointer  hover:bg-blueGray-700 focus:bg-blueGray-700"
                onClick={() => currentPage > 1 ? setCurrentPage(--currentPage) : null}
            >{'<'}</span>
            {[...(new Array(numberPagination))].map((item, index) => (index + 1)).map((item, index) => (
                <span
                    key={index}
                    className={[
                        "p-2 bg-blueGray-100 cursor-pointer ",
                        (item === currentPage && "bg-blueGray-700 text-white"),
                    ].join(' ')}
                    onClick={() => setCurrentPage(item)}
                >{item}</span>
            ))}
            <span
                className="p-2 bg-blueGray-100 cursor-pointer  hover:bg-blueGray-700 focus:bg-blueGray-700"
                onClick={() => currentPage < numberPagination ? setCurrentPage(++currentPage) : null}
            >{'>'}</span>
        </div>
    </>
}