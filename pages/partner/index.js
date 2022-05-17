import {useState, useEffect} from "react";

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
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import { Dialog } from "@headlessui/react";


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
  
  const resCity = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/city`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    // console.log(res)
    if(res.status != 200){  
      
    }else if(res.status == 401){
      // console.log('unnauthennnn')
      router.push('/auth/login')
    }
    return res.json()
  })
  .catch(err => console.error(err))

  const cityOptions = resCity.data.map(city => ({
    label: city.city_name,
    value: city.id
  }))

  const resService = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    // console.log(res)
    if(res.status != 200){  
      
    }else if(res.status == 401){
      // console.log('unnauthennnn')
      router.push('/auth/login')
    }
    return res.json()
  })
  .catch(err => console.error(err))

  const serviceOptions = resService.data.map(service => ({
    label: service.service_name,
    value: service.id
  }))


  if(res?.data){
      return {
        props: {
          data: res?.data || [],
          cityOptions: cityOptions,
          serviceOptions: serviceOptions,
        },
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



const getPartnersData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    if(res.status === 200){
      return res.json()
    }else{  
      console.log('not 200')
      if(res.status === 401){
        router.push('/auth/login')
      }else{
        router.push('/500')
      }
    }
  })
  .catch(err => console.error(err))
  .then(res => {
    callback(res.data)
  })
}
export default function Partner({
  data,
  cityOptions,
  serviceOptions
}) {
  const color = "light"

  const [partners, setParners] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
      partner_name: '',
      address: '',
      telp: '',
      city_id: '',
      service: [],
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateServiceData()
  }, []);

  const updateServiceData = () => {
    getPartnersData((data) => {
      setParners(data)
    });
  }

  const openEditModal = (partner) => {
    setDataState({
      id: partner.id,
      partner_name: partner.partner_name,
      address: partner.address,
      telp: partner.telp,
      city_id: partner.city.id,
      service: partner.services.map(service => service.id),
    })
    console.log(dataState);
    setModalEditIsOpen(true)
    console.log(dataState)
  }
  
  const handleChangeField = e => {
      setDataState({
          ...dataState,
          [e.target.name]: e.target.value
      })
  }

  const handleSubmitCreate = async e  => {
      e.preventDefault()
      
      setIsLoading(true)
      setError('')

      const cookies = parseCookies()
      // console.log(cookies)

      var formData = new FormData();
      formData.append("partner_name", dataState.partner_name);
      formData.append("address", dataState.address);
      formData.append("telp", dataState.telp);
      formData.append("city_id", dataState.city_id);
      dataState.service.forEach((value, index) => {
        formData.append("services[]", value);
      })

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`,{
          method: 'POST',
          body: formData,
          headers: {
              accept: 'application/json',
              authorization: 'Bearer ' + cookies.token,
          }
      })
      .then(res => res.json())
      .then(res => {
          if(res.code === 200){
            updateServiceData()
            console.log('success')
            setModalCreateIsOpen(false)
          }else{
            setError(res.msg)
            if(res.code === 401){
              router.push('/auth/login')
            }
          }
      })
      .finally(() => {
        setIsLoading(false)
      })
  }


  const handleSubmitEdit = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("partner_name", dataState.partner_name);
    // formData.append("address", dataState.address);
    // formData.append("telp", dataState.telp);
    formData.append("city_id", dataState.city_id);
    dataState.service.forEach((value, index) => {
      formData.append("services[]", value);
    })

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${dataState.id}`,{
        method: 'POST',
        body: formData,
        headers: {
            accept: 'application/json',
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => res.json())
    .then(res => {
        if(res.code === 200){
          updateServiceData()
          console.log('success')
          setModalEditIsOpen(false)
        }else{
          setError(res.msg)
          if(res.code === 401){
            router.push('/auth/login')
          }
        }
    })
    .finally(() => {
      setIsLoading(false)
    })
}



  const handleDelete = async(id)  => {
    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => res.json())
    .then(res => {
        if(res.code === 200){
          updateServiceData()
          console.log('success')
        }else{
          setError(res.msg)
          if(res.code === 401){
            router.push('/auth/login')
          }
        }
    })
    .finally(() => {
      setIsLoading(false)
    })
}

  return (
    <>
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
                    <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button>
                    {/* <Link href="/partner/create">
                      <Button>Create</Button>
                    </Link> */}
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
                rows={dataState}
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
                  { partners && partners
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
                        {/* <ActionDropdown
                          // onShowAction={() => {}}
                          // onEditAction={() => {router.push(`/partner/${item.id}/edit`)}}
                          onEditAction={() => openEditModal(item)}
                          onDeleteAction={() => handleDelete(item.id)}
                         /> */}
                         <button
                          onClick={() => openEditModal(item)}
                          className="bg-orange-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-3 py-2 rounded shadow  mr-1 mb-1 w-fit ease-linear transition-all duration-150" 
                         ><i className="fas fa-edit"></i></button>
                         <button
                          className="bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-3 py-2 rounded shadow  mr-1 mb-1 w-fit ease-linear transition-all duration-150" 
                          onClick={() => handleDelete(item.id)}
                         ><i className="fas fa-trash"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* create modal */}
      <RegularModal
        isOpen={modalCreateIsOpen}
        setIsOpen={setModalCreateIsOpen}
        title="Create Partner"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitCreate} className="">
            <InputGroups
                name="partner_name"
                label="Name"
                placeholder="Partner Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <InputGroups
                name="address"
                label="Address"
                placeholder="Partner Address"
                onChange={handleChangeField}
                required
            />
            <InputGroups
                name="telp"
                label="Phone Number"
                placeholder="Partner Phone Number"
                onChange={handleChangeField}
                required
            />
            <SelectGroup
              label="City"
              name="city_id"
              options={cityOptions}
              onChange={option => {
                setDataState({
                  ...dataState,
                  city_id: option.value
                })
              }} 
            />
            <SelectGroup
              isMulti={true}
              label="service"
              name="service"
              options={serviceOptions}
              onChange={option => {
                setDataState({
                  ...dataState,
                  service: option.map(item=>item.value)
                })
              }} 
            />

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>


      {/* edit modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Edit Partner"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="partner_name"
                label="Name"
                defaultValue={dataState.partner_name}
                placeholder="Partner Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <InputGroups
                name="address"
                label="Address"
                defaultValue={dataState.address}
                placeholder="Partner Address"
                onChange={handleChangeField}
                disabled
            />
            <InputGroups
                name="telp"
                label="Phone Number"
                placeholder="Partner Phone Number"
                defaultValue={dataState.telp}
                onChange={handleChangeField}
                disabled
            />
            <SelectGroup
              label="City"
              name="city_id"
              options={cityOptions}
              defaultValue={cityOptions.find(city => city.value === dataState.city_id)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  city_id: option.value
                })
              }} 
            />
            {
              serviceOptions.filter(option => dataState.service.includes(option.id))
            }
            <SelectGroup
              isMulti={true}
              label="Service"
              name="service"
              options={serviceOptions}
              // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
              defaultValue={serviceOptions.filter(option => dataState.service.includes(option.value))}
              onChange={option => {
                setDataState({
                  ...dataState,
                  service: option.map(item=>item.value)
                })
              }} 
            />

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
    </>
  );
}

Partner.layout = Admin;
