import React, {useState} from "react";

// components


// layout for page

import Admin from "layouts/Admin.js";
import Link from "next/link";
import Button from "components/Atoms/Button";
import ActionDropdown from "components/Table/ActionDropdown.js";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import Table from 'react-tailwind-table'


export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx)
  // console.log('cokies', cookies)
  // console.log('cokies.token', 'bearer ' + cookies.token)

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    console.log(res.status)
    if(res.status != 200){  
      console.log('not 200')
    }else if(res.status === 401){
      // console.log('unnauthennnn')
      // router.push('/auth/login')
      // return 1
    }
    return res.json()
  })
  .catch(err => console.error(err))
  
  // console.log(res.data)

  if(res?.data){
      return {
        props: {data: res?.data || []},
      }
  }else{
    return {
      redirect: {
        destination:'/500',
        permanent:false
      }
    }
  }


}

export default function Membership({data}) {
  const color = "light"

  const [modalIsOpen, setMpdalIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  // const fakeData = async () => {
  //   const data = await fetch('https://raw.githubusercontent.com/rsuite/rsuite/main/docs/public/data/users.json')
  //     .then(res => res.json())
    
  //   return data
  // }

  // console.log(data)



  const handleDelete = async(id)  => {
    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => {
        if(res.status != 200)
          console.error(res.msg) 
        if(res.status == 401){
          // console.log('unnauthennnn')
          router.push('/auth/login')
        }else {
            router.push('/membership')
        }
    })
}

  return (
    <>
    
      {/* <RegularModal
        isOpen={true}
        setIsOpen={setMpdalIsOpen}
      ></RegularModal> */}

      <div className="flex flex-wrap mt-4">
        <div className="w-full mb-12 px-4">
          <div
            className={
              "relative flex flex-col min-w-0 break-words w-full mb-6 shadow-lg rounded " +
              (color === "light" ? "bg-white" : "bg-blueGray-700 text-white")
            }
          >
            <div className="rounded-t mb-0 px-4 py-3 border-0">
              <div className="flex flex-wrap items-center">
                <div className="relative w-full px-4 max-w-full flex justify-between">
                  <h3
                    className={
                      "font-semibold text-lg " +
                      (color === "light" ? "text-blueGray-700" : "text-white")
                    }
                  >
                    Membership Data
                  </h3>
                  <div className="">
                    <Link href="/membership/create">
                      <Button>Create</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">
              {/* <hr />
              <Table 
                columns={[
                  {
                    field: 'id',
                    use: 'ID',
                  },
                  {
                    field: 'title',
                    use: 'Name',
                  },
                  {
                    field: 'created_at',
                    use: 'Created At',
                  },
                ]} 
                rows={data}
                per_page={2}
              /> */}

                <hr />
              {/* Projects table */}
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
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100 " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      ID.
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Title
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Description
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Price
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Day
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Category
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Weight Category
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Created At
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    ></th>
                  </tr>
                </thead>
                <tbody>
                  { data && data
                    .filter(item => (
                      item.title.toLowerCase().includes(search.toLowerCase()) ||
                      item.description.toLowerCase().includes(search.toLowerCase()) ||
                      item.price.toString().toLowerCase().includes(search.toLowerCase()) ||
                      item.day.toString().toLowerCase().includes(search.toLowerCase()) ||
                      item.weight_category.toLowerCase().includes(search.toLowerCase()) || 
                      item.pet_category.type.toLowerCase().includes(search.toLowerCase()) 
                    ))
                    .map(item => (
                    <tr key={item.id}>
                      <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                        {item.id}
                      </th>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.title}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.description}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.price}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.day}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.pet_category.type}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.weight_category}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {new Date(item.created_at).toLocaleDateString('id')}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-right">
                        <ActionDropdown
                          // onShowAction={() => {}}
                          onEditAction={() => {router.push(`/membership/${item.id}/edit`)}}
                          onDeleteAction={() => handleDelete(item.id)}
                         />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Membership.layout = Admin;
