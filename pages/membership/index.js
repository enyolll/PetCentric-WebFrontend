import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'

import Table from "components/Table/Table";
import TextEditorGroup from "components/Input/TextEditorGroup";
import NumberFormat from 'react-number-format';
import InputNumberFormatGroups from "components/Input/InputNumberFormatGroup";
// import dynamic from 'next/dynamic';
// import 'react-quill/dist/quill.snow.css'
// const QuillNoSSRWrapper = dynamic(import('react-quill'), {	
// 	ssr: false,
// 	loading: () => <p>Loading ...</p>,
// })
import FormatDateYMD from "Utils/Date/FormatDateYMD";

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
    // console.log(res)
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
    const addedIndex = res.data.map((item, index) => ({
      ...item,
      no: index + 1,
    }))
    callback(addedIndex)
  })
}


const checkPermission = (userContext, permissionName) => {
  return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}


const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'title', text: 'Title'},
  // {name: 'description', text: 'Description', render: item => `${item.substr(0,50)}...`},
  {name: 'price', text: 'Price', render : item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.price))},
  {name: 'day', text: 'Day'},
  {name: 'pet_category?.type', text: 'Category'},
  {name: 'weight_category', text: 'Weight Category'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Membership({ petCategoryOptions }) {
  const color = "light"

  const user = useContext(UserContext)
  console.log('user', user)
  const [memberships, setMemberships] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

  const [dataState, setDataState] = useState({
    title: '',
    description: '',
    price: 0,
    day: 0,
    point: '0',
    pet_category_id: '',
    weight_category: '',
    image: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);
  
  
  const [ImagePreview, setImagePreview] = useState();

  useEffect(() => {
    
    if(typeof dataState.image === 'object'){
      const objectUrl = window.URL.createObjectURL(dataState.image)
      // create the preview
      setImagePreview(objectUrl)
      // free memory when ever this component is unmounted
      return () => window.URL.revokeObjectURL(objectUrl)
    }

  }, [dataState])

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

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
      point: membership.point,
      pet_category_id: membership.pet_category_id,
      weight_category: membership.weight_category,
      image: membership.image,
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
      formData.append("point", dataState.point);
      formData.append("pet_category_id", dataState.pet_category_id);
      formData.append("weight_category", dataState.weight_category);
      formData.append("image", dataState.image);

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
            document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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
    formData.append("point", dataState.point);
    formData.append("pet_category_id", dataState.pet_category_id);
    formData.append("weight_category", dataState.weight_category);
    if(typeof dataState.image !== 'string')
      formData.append("image", dataState.image);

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
          document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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




  const handleDeleteConfirmation = (id) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this data!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    })
    .then(async (willDelete) => {
      if (willDelete) {
        try {
          const deletedUser = await handleDelete(id)
          // console.log(await deletedUser)
          swal("Poof! Your data has been deleted!", {
            icon: "success",
          });
        } catch (error) {
          console.error(error)
          swal("Oops! Something wrong with our server!", {
            icon: "warning",
          });
        }
      } else {
        swal("Your data is safe!");
      }
    });

  }


  const handleDelete = async(id)  => {

    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => {
      console.log(res.status)
      if(res.status !== 200)
        throw Error
      return res.json()
    })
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
                    {checkPermission(user, 'create memberships') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/membership/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr />
              {/* Projects table */}
              <Table
                columns={columnsTable}
                rows={memberships}
                setRows={setMemberships}
                onEditCallback={checkPermission(user, 'edit memberships') 
                    ? (item) =>  router.push(`/membership/${item.id}/edit`)//openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete memberships')
                    ? (itemId) => handleDeleteConfirmation(itemId)
                    : undefined
                  }
              />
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
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
          <InputGroups
              name="title"
              label="Title *"
              placeholder="Membership Title"
              onChange={handleChangeField}
              required
              autoFocus
          />
          <TextEditorGroup
            label='Description'
            name='description'
            placeholder='Membership Description'
            // handleChangeField={(e) => handleChangeField(e)}
            onChange={value => {
              setDataState({
                ...dataState,
                description: value
              })
            }}
          />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            placeholder="Membership Price"
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={value => {
              setDataState({
                ...dataState,
                price: value.floatValue
              })
            }}
            required
          />
          <InputGroups
              name="day"
              type="number"
              label="Day *"
              placeholder="Membership Day"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="point"
              type="number"
              label="Point *"
              placeholder="Membership Point"
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category *"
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
              label="Weight Category *"
              placeholder="Membership Weight Category"
              onChange={handleChangeField}
              required
          />

          <InputGroups
              name="image"
              label="Image"
              type="file"
              // defaultValue={dataState.image}
              placeholder="Membership Image"
              onChange={(e) => {
                setDataState({
                  ...dataState,
                  image : e.target.files[0]
                })
              }}
          />
          {dataState.image && (
              <a target="_blank" rel="noreferrer" href={dataState.image}>
                {typeof dataState.image === 'object' ? (
                  <img src={ImagePreview} className="h-24" alt={dataState.title}/>
                ):(
                  <img src={dataState.image} className="h-24" alt={dataState.title}/>
                )}
              </a>
            )}
          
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
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
          <InputGroups
              name="title"
              label="Title *"
              placeholder="Membership Title"
              onChange={handleChangeField}
              defaultValue={dataState.title}
              required
              autoFocus
          />
          <TextEditorGroup
            label='Description'
            name='description'
            placeholder='Membership Description'
            // handleChangeField={(e) => handleChangeField(e)}
            defaultValue={dataState.description}
            onChange={value => {
              setDataState({
                ...dataState,
                description: value
              })
            }}
          />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            defaultValue={dataState.price}
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={value => {
              setDataState({
                ...dataState,
                price: value.floatValue
              })
            }}
            required
          />
          <InputGroups
              name="day"
              type="number"
              label="Day *"
              placeholder="Membership Day"
              defaultValue={dataState.day}
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="point"
              type="number"
              label="Point *"
              placeholder="Membership Point"
              defaultValue={dataState.point}
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category *"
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
              label="Weight Category *"
              placeholder="Membership Weight Category"
              defaultValue={dataState.weight_category}
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="image"
              label="Image"
              type="file"
              // defaultValue={dataState.image}
              placeholder="Membership Image"
              onChange={(e) => {
                setDataState({
                  ...dataState,
                  image : e.target.files[0]
                })
              }}
          />
            {dataState.image && (
              <a target="_blank" rel="noreferrer" href={dataState.image}>
                {typeof dataState.image === 'object' ? (
                  <img src={ImagePreview} className="h-24" alt={dataState.title}/>
                ):(
                  <img src={dataState.image} className="h-24" alt={dataState.title}/>
                )}
              </a>
            )}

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
