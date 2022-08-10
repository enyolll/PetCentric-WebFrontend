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

  const partnerOptions = resPartner.data?.map(partner => ({
    label: partner.partner_name,
    value: partner.id
  }))

  // const resService = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`, {
  //   method: 'GET',
  //   headers: {
  //     accept: 'application/json',
  //     authorization: 'Bearer ' + cookies.token,
  //   }
    
  // })
  // .then(res => {
  //   if(res.status != 200){  
      
  //   }else if(res.status == 401){
  //     router.push('/auth/login')
  //   }
  //   return res.json()
  // })
  // .catch(err => console.error(err))

  // const serviceOptions = resService.data.map(service => ({
  //   label: service.service_name,
  //   value: service.id
  // }))


  return {
    props: {
      partnerOptions: partnerOptions,
      // serviceOptions: serviceOptions,
    },
  }
}



const now = [
  (new Date()).getFullYear(),
  (new Date()).getMonth(),
  (new Date()).getDay(),
].join('-');


const getTransactionsData = async (
  start = '',
  end = '',
  filterName = '',
  filterValue = '',
  callback
) => {
  if(!!start && !!!end)
    end = now;
  if(!!end && !!!start)
    start = now;
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction?type=booking&start=${start}&end=${end}&collumn_search=${filterName}&search=${filterValue}`, {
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
    const addedIndex = res.data?.map((item, index) => ({
      ...item,
      no: index + 1,
    }))
    callback(addedIndex)
  })
}

const checkPermission = (userContext, permissionName) => {
  return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions?.map(item => item.name).includes(permissionName))
}


const statusTransactionOptions = [
  {
    label: 'Complete',
    value: 'Complete',
  },
  {
    label: 'Failed',
    value: 'Failed',
  },
]

const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'booking_id', text: 'Booking ID'},
  {name: 'booking_date', text: 'Booking Date & Time', render: item => `${item?.booking_date} ${item.partner_quota?.time}`},
  // {name: 'partner_quota?.time', text: 'Time', render: item => item?.partner_quota?.time},
  {name: 'partner?.partner_name', text: 'Partner', render: item => item?.partner?.partner_name},
  {name: 'customer?.fullname', text: 'Customer', render: item => item?.customer?.fullname},
  {name: 'partner_service_quota?.service?.service_name', text: 'Service', render: item => item?.partner_service_quota?.service?.service_name},
  // {name: 'transaction_details?.transaction_detail_products?.product?.product_name', text: 'Product', render: item => item?.transaction_details?.flatMap(item => item.transaction_detail_products)?.flatMap(item => item.product.product_name)?.map(item2 => (
  //   <li>{item2}</li>
  // ))},
  {name: 'amount', text: 'Total Payment', render: item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.amount)) },
  {name: 'status_transaction', text: 'Status'},
]
export default function Booking({
  partnerOptions,
  serviceOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [transactions, setTransactions] = useState([])
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

  const [dataState, setDataState] = useState({
      start: '',
      end: '',
      status_transaction: '',
      filter_name: '',
      filter_value: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateTransactionsData()
  }, []);

  useEffect(() => {
    updateTransactionsData()
  }, [dataState]);

  const updateTransactionsData = () => {
    getTransactionsData(
      dataState.start, 
      dataState.end, 
      dataState.filter_name, 
      dataState.filter_value, 
      (data) => {
        setTransactions(data)
      }
    );
  }
  
  const handleChangeField = e => {
    setDataState({
        ...dataState,
        [e.target.name]: e.target.value
    })  
  }

  

  const openEditModal = (transaction) => {
    setDataState({
      ...dataState,
      id : transaction.id,
      status_transaction: transaction.status_transaction
    })
    console.log(dataState);
    setModalEditIsOpen(true)
    console.log(dataState)
  }
  
  const handleSubmitEdit = async (e, statusTransaction = null)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("status_transaction", statusTransaction || dataState.status_transaction);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/confirm_transaction/${dataState.id}`,{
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
          updateTransactionsData()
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
                    Booking Data
                  </h3>
                  {/* <div className="">
                    {checkPermission(user, 'create transaction') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                  </div> */}
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr class="py-2"/>
              <div className="flex flex-wrap space-x-2 w-full  ">
              {user?.partner?.partner_name === undefined && 
                  <div className="w-full sm:w-6/12 md:w-6/12 lg:w-4/12 px-4">
                    <SelectGroup
                      label="Partner"
                      name="partner"
                      options={partnerOptions}
                      // defaultValue={partnerOptions.find(option => option.value === dataState.partner)}
                      onChange={option => {
                        setDataState({
                          ...dataState,
                          // partner: option.value
                          filter_value: option?.value ?? '',
                          filter_name: option?.value ? 'partner_id' : ''
                        })
                      }} 
                      isClearable={true}
                    />
                  </div>
                }
                {/* <div className="w-full sm:w-6/12 md:w-6/12 lg:w-4/12 px-4">
                  <SelectGroup
                    label="Service"
                    name="service"
                    options={serviceOptions}
                    // defaultValue={serviceOptions.find(option => option.value === dataState.service)}
                    onChange={option => {
                      setDataState({
                        ...dataState,
                        // service: option.value
                        filter_value: option.value,
                        filter_name: 'service_id'
                      })
                    }} 
                  />
                </div> */}
                <div className="w-full sm:w-6/12 md:w-6/12 lg:w-4/12 px-4">
                  <InputGroups
                      name="start"
                      type="date"
                      label="Start"
                      onChange={handleChangeField}
                      value={dataState.start}
                  />
                </div>
                <div className="w-full sm:w-6/12 md:w-6/12 lg:w-4/12 px-4">
                  <InputGroups
                      name="end"
                      type="date"
                      label="End"
                      onChange={handleChangeField}
                      value={dataState.end}
                  />
                </div>
              </div>
              <Table
                columns={columnsTable}
                rows={transactions}
                setRows={setTransactions}
                onEditCallback={checkPermission(user, 'confirm transaction')  
                    ? (item) =>  openEditModal(item) 
                    : undefined
                  }
                onShowCallback={(item) => router.push(`/booking/${item.id}`)}
              />
            </div>
          </div>
        </div>
      </div>


      
      {/* edit modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Edit Booking"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="inline-flex flex-wrap md:flex-nowrap space-x-4 w-full">
            {/* <SelectGroup
              label="Status Transaction *"
              name="status_transaction"
              options={statusTransactionOptions}
              defaultValue={statusTransactionOptions.find(option => option.value === dataState.status_transaction)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  status_transaction: option.value
                })
              }} 
              isDisabled={dataState.status_transaction === 'Complete'}
              required
            />

            <Button 
              type="submit"
              disabled={isLoading || dataState.status_transaction === 'Complete'}  
            >Submit</Button> */}
            <button
              disabled={isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled'}
              className={[
                'w-full md:w-6/12 bg-blueGray-800 text-white active:bg-blueGray-600 text-sm font-bold uppercase m-2 px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none ease-linear transition-all duration-150',
                (isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled')
                  ? 'cursor-not-allowed' : '',
                (dataState.status_transaction !== 'Pending' && dataState.status_transaction !== 'Complete')
                  ? 'opacity-50 ' : ''
              ].join(' ')}
              type="submit"
              onClick={(e) => {
                setDataState({
                  ...dataState,
                  status_transaction: 'Complete'
                })
                handleSubmitEdit(e, 'Complete')
                console.log(dataState.status_transaction)
              }}
            >
              Complete
            </button>
            <button
              disabled={isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled'}
              className={[
                'w-full md:w-6/12 bg-orange-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase m-2 px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none ease-linear transition-all duration-150',
                (isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled')
                  ? 'cursor-not-allowed' : '',
                (dataState.status_transaction !== 'Pending' && dataState.status_transaction !== 'Failed')
                  ? 'opacity-50 ' : ''
              ].join(' ')}
              type="submit"
              onClick={(e) => {
                setDataState({
                  ...dataState,
                  status_transaction: 'Failed'
                })
                handleSubmitEdit(e, 'Failed')
                console.log(dataState.status_transaction)
              }}
              >
              Failed
            </button>
            <button
              disabled={isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled'}
              className={[
                'w-full md:w-6/12 bg-red-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase m-2 px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none ease-linear transition-all duration-150',
                (isLoading || dataState.status_transaction === 'Complete' || dataState.status_transaction === 'Failed' || dataState.status_transaction === 'Cancelled')
                  ? 'cursor-not-allowed' : '',
                (dataState.status_transaction !== 'Pending' && dataState.status_transaction !== 'Cancelled')
                  ? 'opacity-50 ' : ''
              ].join(' ')}
              type="submit"
              onClick={(e) => {
                setDataState({
                  ...dataState,
                  status_transaction: 'Cancelled'
                })
                handleSubmitEdit(e, 'Cancelled')
                console.log(dataState.status_transaction)
              }}
              >
              Cancelled
            </button>

        </form>
      </RegularModal>
    </>
  );
}

Booking.layout = Admin;
