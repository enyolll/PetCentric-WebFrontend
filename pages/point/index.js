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
import TextareaGroup from "components/Input/TextareaGroup";


export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx)
  
  const resCustomer = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/customer`, {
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

  const customerOptions = resCustomer.data.map(customer => ({
    label: customer.username,
    value: customer.id
  }))

  return {
    props: {
      customerOptions: customerOptions,
    },
  }
}

const now = [
  (new Date()).getFullYear(),
  (new Date()).getMonth(),
  (new Date()).getDay(),
].join('-');

const getPointData = async (
  start = '',
  end = '',
  callback
) => {
  if(!!start && !!!end)
    end = now;
  if(!!end && !!!start)
    start = now;
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point?start=${start}&end=${end}`, {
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


const getCustomersData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/customer`, {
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
  {name: 'customer?.fullname', text: 'Username'},
  {name: 'point', text: 'Redeem Point'},
  {name: 'remark', text: 'Remark'},
  {name: 'current_point', text: 'Current Point'},
  {name: 'reedem_date', text: 'Reedem Date', render: item => FormatDateYMD(item.redeem_date)},
]


const columnsTableCustomer = [
  {name: 'no', text: 'No.'},
  {name: 'username', text: 'Username'},
  {name: 'points?.point', text: 'Point'},
  {name: 'email', text: 'Email'},
  {name: 'phone', text: 'Phone'},
  {name: 'fullname', text: 'Full Name'},
]

const currentInputDate = () => {
  const date = new Date()
  const day = ("0" + date.getDate()).slice(-2);
  const month = ("0" + (date.getMonth() + 1)).slice(-2);

  const today = date.getFullYear() + "-" + (month) + "-" + (day);
  return today
}

export default function Point({customerOptions}) {
  const color = "light"

  const user = useContext(UserContext);

  const [points, setPoints] = useState([])
  const [customers, setCustomers] = useState([])
  const [modalAddPointIsOpen, setModalAddPointIsOpen] = useState(false);
  const [modalRedeemPointIsOpen, setModalRedeemPointIsOpen] = useState(false);
  const [filterState, setFilterState] = useState({
    start: '',
    end: '',
  })
  const [dataState, setDataState] = useState({
      customer_id: '',
      point: '',
      redeem_date: currentInputDate(),
      remark: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updatePointData()
    updateCustomersData()
  }, []);
  
  useEffect(() => {
    updatePointData()
  }, [filterState]);

  useEffect(() => {
    if(modalAddPointIsOpen || modalRedeemPointIsOpen)
      setError('')
  }, [modalAddPointIsOpen, modalRedeemPointIsOpen])

  const updatePointData = () => {
    getPointData(filterState.start, filterState.end, (data) => {
      setPoints(data)
    });
  }
  
  const updateCustomersData = () => {
    getCustomersData((data) => {
      setCustomers(data)
    });
  }

  const openAddPointModal = (e, item) => {
    setDataState(current => ({
      customer_id: item.id,
      point: item.points.point,
      redeem_date: currentInputDate(),
      remark: '',
    }))
    setModalAddPointIsOpen(true)
  }
  const openRedeemPointModal = (e, item) => {
    setDataState(current => ({
      customer_id: item.id,
      point: item.points.point,
      redeem_date: currentInputDate(),
      remark: '',
    }))
    setModalRedeemPointIsOpen(true)
  }

  const handleChangeField = e => {
      setDataState({
          ...dataState,
          [e.target.name]: e.target.value
      })
  }

  const handleAddSubmit = async e  => {
      e.preventDefault()
      
      setIsLoading(true)
      // setImagePreview(null)
      setError('')

      const cookies = parseCookies()
      console.log(dataState)

      var formData = new FormData();
      formData.append("customer_id", dataState.customer_id);
      formData.append("point", dataState.point);
      formData.append("redeem_date", dataState.redeem_date);
      formData.append("remark", dataState.remark);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point`,{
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
            updatePointData()
            updateCustomersData()
            console.log('success')
            setModalAddPointIsOpen(false)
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


  const handleRedeemSubmit = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    // setImagePreview(null)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("customer_id", dataState.customer_id);
    formData.append("point", -dataState.point);
    formData.append("redeem_date", dataState.redeem_date);
    formData.append("remark", dataState.remark);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point`,{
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
          updatePointData()
          updateCustomersData()
          console.log('success')
          setModalRedeemPointIsOpen(false)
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

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point/${id}`,{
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
          updatePointData()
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
                    Customer 
                  </h3>
                  <div className="">
                    {/* {checkPermission(user, 'create point') && 
                      <Button
                        onClick={() => setModalAddPointIsOpen(true)}
                        >
                        Create
                      </Button>
                    } */}
                    {/* <Link href="/point/create">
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
                columns={columnsTableCustomer}
                rows={customers}
                setRows={setCustomers}
                pagination={10}
                otherRawAction={item => checkPermission(user, 'create point') && [
                  <button
                      onClick={e  => openRedeemPointModal(e, item)}
                      className={`bg-blueGray-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150`}
                    ><i className="fas fa-minus"></i></button>,
                  <button
                      onClick={e  => openAddPointModal(e, item)}
                      className={`bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150`}
                    ><i className="fas fa-plus"></i></button>,
                ]}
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
                    History Point
                  </h3>
                  <div className="">
                    {/* {checkPermission(user, 'create point') && 
                      <Button
                        onClick={() => setModalAddPointIsOpen(true)}
                        >
                        Create
                      </Button>
                    } */}
                    {/* <Link href="/point/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr />
              
              <div className="mt-5 flex flex-wrap space-x-2 w-full  "> 
                <div className="w-full sm:w-6/12 md:w-6/12  px-4">
                  <InputGroups
                      name="start"
                      type="date"
                      label="Start"
                      onChange={(e) => setFilterState(curr => ({
                        ...curr,
                        start: e.target.value
                      }))}
                      value={filterState.start}
                  />
                </div>
                <div className="w-full sm:w-6/12 md:w-6/12  px-4">
                  <InputGroups
                      name="end"
                      type="date"
                      label="End"
                      onChange={(e) => setFilterState(curr => ({
                        ...curr,
                        end: e.target.value
                      }))}
                      value={filterState.end}
                  />
                </div>
              </div>
              <Table
                columns={columnsTable}
                rows={points}
                setRows={setPoints}
                // onEditCallback={checkPermission(user, 'edit point') 
                //     ? (item) =>  openEditModal(item) 
                //     : undefined
                //   }
                // onDeleteCallback={checkPermission(user, 'delete point')
                //     ? (itemId) => handleDeleteConfirmation(itemId)
                //     : undefined
                //   }
              />
            </div>
          </div>
        </div>
      </div>

      {/* create modal */}
      {/* {modalAddPointIsOpen && */}
      <RegularModal
        isOpen={modalAddPointIsOpen}
        setIsOpen={setModalAddPointIsOpen}
        title="Add Point"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleAddSubmit} className="">
            <SelectGroup
              label="Username *"
              name="customer_id"
              options={customerOptions}
              defaultValue={customerOptions.find(item => item.value === dataState.customer_id)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  customer_id: option.value
                })
              }} 
              required
              isDisabled={true}
            />
            <InputGroups
                type="number"
                min={0}
                name="point"
                label="Current Point *"
                placeholder="Point"
                // withResetButton={true}
                onChange={handleChangeField}
                defaultValue={dataState.point}
                required
                disabled
            />
            <InputGroups
                type="number"
                min={0}
                name="point"
                label="Add Point *"
                placeholder="Point"
                // withResetButton={true}
                onChange={handleChangeField}
                // defaultValue={dataState.point}
                required
                autoFocus
            />
            <InputGroups
                label="Date Redeem *"
                name="redeem_date"
                type="date"
                defaultValue={currentInputDate()}
                onChange={handleChangeField}
                required
            />
            <TextareaGroup
                name="remark"
                label="Remark *"
                type="date"
                onChange={handleChangeField}
                required
            />

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
      {/* } */}


      {/* edit modal */}
      {/* {modalRedeemPointIsOpen && */}
      <RegularModal
        isOpen={modalRedeemPointIsOpen}
        setIsOpen={setModalRedeemPointIsOpen}
        title="Redeem Point"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleRedeemSubmit} className="">
            <SelectGroup
              label="Username *"
              name="customer_id"
              options={customerOptions}
              defaultValue={customerOptions.find(item => item.value === dataState.customer_id)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  customer_id: option.value
                })
              }} 
              required
              isDisabled={true}
            />
            <InputGroups
                type="number"
                min={0}
                name="point"
                label="Current Point *"
                placeholder="Point"
                // withResetButton={true}
                onChange={handleChangeField}
                defaultValue={dataState.point}
                required
                disabled
            />
            <InputGroups
                type="number"
                min={0}
                name="point"
                label="Redeem Point *"
                placeholder="Point"
                // withResetButton={true}
                onChange={handleChangeField}
                // defaultValue={dataState.point}
                required
                autoFocus
            />
            <InputGroups
                label="Date Redeem *"
                name="redeem_date"
                type="date"
                defaultValue={currentInputDate()}
                onChange={handleChangeField}
                required
            />
            <TextareaGroup
                name="remark"
                label="Remark *"
                type="date"
                onChange={handleChangeField}
                required
            />
            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
      {/* } */}
    </>
  );
}

Point.layout = Admin;
