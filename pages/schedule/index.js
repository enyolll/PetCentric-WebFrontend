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

        
  // const resService = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`, {
  //     method: 'GET',
  //     headers: {
  //     accept: 'application/json',
  //     authorization: 'Bearer ' + cookies.token,
  //     }
      
  // })
  // .then(res => {
  //     if(res.status != 200){  
      
  //     }else if(res.status == 401){
  //         router.push('/auth/login')
  //     }
  //     return res.json()
  // })
  // .catch(err => console.error(err))

  // const serviceOptions = resService.data.map(service => ({
  //     label: service.service_name,
  //     value: service.id
  // }))


  return {
    props: {
      partnerOptions: partnerOptions,
      // serviceOptions: serviceOptions,
    },
  }
}


const getScheduleData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule_list`, {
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
  {name: 'partner?.partner_name', text: 'Partner', render: item => item.partner?.partner_name},
  // {name: 'service?.service_name', text: 'Service', render: item => item.service?.service_name},
  {name: 'schedule_date', text: 'Date'},
  {name: 'open', text: 'Open'},
  {name: 'close', text: 'Close'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function Schedule({
  partnerOptions,
  // serviceOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext);

  const [schedules, setSchedules] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
      partner_id: user?.partner?.id || '',
      // service_id: '',
      schedule_date: '',
      open: '',
      close: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateServiceData()
  }, []);

  
  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  
  const updateServiceData = () => {
    getScheduleData((data) => {
      setSchedules(data)
    });
  }

  const openEditModal = (schedule) => {
    setDataState({
      id: schedule.id,
      partner_id: schedule.partner.id,
      // service_id: schedule.service.id,
      schedule_date: schedule.schedule_date,
      open: schedule.open,
      close: schedule.close,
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
      console.log(dataState)

      var formData = new FormData();
      formData.append('partner_id', dataState.partner_id);
      // formData.append('service_id', dataState.service_id);
      formData.append('schedule_date', dataState.schedule_date);
      formData.append('open', dataState.open);
      formData.append('close', dataState.close);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule_list`,{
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
    formData.append('partner_id', dataState.partner_id);
    // formData.append('service_id', dataState.service_id);
    formData.append('schedule_date', dataState.schedule_date);
    formData.append('open', dataState.open);
    formData.append('close', dataState.close);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule/${dataState.id}`,{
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule/${id}`,{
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
                    Schedule Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create schedule') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/schedule/create">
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
                rows={schedules}
                setRows={setSchedules}
                onShowCallback={checkPermission(user, 'read quota') 
                    ? (item) => router.push(`/schedule/${item.id}`)
                    : undefined
                  }
                onEditCallback={checkPermission(user, 'edit schedule') 
                    ? (item) =>  openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete schedule')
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
        title="Create Schedule"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
            <InputGroups
                name="schedule_date"
                label="Date *"
                type="date"
                // defaultValue={dataState.schedule_date}
                placeholder="Date"
                onChange={handleChangeField}
            />
            <InputGroups
                name="open"
                label="Open *"
                type="time"
                // defaultValue={dataState.open}
                placeholder="Date"
                onChange={handleChangeField}
            />
            <InputGroups
                name="close"
                label="Close *"
                type="time"
                // defaultValue={dataState.close}
                placeholder="Date"
                onChange={handleChangeField}
            />
            {/* <SelectGroup
                label="Service"
                name="service"
                options={serviceOptions}
                // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
                // defaultValue={serviceOptions.filter(option => param.service?.includes(option.value))}
                onChange={option => {
                    setDataState({
                        ...dataState,
                        service_id: option.value
                    })
                }} 
            /> */}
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
        title="Edit Schedule"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
        <InputGroups
                name="schedule_date"
                label="Date *"
                type="date"
                defaultValue={dataState.schedule_date}
                placeholder="Date"
                onChange={handleChangeField}
            />
            <InputGroups
                name="open"
                label="Open *"
                type="time"
                defaultValue={dataState.open}
                placeholder="Date"
                onChange={handleChangeField}
            />
            <InputGroups
                name="close"
                label="Close *"
                type="time"
                defaultValue={dataState.close}
                placeholder="Date"
                onChange={handleChangeField}
            />
            {/* <SelectGroup
                label="Service"
                name="service"
                options={serviceOptions}
                // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
                defaultValue={serviceOptions.find(option => option.value === dataState.service_id)}
                onChange={option => {
                    setDataState({
                        ...dataState,
                        service_id: option.value
                    })
                }} 
            /> */}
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

Schedule.layout = Admin;
