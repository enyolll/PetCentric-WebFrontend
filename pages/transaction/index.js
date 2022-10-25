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
import { Switch } from "@headlessui/react";
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import ButtonDropdown from "components/Dropdowns/ButtonDropdown";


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

  const partnerOptions = resPartner.data?.map(partner => ({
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

  const serviceOptions = resService.data?.map(service => ({
    label: service.service_name,
    value: service.id
  }))

  const resTransType = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction_type`, {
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

  const transTypeOptions = resTransType.data?.map(service => ({
    label: service.type,
    value: service.type
  }))


  return {
    props: {
      partnerOptions: partnerOptions,
      serviceOptions: serviceOptions,
      transTypeOptions: transTypeOptions,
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
  transType = false,
  callback
) => {
  if(!!start && !!!end)
    end = now;
  if(!!end && !!!start)
    start = now;
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction?start=${start}&end=${end}&collumn_search=${filterName}&search=${filterValue}`, {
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
  {name: 'customer?.fullname', text: 'Customer', render: item => item?.customer?.fullname},
  {name: 'membership?.title', text: 'Membership', render: item => item?.membership?.title},
  {name: 'trx_no', text: 'Transaction Number'},
  {name: 'type', text: 'Type'},
  {name: 'amount', text: 'Total Payment', render: item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.amount)) },
  {name: 'transfer_at', text: 'Transafer At'},
  {name: 'status_transaction', text: 'Status Transaction'},
  {name: 'partner?.partner_name', text: 'Partner', render: item => item?.partner?.partner_name},
  // {name: 'pet_category.type', text: 'Category'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

function download(filename, text) {
  var pom = document.createElement('a');
  pom.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(text));
  pom.setAttribute('download', filename);

  if (document.createEvent) {
      var event = document.createEvent('MouseEvents');
      event.initEvent('click', true, true);
      pom.dispatchEvent(event);
  }
  else {
      pom.click();
  }
}

export default function Transaction({
  partnerOptions,
  serviceOptions,
  transTypeOptions,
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
      service: '',
      partner: '',
  });
  const [transType, settransType] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateTransactionsData()
  }, []);

  useEffect(() => {
    updateTransactionsData()
  }, [dataState, transType]);


  const updateTransactionsData = () => {
    getTransactionsData(
      dataState.start, 
      dataState.end, 
      dataState.filter_name, 
      dataState.filter_value, 
      transType,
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
  
  const handleSubmitEdit = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("status_transaction", dataState.status_transaction);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction/${dataState.id}`,{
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

  
  const handleExport = async (transTypeParam = '') => {
    // e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()

    // console.log(cookies)
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/export_transaction?start=${dataState.start}&end=${dataState.end}&service=${dataState.service?.value ?? ''}&partner=${dataState.partner?.value ?? ''}&type=${!!transTypeParam ? transTypeParam : ''}`, {
        method: 'GET',
        headers: {
            accept: 'text/csv',
            authorization: 'Bearer ' + cookies.token,
        },
    })
    // .then(this.checkStatus.bind(this))
    .then((response) => response.text())
    .then((responseText) => download(`transaction.csv`, responseText))
    .catch((error) => {
        console.error(error)
    })
    // .then(response => response.blob())
    // .then(blob => saveAs(blob, 'test.csv'))
    // .then(res => res.json())
    // .then(res => {
    //     if(res.code === 200){
    //       console.log('success')
    //     }else{
    //       setError(res.msg)
    //       if(res.code === 401){
    //         router.push('/auth/login')
    //       }
    //     }
    // })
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
                    Transaction Data
                  </h3>
                  <div className="inline-flex justify-between items-center">
                      <div className="w-full inline-flex px-4">
                        {/* <InputGroups
                            name="is_membership"
                            type="checkbox"
                            label="Membership"
                            onChange={(e) => {
                              if(e.target.checked)
                                settransType(true)
                              else
                                settransType(false)
                            } }
                            value={transType}
                        /> */}
                        {/* <div className="mb-4 inline-flex w-full items-center">
                          <label htmlFor='is_membership' className="m-1 block text-sm font-medium text-gray-700">
                            Membership
                          </label>
                          <div className="m-1 min-w-1">
                            <input
                              type='checkbox'
                              name='is_membership'
                              id='is_membership'
                              className={`shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md `}
                              onChange={(e) => {
                                if(e.target.checked)
                                  settransType(true)
                                else
                                  settransType(false)
                              } }
                              value={transType}
                            />
                          </div>
                        </div> */}
                      </div>
                    {/* {checkPermission(user, 'export transaction') &&  */}
                      <div className="w-full">
                        {/* <Button
                          onClick={handleExport}
                          disabled={isLoading}
                          >
                          Export
                        </Button> */}
                        <ButtonDropdown
                          buttontext="Export"
                          // list={['Bembership', 'Booking']}
                          list={transTypeOptions.map(item=>item.value)}
                          onClick={value => {
                            settransType(value)
                            handleExport(value)
                          }}
                        />
                      </div>
                    {/* } */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr class="py-2"/>
              <div className="flex flex-wrap space-x-2 w-full  ">
                {user?.partner?.partner_name === undefined && 
                  <div className="w-full sm:w-6/12 md:w-6/12 lg:w-3/12 px-4">
                    <SelectGroup
                      label="Partner"
                      name="partner"
                      options={partnerOptions}
                      // defaultValue={partnerOptions.find(option => option.value === dataState.partner)}
                      value={dataState.partner}
                      onChange={option => {
                        setDataState({
                          ...dataState,
                          // partner: option.value
                          filter_value: option?.value ?? '',
                          filter_name: option?.value ? 'partner_id' : '',
                          partner: option,
                          service: '',
                        })
                      }} 
                      isClearable={true}
                    />
                  </div>
                }
                <div className="w-full sm:w-6/12 md:w-6/12 lg:w-3/12 px-4">
                  <SelectGroup
                    label="Service"
                    name="service"
                    options={serviceOptions}
                    // defaultValue={serviceOptions.find(option => option.value === dataState.service)}
                    value={dataState.service}
                    onChange={option => {
                      setDataState({
                        ...dataState,
                        // service: option.value
                        filter_value: option?.value ?? '',
                        filter_name: option?.value ? 'service_id' : '',
                        service: option,
                        partner: '',
                      })
                    }} 
                    isClearable={true}
                  />
                </div>
                <div className="w-full sm:w-6/12 md:w-6/12 lg:w-3/12 px-4">
                  <InputGroups
                      name="start"
                      type="date"
                      label="Start"
                      onChange={handleChangeField}
                      value={dataState.start}
                  />
                </div>
                <div className="w-full sm:w-6/12 md:w-6/12 lg:w-3/12 px-4">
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
                // onEditCallback={checkPermission(user, 'confirm transaction')  
                //     ? (item) =>  openEditModal(item) 
                //     : undefined
                //   }
                onShowCallback={(item) => router.push(`/transaction/${item.id}`)}
              />
            </div>
          </div>
        </div>
      </div>


      
      {/* edit modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Update Transaction"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
            <SelectGroup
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
            >Submit</Button>

        </form>
      </RegularModal>
    </>
  );
}

Transaction.layout = Admin;
