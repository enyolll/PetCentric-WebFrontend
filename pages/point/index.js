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


const getPointData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point`, {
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
  {name: 'remark', text: 'Gift'},
  {name: 'current_point', text: 'Current Point'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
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
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
      customer_id: '',
      point: '',
      redeem_date: currentInputDate(),
      remark: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateServiceData()
  }, []);

  useEffect(() => {
    setDataState({
      customer_id: '',
      point: '',
      redeem_date: currentInputDate(),
      remark: '',
    })
  }, [modalCreateIsOpen]);

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  const updateServiceData = () => {
    getPointData((data) => {
      setPoints(data)
    });
  }

  const openEditModal = (healthStatus) => {
    setDataState({
      id: healthStatus.id,
      point_name: healthStatus.point_name,
      customer_id: user?.customer_id || healthStatus.customer_id,
      photo: healthStatus.photo,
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
    formData.append("point_name", dataState.point_name);
    formData.append("customer_id", dataState.customer_id);
    if(typeof dataState.photo !== 'string')
      formData.append("photo", dataState.photo);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/point/${dataState.id}`,{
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
                    Point Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create point') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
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
      <RegularModal
        isOpen={modalCreateIsOpen}
        setIsOpen={setModalCreateIsOpen}
        title="Create Point"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
            {!(user?.customer?.id) && 
              <SelectGroup
                label="Username *"
                name="customer_id"
                options={customerOptions}
                onChange={option => {
                  setDataState({
                    ...dataState,
                    customer_id: option.value
                  })
                }} 
                required
              />
            }
            <InputGroups
                name="point"
                label="Point *"
                placeholder="Point"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <InputGroups
                label="Date Redeem"
                name="redeem_date"
                type="date"
                defaultValue={currentInputDate()}
                onChange={handleChangeField}
            />
            <TextareaGroup
                name="remark"
                label="Remark"
                type="date"
                onChange={handleChangeField}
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
        title="Edit Point"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
        {!(user?.customer?.id) && 
              <SelectGroup
                label="Customer *"
                name="customer_id"
                options={customerOptions}
                defaultValue={customerOptions.find(customer => customer.value === dataState.customer_id)}
                onChange={option => {
                  setDataState({
                    ...dataState,
                    customer_id: option.value
                  })
                }} 
                required
              />
            }
            <InputGroups
                name="point"
                label="Point *"
                placeholder="Point"
                defaultValue={dataState.point}
                onChange={handleChangeField}
                required
                autoFocus
            />
            <InputGroups
                name="redeem_date"
                label="Date Redeem"
                type="date"
                defaultValue={dataState.redeem_data}
                onChange={handleChangeField}
            />
            <TextareaGroup
                name="remark"
                label="Remark"
                defaultValue={dataState.remark}
                onChange={handleChangeField}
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

Point.layout = Admin;
