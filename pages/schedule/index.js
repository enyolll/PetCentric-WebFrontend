import Admin from "layouts/Admin";
import {useState, useEffect, useContext} from 'react'
import UserContext from "contexts/UserContext"
import SelectGroup from "components/Input/SelectGroup";
import nookies, {parseCookies} from "nookies";
import InputGroups from "components/Input/InputGroup";
import Button from "components/Atoms/Button";
import router from "next/router";
import swal from 'sweetalert'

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
  
        
    const resService = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`, {
        method: 'GET',
        headers: {
        accept: 'application/json',
        authorization: 'Bearer ' + cookies.token,
        }
        
    })
    .then(res => {
        if(res.status != 200){  
        
        }else if(res.status == 401){
            router.push('/auth/login')
        }
        return res.json()
    })
    .catch(err => console.error(err))
    
    const serviceOptions = resService.data.map(service => ({
        label: service.service_name,
        value: service.id
    }))
    
    return {
      props: {
          partnerOptions: partnerOptions,
          serviceOptions: serviceOptions,
      },
    }
  }
  


const getScheduleData = async (partnerId, serviceId, callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule_partner/${partnerId}/service/${serviceId}`, {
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


function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}


const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
  }
export default function Schedule({
    partnerOptions,
    serviceOptions,
    ...props
}){
    const color = 'light'

    const user = useContext(UserContext)
    const [param, setParam] = useState({
        'partner' : user?.partner_id || null,
        'service' : null,
    })
    const [dataState, setDataState] = useState({
        // 'partner' : user?.partner_id || null,
        // 'service' : null,
        'open' : null,
        'close' : null,
        'quota' : null,
        'time' : null,
    })
    const [schedule, setSchedule] = useState([])
    const [quota, setQuota] = useState([...Array(10)])
    const [selectedDay, setSelectedDay] = useState('Monday')
    const [clock, setClock] = useState([])
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        console.log('adadad')
        setParam({
            ...param,
            partner : user?.partner_id
        })
    }, [user])

    useEffect(() => {
        updateDataSchedule()
    }, [param]);


    useEffect(() => {
        const selectedSchedule = schedule.find(item2 => item2.day === selectedDay)
        // console.log(selectedSchedule.open)
        updateClockOptions(selectedSchedule?.open, selectedSchedule?.close)
    }, [selectedDay]);

    const updateDataSchedule = () => {
        if(param.partner !== null && param.service !== null)
        {
            getScheduleData(param.partner, param.service, (data) => {
                setSchedule(data)
                const selectedSchedule = data?.find(item => item.day === selectedDay)
                setDataState({
                    ...dataState,
                    schedule_id : selectedSchedule?.id,
                    open : selectedSchedule?.open,
                    close : selectedSchedule?.close,
                    time: '',
                })
                updateClockOptions(selectedSchedule?.open, selectedSchedule?.close)
            })
        }
    }

    const updateClockOptions = (timeOpen, timeClose) => {
        const dateOpenStart = new Date(`01-01-2022 ${timeOpen}`)
        const dateOpenEnd = new Date(`01-01-2022 ${timeOpen}`)
        dateOpenEnd.setMinutes(dateOpenEnd.getMinutes() + 30)
        const dateClose = new Date(`01-01-2022 ${timeClose}`)
        const intervalIn30Minutes = (dateClose - dateOpenStart) / 1000 / 60 / 30 // devide by ms then second to get minutes and then divede by 30 minuts
        console.log(intervalIn30Minutes)
        console.log(dateOpenStart, dateClose)
        let clocks = [{
            label : dateOpenStart.toLocaleTimeString('en', {hour12 : false}).substr(0,5) + ' - ' + dateOpenEnd.toLocaleTimeString('en', {hour12 : false}).substr(0,5),
            value : dateOpenStart.toLocaleTimeString('en', {hour12 : false})
        }]
        for(let i = 0; i < intervalIn30Minutes - 1; i++)
        {
            dateOpenStart.setMinutes(dateOpenStart.getMinutes() + 30)
            dateOpenEnd.setMinutes(dateOpenStart.getMinutes() + 30)
            clocks.push({
                label : dateOpenStart.toLocaleTimeString('en', {hour12 : false}).substr(0,5) + ' - ' + dateOpenEnd.toLocaleTimeString('en', {hour12 : false}).substr(0,5),
                value : dateOpenStart.toLocaleTimeString('en', {hour12 : false})
            })
        }
        // console.log(schedule.find(item2 => item2.day === selectedDay).partner_service_quotas
        // .map(item2 => item2.time).includes("11:29:00"))
        setClock(clocks
            .filter(item => !schedule
                .find(item2 => item2.day === selectedDay)
                ?.partner_service_quotas
                .map(item2 => item2.time)
                .includes(item.value)
            )
        )
    }


    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }
  
    

  const handleUpdateSchedule = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("partner_id", param.partner);
    formData.append("service_id", param.service);
    formData.append("open", dataState.open);
    formData.append("close", dataState.close);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedule/${dataState.schedule_id}`,{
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
                updateDataSchedule()
            console.log('success')
            // setModalEditIsOpen(false)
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

  const hanldeCreateQuota = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("partner_service_schedule_id", dataState.schedule_id);
    formData.append("quota", dataState.quota);
    formData.append("time", dataState.time);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/quota`,{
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
                updateDataSchedule()
                updateClockOptions(dataState.open, dataState.close)
                setClock(clock.filter(item => item.value !== dataState.time))
                setDataState({
                    ...dataState,
                    time : '',
                    // quota : null,
                })
                console.log('success')
                // setModalEditIsOpen(false)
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

    
  const handleDeleteConfirmation = (e, id) => {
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
          const deletedUser = await hanldeDeleteQuota(e, id)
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

  const hanldeDeleteQuota = async (e, quotaId)  => {
    e.preventDefault()

    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)


    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/quota/${quotaId}`,{
            method: 'DELETE',
            headers: {
                accept: 'application/json',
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
                updateDataSchedule()
                updateClockOptions(dataState.open, dataState.close)
                setClock(clock.filter(item => item.value !== dataState.time))
                setDataState({
                    ...dataState,
                    time : '',
                    // quota : null,
                })
                console.log('success')
                // setModalEditIsOpen(false)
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


    return  <>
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
          <div className="rounded-t mb-0 px-4 py-3 border-b-2">
            <div className="flex flex-wrap items-center">
              <div className="relative w-full px-4 max-w-full flex justify-between">
                <h3
                  className={
                    "font-semibold text-lg " +
                    (color === "light" ? "text-blueGray-700" : "text-white")
                  }
                >
                  Schedule 
                </h3>
                {/* <div className="">
                  <Link href="/role/create">
                    <Button>Create</Button>
                  </Link>
                </div> */}
              </div>
            </div>
          </div>
          <div className="block w-full overflow-x-auto">
            <div>
                {/* <div className="sm:hidden">
                    <label htmlFor="days" className="sr-only">
                    Select a tab
                    </label>
                    <select
                    id="days"
                    name="days"
                    className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    defaultValue={days.find((tab) => tab.current).name}
                    >
                    {days.map((tab) => (
                        <option key={tab.name}>{tab.name}</option>
                    ))}
                    </select>
                </div> */}
                <div className="m-2">
                    <div className="flex justify-between">                        
                        <div className="w-1/2 px-2">
                            {user?.partner?.partner_name === undefined && 
                                <SelectGroup
                                    label="Partner"
                                    name="partner"
                                    options={partnerOptions}
                                    // defaultValue={partner.partners.map(item => ({value:item.id, label:item.partner_name}))}
                                    // defaultValue={partnerOptions.filter(option => param.partner?.includes(option.value))}
                                    onChange={option => {
                                        setParam({
                                            ...param,
                                            partner: option.value
                                        })
                                    }} 
                                />
                            }
                        </div>
                        <div className="w-1/2 px-2">
                            <SelectGroup
                                label="Service"
                                name="service"
                                options={serviceOptions}
                                // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
                                // defaultValue={serviceOptions.filter(option => param.service?.includes(option.value))}
                                onChange={option => {
                                    setParam({
                                        ...param,
                                        service: option.value
                                    })
                                }} 
                            />
                        </div>
                    </div>
                    <hr />
                    <div className="mt-8 border-b border-gray-200">
                        <div className="-mb-px flex space-x-8">
                            {/* {days.map((tab) => (
                            <a
                                key={tab.name}
                                href={tab.href}
                                className={classNames(
                                tab.current
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                                'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
                                )}
                                aria-current={tab.current ? 'page' : undefined}
                            >
                                {tab.name}
                            </a>
                            ))} */}
                            {param.partner === null ? (
                                <div className="py-12 w-full text-center">
                                    <strong>No partner selected.</strong>
                                </div>
                            ): (
                                param.service === null ? (
                                    <div className="py-12 w-full text-center">
                                        <strong>No service selected.</strong>
                                    </div>
                                ):(
                                    schedule.length === 0 ? (
                                        <div className="py-12 w-full text-center">
                                            <strong>Schedule Not Found.</strong>
                                        </div>
                                    ) : (
                                        <div className="w-full ">
                                            <ul className="mb-8 inline-flex w-full text-center">
                                                {schedule.map(item => (
                                                    <li 
                                                        key={item.id}
                                                        className={classNames(
                                                            (item.day === selectedDay) ? 'bg-blueGray-500 text-white rounded-sm' : 'border-b-2 border-gray-500',
                                                            'py-2 px-2 w-full cursor-pointer ',
                                                            'hover:bg-blueGray-500 hover:text-blueGray-500',
                                                        )}
                                                        onClick={() => {
                                                            // updateDataSchedule()
                                                            setSelectedDay(item.day)
                                                            setDataState({
                                                                ...dataState,
                                                                open: item.open, 
                                                                close: item.close, 
                                                                schedule_id: item.id, 
                                                            })
                                                        }}
                                                    >{item.day}</li>
                                                ))}
                                            </ul>
                                            <form autoComplete="off" onSubmit={handleUpdateSchedule} className="flex justify-content-between w-full ">
                                                <div className="flex-auto px-2">
                                                    <InputGroups
                                                        label="Open"
                                                        name="open"
                                                        id="open"
                                                        type="time"
                                                        value={dataState.open || ''}
                                                        // defaultValue={schedule.open}
                                                        onChange={handleChangeField}
                                                        required
                                                    />
                                                </div>
                                                <div className="flex-auto px-2">
                                                    <InputGroups
                                                        label="Close"
                                                        name="close"
                                                        id="close"
                                                        type="time"
                                                        value={dataState.close || ''}
                                                        // defaultValue={schedule.close}
                                                        onChange={handleChangeField}
                                                        required
                                                    />
                                                </div>
                                                <div className="flex-auto px-2">
                                                    {checkPermission(user, 'edit schedule') && 
                                                        <Button className="mt-6" disabled={isLoading}>Simpan</Button>
                                                    }
                                                </div>
                                            </form>
                                            {
                                                (schedule
                                                .find(item => item.day === selectedDay)
                                                .open !== null) &&  (
                                                    <>
                                                    <h2 className="font-semibold px-2">Quota</h2>
                                                    <hr className="my-2"/>
                                                
                                                    <div className="grid md:grid-cols-2">
                                                        {
                                                        schedule
                                                        .find(item => item.day === selectedDay)
                                                        .partner_service_quotas
                                                        .map(scheduleQuota => (
                                                            <div key={scheduleQuota.id} className="inline-flex border-b-2 mx-4 py-4">
                                                                <div className="px-2 w-full self-center">
                                                                    {scheduleQuota.time}
                                                                </div>
                                                                <div className="px-2 w-full self-center">
                                                                    {scheduleQuota.quota}
                                                                </div>
                                                                <div className="flex-auto px-2 self-center">
                                                                    {checkPermission(user, 'delete quota') && 
                                                                        <button 
                                                                            className="bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150"  
                                                                            onClick={e => hanldeDeleteQuota(e, scheduleQuota.id)} disabled={isLoading}
                                                                        >
                                                                            <i className="fas fa-trash"></i>
                                                                        </button>
                                                                    }
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {checkPermission(user, 'create quota') && 
                                                            <form autoComplete="off" onSubmit={hanldeCreateQuota} className="inline-flex border-b-2 mx-4 py-4 sm:p-0 self-center">
                                                                <div className="w-full">
                                                                    <div className="mb-4">
                                                                        <label htmlFor="quota[1]" className="block text-sm font-medium text-gray-700">
                                                                        Clock
                                                                        </label>
                                                                        <div className="mt-1">
                                                                            <select
                                                                                name="time"
                                                                                id="time"
                                                                                type="time"
                                                                                value={dataState.time}
                                                                                // defaultValue={schedule.time}
                                                                                onChange={handleChangeField}
                                                                                required
                                                                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                                            >
                                                                                <option value="" selected> </option>
                                                                                {clock.map((item, index) => (
                                                                                    <option key={index} value={item.value}>
                                                                                        {item.label}
                                                                                    </option>
                                                                                ))}
                                                                            </select>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="px-2" style={{ maxWidth : '100px' }}>
                                                                    <InputGroups
                                                                        label="Quota"
                                                                        name="quota"
                                                                        id="quota"
                                                                        type="number"
                                                                        value={dataState.quota}
                                                                        // defaultValue={schedule.quota}
                                                                        onChange={handleChangeField}
                                                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                                        required
                                                                    />
                                                                </div>
                                                                <div className="flex-auto " style={{ maxWidth: '50px' }}>
                                                                    <Button className="mt-5" disabled={isLoading}><i className="fas fa-plus"></i></Button>
                                                                </div>
                                                            </form>
                                                        }
                                                    </div>
                                                    </>
                                                )
                                            }
                                        </div>
                                    )
                                )
                            )}

                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
}

Schedule.layout = Admin;
