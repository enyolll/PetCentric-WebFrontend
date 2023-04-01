import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import TextEditorGroup from "components/Input/TextEditorGroup";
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


const getNewsesData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news`, {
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
  {name: 'start_date', text: 'Start'},
  {name: 'end_date', text: 'End'},
  // {name: 'status', text: 'Status'},
  {name: 'photo', text: 'Photo', render: item => (
    <a target="_blank" rel="noreferrer" href={item.photo}>
      <img src={item.photo} alt={item.news_name} className="h-12 mx-auto"/>
    </a>
  )},
  {name: 'highlight', text: 'Highlight'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function News({
  partnerOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [newses, setNewses] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

  const [dataState, setDataState] = useState({
      title: '',
      description: '',
      start_date: '',
      end_date: '',
      status: '',
      photo: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);
  
  const [ImagePreview, setImagePreview] = useState();

  useEffect(() => {
    
    if(typeof dataState.photo === 'object'){
      const objectUrl = window.URL.createObjectURL(dataState.photo)
      // create the preview
      setImagePreview(objectUrl)
      // free memory when ever this component is unmounted
      return () => window.URL.revokeObjectURL(objectUrl)
    }

  }, [dataState])

  useEffect(() => {
    updateNewsesData()
  }, []);

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  const updateNewsesData = () => {
    getNewsesData((data) => {
      setNewses(data)
    });
  }

  const openEditModal = (news) => {
    let startDate = new Date(news.start_date)
    startDate = new Date(startDate - startDate.getTimezoneOffset() * 60000 ).toISOString()
    let endDate = new Date(news.end_date)
    endDate = new Date(endDate - endDate.getTimezoneOffset() * 60000 ).toISOString()

    setDataState({
      id: news.id,
      title: news.title,
      description: news.description,
      start_date: startDate.substr(0,16),
      end_date: endDate.substr(0,16),
      status: news.status,
      photo: news.photo,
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
      formData.append("title", dataState.title);
      formData.append("description", dataState.description);
      formData.append("start_date", dataState.start_date);
      formData.append("end_date", dataState.end_date);
      formData.append("status", dataState.status);
      formData.append("status", 0);
      formData.append("photo", dataState.photo);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news`,{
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
            updateNewsesData()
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
    formData.append("start_date", dataState.start_date);
    formData.append("end_date", dataState.end_date);
    formData.append("status", dataState.status);
    formData.append("status", 0);
    if(typeof dataState.photo !== 'string')
      formData.append("photo", dataState.photo);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news/${dataState.id}`,{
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
          updateNewsesData()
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

  const handleHighlight = async (e, item)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("highlight", Number(!item.highlight));

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news/${item.id}`,{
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
          updateNewsesData()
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news/${id}`,{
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
          updateNewsesData()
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
                    News Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create news') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/news/create">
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
                rows={newses}
                setRows={setNewses}
                onEditCallback={checkPermission(user, 'edit news') 
                    ? (item) =>  router.push(`/news/${item.id}/edit`)//openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete news')
                    ? (itemId) => handleDeleteConfirmation(itemId)
                    : undefined
                  }
                otherRawAction={checkPermission(user, 'edit news') 
                  ? item => [
                    <button
                      onClick={e  => handleHighlight(e, item)}
                      className={`${item.highlight ? 'bg-emerald-400' : 'bg-blueGray-400'} text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150`}
                    ><i className="fas fa-lightbulb"></i></button>
                  ]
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
        title="Create News"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
          <InputGroups
                name="title"
                label="Title *"
                placeholder="News Title"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <TextEditorGroup
              label='Description *'
              name='description'
              placeholder='News Description'
              // handleChangeField={(e) => handleChangeField(e)}
              onChange={value => {
                setDataState({
                  ...dataState,
                  description: value
                })
              }}
              required
            />
            <InputGroups
                name="start_date"
                label="Start Date *"
                type="datetime-local"
                // defaultValue={dataState.start_date}
                placeholder="News Certificate"
                onChange={handleChangeField}
                required
            />
            <InputGroups
                name="end_date"
                label="End Date *"
                type="datetime-local"
                // defaultValue={dataState.end_date}
                placeholder="News Certificate"
                onChange={handleChangeField}
                required
            />
            <InputGroups
                name="photo"
                label="Photo *"
                type="file"
                // defaultValue={dataState.photo}
                placeholder="News Photo"
                onChange={(e) => {
                  setDataState({
                    ...dataState,
                    photo : e.target.files[0]
                  })
                }}
                required
            />
            
            {dataState.photo && (
                typeof dataState.photo === 'object' ? (
                  <a className="w-fit inline-flex" target="_blank" rel="noreferrer" href={ImagePreview}>
                    <img src={ImagePreview} className="h-24" alt={dataState.news_name}/>
                  </a>
                ):(
                  <a className="w-fit inline-flex" target="_blank" rel="noreferrer" href={dataState.photo}>
                    <img src={dataState.photo} className="h-24" alt={dataState.news_name}/>
                  </a>
                )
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
        title="Edit News"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="title"
                label="Title *"
                defaultValue={dataState.title}
                placeholder="News Title"
                onChange={handleChangeField}
                required
                autoFocus
            />    
            <TextEditorGroup
              label='Description *'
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
              required
            />     
            <InputGroups
                name="start_date"
                label="Start Date *"
                type="datetime-local"
                defaultValue={dataState.start_date}
                onChange={handleChangeField}
                required
            />
            <InputGroups
                name="end_date"
                label="End Date *"
                type="datetime-local"
                defaultValue={dataState.end_date}
                onChange={handleChangeField}
                required
            />
            <InputGroups
                name="photo"
                label="Photo"
                type="file"
                // defaultValue={dataState.photo}
                placeholder="News Photo"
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
                  <img src={ImagePreview} className="h-24" alt={dataState.news_name}/>
                ):(
                  <img src={dataState.photo} className="h-24" alt={dataState.news_name}/>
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

News.layout = Admin;
