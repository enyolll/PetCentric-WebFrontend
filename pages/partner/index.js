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

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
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

export default function Partner({data}) {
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${id}`,{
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
            router.push('/partner')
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
                    Partner Data
                  </h3>
                  <div className="">
                    <Link href="/partner/create">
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
                    field: 'partner_name',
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
                      Name
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Address
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      City
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Phone
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Service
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
                      item.partner_name.toLowerCase().includes(search.toLowerCase()) ||
                      item.address.toLowerCase().includes(search.toLowerCase()) ||
                      item.city.city_name.toLowerCase().includes(search.toLowerCase()) ||
                      item.telp.toLowerCase().includes(search.toLowerCase()) ||
                      item.services.filter(service => service.service_name.toLowerCase().includes(search.toLowerCase())).length !== 0
                    ))
                    .map(item => (
                    <tr key={item.id}>
                      <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                        {item.id}
                      </th>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.partner_name}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.address}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.city.city_name}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {item.telp}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        <ol>
                          {item.services && item.services.map((service) => (
                            <li key={service.id}>{service.service_name}</li>
                          ))}
                        </ol>
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                        {new Date(item.created_at).toLocaleDateString('id')}
                      </td>
                      <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-right">
                        <ActionDropdown
                          // onShowAction={() => {}}
                          onEditAction={() => {router.push(`/partner/${item.id}/edit`)}}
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

Partner.layout = Admin;
