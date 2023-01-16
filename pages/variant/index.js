import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";


export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx)
  
  const resPartner = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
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

  const partnerOptions = resPartner.data.map(partner => ({
    label: partner.partner_name,
    value: partner.id
  }))

  return {
    props: {
      partnerOptions: partnerOptions,
    },
  }
}


const getVariantsData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/variant`, {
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
  return true; // disable permission for debugging,  TODO remove if permission of variant has complete
  return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

const columnsTable = [
  // {name: 'no', text: 'No.'},
  {name: 'title', text: 'Name'},
  {name: 'partner?.partner_name', text: 'Partner', render: item => item.partner?.partner_name},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function Variant({partnerOptions}) {
  const color = "light"

  const user = useContext(UserContext);

  const [variants, setVariants] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
      title: '',
      partner_id: user?.partner_id || '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    updateServiceData()
  }, []);

  useEffect(() => {
    setDataState({
        title: '',
        partner_id: user?.partner_id || '',
        photo: '',
    })
  }, [modalCreateIsOpen]);

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  const updateServiceData = () => {
    getVariantsData((data) => {
      setVariants(data)
    });
  }

  const openEditModal = (variant) => {
    setDataState({
      id: variant.id,
      title: variant.title,
      partner_id: user?.partner_id || variant.partner_id,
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
      // setImagePreview(null)
      setError('')

      const cookies = parseCookies()
      console.log(dataState)

      var formData = new FormData();
      formData.append("title", dataState.title);
      formData.append("partner_id", dataState.partner_id);
      formData.append("photo", dataState.photo);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/variant`,{
          method: 'POST',
          body: formData,
          headers: {
              accept: 'application/json',
              authorization: 'Bearer ' + cookies.token,
              // "Content-Type": 'multipart/form-data',//; charset=utf-8; boundary=' + Math.random().toString().substr(2),
              // "Content-Type": 'multipart/form-data; charset=utf-8; boundary=' + Math.random().toString().substr(2),
          }
      })
      .then(res => res.json())
      .then(res => {
          if(res.code === 200){
            updateServiceData()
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
    // setImagePreview(null)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("_method", 'PUT');
    formData.append("title", dataState.title);
    formData.append("partner_id", dataState.partner_id);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/variant/${dataState.id}`,{
        method: 'POST',
        body: formData,
        headers: {
            accept: 'application/json',
            authorization: 'Bearer ' + cookies.token,
            // "Content-Type": 'multipart/form-data; charset=utf-8; boundary=' + Math.random().toString().substr(2),
        }
    })
    .then(res => res.json())
    .then(res => {
        if(res.code === 200){
          updateServiceData()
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
        } catch (err) {
          console.log(err)
          swal(error || "Oops! Something wrong with our server!", {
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/variant/${id}`,{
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
          updateServiceData()
          console.log('success')
        }else if(res.code === 400){
          setError(res.data.msg)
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
                    Global Variant
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create variant') && !user?.partner_id &&
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/variant/create">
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
                columns={columnsTable.filter(item => item.text !== 'Partner')}
                rows={variants.filter(item => !item.partner_id)}
                setRows={setVariants}
                onEditCallback={checkPermission(user, 'edit variant') && !user?.partner_id
                    ? (item) => openEditModal(item)
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete variant') && !user?.partner_id
                    ? (itemId) => handleDeleteConfirmation(itemId)
                    : undefined
                  }
              />
            </div>
          </div>
        </div>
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
                    Partner Variant Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create variant') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/variant/create">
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
                columns={columnsTable.filter(item => !!user?.partner_id ? item.text !== 'Partner' : item)}
                rows={variants.filter(item => !!item.partner_id)}
                setRows={setVariants}
                onEditCallback={checkPermission(user, 'edit variant') 
                    ? (item) => ((item.partner_id && user?.partner_id) ? openEditModal(item) : undefined) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete variant')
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
        title="Create Variant"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
            <InputGroups
                name="title"
                label="Name *"
                placeholder="Variant Title"
                onChange={handleChangeField}
                required
                autoFocus
            />
            {!(user?.partner?.id) && 
              <SelectGroup
                label="Partner *"
                name="partner_id"
                options={partnerOptions}
                onChange={option => {
                  setDataState({
                    ...dataState,
                    partner_id: option.value
                  })
                }} 
              />
            }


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
        title="Edit Variant"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="title"
                label="Name *"
                defaultValue={dataState.title}
                placeholder="Variant Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            {!(user?.partner?.id)  &&
              <SelectGroup
                label="Partner *"
                name="partner_id"
                options={partnerOptions}
                defaultValue={partnerOptions.find(partner => partner.value === dataState.partner_id)}
                onChange={option => {
                  setDataState({
                    ...dataState,
                    partner_id: option.value
                  })
                }} 
              />
            }

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
    </>
  );
}

Variant.layout = Admin;
