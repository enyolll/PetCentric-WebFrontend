import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import UserContext from "contexts/UserContext";


export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx)
  
  const resCategory = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/pet_category`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    console.log(res)
    if(res.status != 200){  
      
    }else if(res.status == 401){
      // console.log('unnauthennnn')
      router.push('/auth/login')
    }
    return res.json()
  })
  .catch(err => console.error(err))

  const petCategoryOptions = resCategory.data.map(petCategory => ({
    label: petCategory.type,
    value: petCategory.id
  }))

  return {
    props: {
      petCategoryOptions: petCategoryOptions,
    },
  }
}



const getMembershipsData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership`, {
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
export default function Membership({ petCategoryOptions }) {
  const color = "light"

  const user = useContext(UserContext)
  console.log('user', user)
  const [memberships, setMemberships] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
    title: '',
    description: '',
    price: 0,
    day: 0,
    pet_category_id: '',
    weight_category: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateMembershipData()
  }, []);

  const updateMembershipData = () => {
    getMembershipsData((data) => {
      setMemberships(data)
    });
  }

  const openEditModal = (membership) => {
    setDataState({
      id: membership.id,
      title: membership.title,
      description: membership.description,
      price: membership.price,
      day: membership.day,
      pet_category_id: membership.pet_category.id,
      weight_category: membership.weight_category,
    })
    // console.log(dataState);
    setModalEditIsOpen(true)
    // console.log(dataState)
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
      formData.append("title", dataState.title);
      formData.append("description", dataState.description);
      formData.append("price", dataState.price);
      formData.append("day", dataState.day);
      formData.append("pet_category_id", dataState.pet_category_id);
      formData.append("weight_category", dataState.weight_category);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership`,{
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
            updateMembershipData()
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
    formData.append("title", dataState.title);
    formData.append("description", dataState.description);
    formData.append("price", dataState.price);
    formData.append("day", dataState.day);
    formData.append("pet_category_id", dataState.pet_category_id);
    formData.append("weight_category", dataState.weight_category);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${dataState.id}`,{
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
          updateMembershipData()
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => res.json())
    .then(res => {
        if(res.code === 200){
          updateMembershipData()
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
                    Membership Data
                  </h3>
                  <div className="">
                    <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button>
                    {/* <Link href="/membership/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">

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
                      No.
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
                  { memberships.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center text-gray-500 py-5 italic">No Data</td>
                    </tr>
                  ) : ( 
                    memberships.filter(item => (
                        item.title.toLowerCase().includes(search.toLowerCase()) ||
                        item.description.toLowerCase().includes(search.toLowerCase()) ||
                        item.price.toString().toLowerCase().includes(search.toLowerCase()) ||
                        item.day.toString().toLowerCase().includes(search.toLowerCase()) ||
                        item.weight_category.toLowerCase().includes(search.toLowerCase()) || 
                        item.pet_category?.type.toLowerCase().includes(search.toLowerCase()) 
                      ))
                      .map((item, index) => (
                      <tr key={item.id}>
                      <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                          {index + 1}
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
                          {item.pet_category?.type}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.weight_category}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {new Date(item.created_at).toLocaleDateString('id')}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-right">
                          {/* <ActionDropdown
                            // onShowAction={() => {}}
                            // onEditAction={() => {router.push(`/membership/${item.id}/edit`)}}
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
                    ))
                  )}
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
        title="Create Membership"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitCreate} className="">
          <InputGroups
              name="title"
              label="Title"
              placeholder="Membership Title"
              onChange={handleChangeField}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description"
              placeholder="Membership Description"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="price"
              type="number"
              label="Price"
              placeholder="Membership Price"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="day"
              type="number"
              label="Day"
              placeholder="Membership Day"
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category"
            name="pet_category_id"
            options={petCategoryOptions}
            onChange={option => {
              setDataState({
                ...dataState,
                pet_category_id: option.value
              })
            }} 
          />
          <InputGroups
              name="weight_category"
              type="text"
              label="Weight Category"
              placeholder="Membership Weight Category"
              onChange={handleChangeField}
              required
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
        title="Edit Membership"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitEdit} className="">
          <InputGroups
              name="title"
              label="Title"
              placeholder="Membership Title"
              onChange={handleChangeField}
              defaultValue={dataState.title}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description"
              placeholder="Membership Description"
              onChange={handleChangeField}
              defaultValue={dataState.description}
              required
          />
          <InputGroups
              name="price"
              type="number"
              label="Price"
              placeholder="Membership Price"
              defaultValue={dataState.price}
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="day"
              type="number"
              label="Day"
              placeholder="Membership Day"
              defaultValue={dataState.day}
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category"
            name="pet_category_id"
            options={petCategoryOptions}
            defaultValue={petCategoryOptions.find(petCategory => petCategory.value === dataState.pet_category_id)}
            onChange={option => {
              setDataState({
                ...dataState,
                pet_category_id: option.value
              })
            }} 
          />
          <InputGroups
              name="weight_category"
              type="text"
              label="Weight Category"
              placeholder="Membership Weight Category"
              defaultValue={dataState.weight_category}
              onChange={handleChangeField}
              required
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

Membership.layout = Admin;
