import { parse } from 'postcss';
import {useState} from 'react'

const color = 'light'

export default function Table({
    columns = [{
        name:'',
        text: '',
    }],
    rows,
    setRows,
    onEditCallback,
    onDeleteCallback,
    ...props
}){
    const [search, setSearch] = useState('')
    const [sort, setSort] = useState({
        column : null,
        asc: true,
    });

    const sortTable = (column) => {
        const sorted = rows.sort((a,b) => 
            (sort.asc)
                ? a[column].toString().toLowerCase() > b[column].toString().toLowerCase() ? 1 : -1
                : a[column].toString().toLowerCase() < b[column].toString().toLowerCase() ? 1 : -1 
        )
        setRows(sorted)
        setSort({
            column,
            asc: !sort.asc
        })
    }


    return <>
    
        <div className="flex justify-end m-3">
            <input 
                type="text" 
                name="search" 
                id="search" 
                placeholder="search"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-3/12 sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
        <table className="items-center w-full bg-transparent border-collapse">
            <thead>
                <tr>
                {columns.map(column => (
                    <th
                        className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100 cursor-pointer  " +
                        (color === "light"
                            ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                            : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                        }
                        onClick={() => sortTable(column.name)}
                    >
                        {`${column.text} `}
                        {sort.column === column.name && (sort.asc ? (
                            <i className="fas fa-sort-down"></i>
                        ):(
                            <i className="fas fa-sort-up"></i>
                        ))}
                    </th>
                ))}
                {(onEditCallback !== undefined || onDeleteCallback !== undefined) && (
                    <th
                      className={
                        "w-32 absolute right-0  px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-center   " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >Action</th>
                )}
                </tr>
            </thead>
            <tbody>
                { rows.length === 0 ? (
                <tr>
                    <td colSpan={columns.length} className="text-center text-gray-500 py-5 italic">No Data</td>
                </tr>
                ) : ( 
                rows
                    .filter(item => columns.some(column => {
                        {/* const condition = item[column.name]?.toString().toLowerCase().includes(search) */}
                        const condition = eval('item.' + column.name)?.toString().toLowerCase().includes(search)
                        return (condition === undefined) ? false : condition
                    }))
                    .map((item, index) => (
                    <>
                        <tr key={index} className="py-2">
                            {columns.map(column => 
                                column.name === 'no' ? (
                                    <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                                        {/* {item[column.name]} */}
                                        {(eval('item.' + column.name))}
                                    </th>
                                ):(
                                    <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                    {column?.render 
                                        ? column.render(item) 
                                        : (eval('item.' + column.name))}
                                    </td>
                                )
                            )}
                            {(onEditCallback !== undefined || onDeleteCallback !== undefined) && (
                                <td className="w-32 absolute right-0 bg-blueGray-50 border-t-0  align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-2  text-right flex flex-row justify-between items-center bg-center">
                                    {/* <ActionDropdown
                                    // onShowAction={() => {}}
                                    // onEditAction={() => {router.push(`/membership/${item.id}/edit`)}}
                                    onEditAction={() => openEditModal(item)}
                                    onDeleteAction={() => handleDelete(item.id)}
                                    /> */}
                                    <button
                                    // onClick={() => openEditModal(item)}
                                    onClick={() => onEditCallback(item)}
                                    className="bg-orange-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150" 
                                    ><i className="fas fa-edit"></i></button>
                                    <button
                                    className="bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150" 
                                    // onClick={() => handleDelete(item.id)}
                                    onClick={() => onDeleteCallback(item.id)}
                                    ><i className="fas fa-trash"></i></button>
                                </td>
                            )}
                        </tr>
                            
                    </>
                    ))
                )}
            </tbody>
            </table>
    </>
}