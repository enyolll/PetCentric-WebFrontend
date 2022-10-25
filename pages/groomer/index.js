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

  const resPartner = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_list`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    console.log(res.status)
    // if(res.status != 200){  
    //   console.log('not 200')
    //   if(res.status === 401){
    //     // console.log('unnauthennnn')
    //     router.push('/auth/login')
    //     // return 1
    //   }else{
    //     throw Error
    //   }
    // }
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


const getGroomersData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/groomer_list`, {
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
  {name: 'groomer_name', text: 'Name'},
  // {name: 'partner.partner_name', text: 'Partner', render: item => item.partner?.partner_name},
  {name: 'photo', text: 'Photo', render: item => (
    <a target="_blank" rel="noreferrer" href={item.photo}>
      <img src={item.photo} alt={item.groomer_name} className="h-12  mx-auto"/>
    </a>
  )},
  // {name: 'certificate', text: 'Certificate'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Groomer({
  partnerOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext);

  const [groomers, setGroomers] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

  const [dataState, setDataState] = useState({
      groomer_name: '',
      photo: '',
      certificate: '',
      partner_id: user?.partner?.id || '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  
  const [ImagePreviewPhoto, setImagePreviewPhoto] = useState();
  const [ImagePreviewCertificate, setImagePreviewCertificate] = useState();

  useEffect(() => {
    let objectUrls = []
    if(typeof dataState.photo === 'object'){
      const objectUrlPhoto = window.URL.createObjectURL(dataState.photo)
      // create the preview
      setImagePreviewPhoto(objectUrlPhoto)

      objectUrls.push(objectUrlPhoto)
    }
    if(typeof dataState.certificate === 'object'){
      const objectUrlCertificate = window.URL.createObjectURL(dataState.certificate)
      // create the preview
      setImagePreviewCertificate(objectUrlCertificate)
      
      
      objectUrls.push(objectUrlCertificate)
      // free memory when ever this component is unmounted
      // return () => window.URL.revokeObjectURL(objectUrlCertificate)
    }
    
    // free memory when ever this component is unmounted
    if(objectUrls.length !== 0) {
      return () => {
        objectUrls.forEach(item => {
          window.URL.revokeObjectURL(item)
        })
      }
    }

  }, [dataState])

  useEffect(() => {
    updateGroomersData()
  }, []);

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  const updateGroomersData = () => {
    getGroomersData((data) => {
      setGroomers(data)
    });
  }

  const openEditModal = (groomer) => {
    setDataState({
      id: groomer.id,
      groomer_name: groomer.groomer_name,      
      photo: groomer.photo,
      certificate: groomer.certificate,
      partner_id: groomer.partner_id,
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
      formData.append("groomer_name", dataState.groomer_name);
      formData.append("photo", dataState.photo);
      formData.append("certificate", dataState.certificate);
      formData.append("partner_id", dataState.partner_id);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/groomer_list`,{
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
            updateGroomersData()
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
    formData.append("groomer_name", dataState.groomer_name);
    formData.append("partner_id", dataState.partner_id);
    
    if(typeof dataState.certificate !== 'string')
      formData.append("certificate", dataState.certificate);
    if(typeof dataState.photo !== 'string')
      formData.append("photo", dataState.photo);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/groomer/${dataState.id}`,{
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
          updateGroomersData()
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/groomer/${id}`,{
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
          updateGroomersData()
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
                    Groomer Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create groomer') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/groomer/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr />
              <Table
                columns={columnsTable}
                rows={groomers}
                setRows={setGroomers}
                onEditCallback={checkPermission(user, 'edit groomer') 
                    ? (item) =>  openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete groomer')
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
        title="Create Groomer"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
        <InputGroups
                name="groomer_name"
                label="Name *"
                placeholder="Groomer Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <InputGroups
                name="photo"
                label="Photo *"
                type="file"
                // defaultValue={dataState.photo}
                placeholder="Groomer Photo"
                onChange={(e) => {
                  setDataState({
                    ...dataState,
                    photo : e.target.files[0]
                  })
                }}
            />
            {dataState.photo && (
              <a target="_blank" rel="noreferrer" href={dataState.photo}>
                {typeof dataState.photo === 'object' ? (
                  <img src={ImagePreviewPhoto} className="h-24" alt={dataState.groomer_name}/>
                ):(
                  <img src={dataState.photo} className="h-24" alt={dataState.groomer_name}/>
                )}
              </a>
            )}
            <InputGroups
                name="certificate"
                label="Certificate *"
                type="file"
                // defaultValue={dataState.certificate}
                placeholder="Groomer Certificate"
                onChange={(e) => {
                  setDataState({
                    ...dataState,
                    certificate : e.target.files[0]
                  })
                }}
            />
            {dataState.certificate && (
              <a target="_blank" rel="noreferrer" href={dataState.certificate}>
                {typeof dataState.certificate === 'object' ? (
                  <img src={ImagePreviewCertificate} className="h-24" alt={dataState.groomer_name}/>
                ):(
                  <img src={dataState.certificate} className="h-24" alt={dataState.groomer_name}/>
                )}
              </a>
            )}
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
        title="Edit Groomer"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="groomer_name"
                label="Name *"
                defaultValue={dataState.groomer_name}
                placeholder="Groomer Name"
                onChange={handleChangeField}
                required
                autoFocus
            />         
            <InputGroups
                name="photo"
                label="Photo"
                type="file"
                // defaultValue={dataState.photo}
                placeholder="Groomer Photo"
                onChange={(e) => {
                  setDataState({
                    ...dataState,
                    photo : e.target.files[0]
                  })
                }}
            />
            {dataState.photo && (
              <a target="_blank" rel="noreferrer" href={dataState.photo}>
                {typeof dataState.photo === 'object' ? (
                  <img src={ImagePreviewPhoto} className="h-24" alt={dataState.groomer_name}/>
                ):(
                  <img src={dataState.photo} className="h-24" alt={dataState.groomer_name}/>
                )}
              </a>
            )}
            <InputGroups
                name="certificate"
                label="Certificate"
                type="file"
                // defaultValue={dataState.certificate}
                placeholder="Groomer Certificate"
                onChange={(e) => {
                  setDataState({
                    ...dataState,
                    certificate : e.target.files[0]
                  })
                }}
            />   
            {dataState.certificate && (
              <a target="_blank" rel="noreferrer" href={dataState.certificate}>
                {typeof dataState.certificate === 'object' ? (
                  <img src={ImagePreviewCertificate} className="h-24" alt={dataState.groomer_name}/>
                ):(
                  <img src={dataState.certificate} className="h-24" alt={dataState.groomer_name}/>
                )}
              </a>
            )}
            {!(user?.partner?.id) && 
              <SelectGroup
                label="Partner *"
                name="partner_id"
                options={partnerOptions}
                defaultValue={partnerOptions.find(partner => partner.value === dataState?.partner_id)}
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

Groomer.layout = Admin;
