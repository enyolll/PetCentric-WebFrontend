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
import FormatToRp from "Utils/Currency/FormatToRp";
import Datepicker from "react-tailwindcss-datepicker"; 
import { OrderStatus } from "Utils/Order/Status";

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


const getOrdersData = async (
  start = '',
  end = '',
  status = '',
  search = '',
  callback
) => {
  if(!!start && !!!end)
    end = now;
  if(!!end && !!!start)
    start = now;
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders?start=${start}&end=${end}&status=${status}&search=${search}`, {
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


const statusOrderOptions = [
  {
    label: 'Complete',
    value: 'Complete',
  },
  {
    label: 'Failed',
    value: 'Failed',
  },
]

// const columnsTable = [
//   {name: 'no', text: 'No.'},
//   {name: 'customer?.fullname', text: 'Customer', render: item => item?.customer?.fullname},
//   {name: 'membership?.title', text: 'Membership', render: item => item?.membership?.title},
//   {name: 'trx_no', text: 'Order Number'},
//   {name: 'type', text: 'Type'},
//   {name: 'amount', text: 'Total Payment', render: item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.amount)) },
//   {name: 'transfer_at', text: 'Transafer At'},
//   {name: 'status_order', text: 'Status Order'},
//   {name: 'partner?.partner_name', text: 'Partner', render: item => item?.partner?.partner_name},
//   // {name: 'pet_category.type', text: 'Category'},
//   {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
// ]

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

export default function Order({
  partnerOptions,
  serviceOptions,
  transTypeOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [orders, setOrders] = useState([])
  const [openTab, setOpenTab] = useState(1);
  const [trackingModalIsOpen, setTrackingModalIsOpen] = useState(true);
  const [filterDateRange, setFilterDateRange] = useState({ 
    startDate: new Date(), 
    endDate: new Date().setMonth(11) 
  }); 

  const [dataState, setDataState] = useState({
      start: '',
      end: '',
      status: '',
      search: '',
  });
  const [transType, settransType] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateOrdersData()
  }, []);

  useEffect(() => {
    updateOrdersData()
  }, [dataState, transType]);


  const updateOrdersData = () => {
    getOrdersData(
      dataState.start, 
      dataState.end, 
      dataState.status, 
      dataState.search, 
      (data) => {
        setOrders(data)
      }
    );
  }
  
  const handleChangeField = e => {
    setDataState({
        ...dataState,
        [e.target.name]: e.target.value
    })  
  }

  

  const openTrackingModal = (order) => {
    setDataState({
      ...dataState,
      id : order.id,
      status_order: order.status_order
    })
    console.log(dataState);
    setTrackingModalIsOpen(true)
    console.log(dataState)
  }
  
  const handleSubmitEdit = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("status_order", dataState.status_order);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/orders/${dataState.id}`,{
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
          updateOrdersData()
          console.log('success')
          setTrackingModalIsOpen(false)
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
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/export_order?start=${dataState.start}&end=${dataState.end}&service=${dataState.service?.value ?? ''}&partner=${dataState.partner?.value ?? ''}&type=${!!transTypeParam ? transTypeParam : ''}`, {
        method: 'GET',
        headers: {
            accept: 'text/csv',
            authorization: 'Bearer ' + cookies.token,
        },
    })
    // .then(this.checkStatus.bind(this))
    .then((response) => response.text())
    .then((responseText) => download(`order.csv`, responseText))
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
                      "w-full font-semibold text-lg " +
                      (color === "light" ? "text-blueGray-700" : "text-white")
                    }
                  >
                    Order Data
                  </h3>
                  <div className="w-full inline-flex justify-between items-center">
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
                    {/* {checkPermission(user, 'export order') &&  */}
                      <div className="w-full">
                        {/* <Button
                          onClick={handleExport}
                          disabled={isLoading}
                          >
                          Export
                        </Button> */}
                        {/* <ButtonDropdown
                          buttontext="Export"
                          // list={['Bembership', 'Booking']}
                          list={transTypeOptions.map(item=>item.value)}
                          onClick={value => {
                            settransType(value)
                            handleExport(value)
                          }}
                        /> */}
                        {/* date range filter */}
                        <Datepicker 
                          value={filterDateRange} 
                          onChange={setFilterDateRange} 
                        /> 
                      </div>
                    {/* } */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">
              <OrderTab
                openTab={openTab}
                setOpenTab={setOpenTab}
              />
              <div className="flex justify-end m-3">
                  <input
                      type="text"
                      name="search"
                      id="search"
                      placeholder="Search here"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-3/12 sm:text-sm border-gray-300 rounded-md"
                      onChange={(e) => {
                          setSearch(e.target.value)
                      }}
                  />
              </div>
              <div className="p-4 flex-col space-y-4">
                {orders.map(order => (
                  <div className="w-full rounded-lg shadow-lg border">
                    <div className="px-4 py-2 w-full inline-flex justify-between ">
                      <div>
                        <span className="text-[#5A90E1]">{order.code}</span> / <span>{new Date(order.created_at).toLocaleTimeString()}</span>
                      </div>
                      <div>
                        <span>{order.order_status?.title}</span>
                      </div>
                    </div>
                    <div className="py-4 w-full justify-between border-t border-b">
                      <div className="w-full grid grid-cols-3 justify-center">
                        <div id="product" className="px-4 w-full flex flex-col border-r">
                          <div className="border rounded inline-flex justify-between">
                          {/* {JSON.stringify(order.order_partners?.[0]?.order_partner_products?.[0])} */}
                            <img  className="object-cover" width="60px" height="60px" src={order.order_partners?.[0]?.order_partner_products?.[0]?.product?.product_gallery?.image_url} alt="" />
                            <div className="px-2 w-full flex flex-col whitespace-pre-wrap">
                              <span>{order.order_partners?.[0]?.order_partner_products?.[0]?.title}</span>
                              <span>SKU : {order.order_partners?.[0]?.order_partner_products?.[0]?.sku}</span>
                              <span>
                                {FormatToRp(order.order_partners?.[0]?.order_partner_products?.[0]?.price_original)} 
                                {' '} x {' '} 
                                {order.order_partners?.[0]?.order_partner_products?.[0]?.quantity}
                                product 
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            {order.order_partners?.[0]?.order_partner_products.length + 1} more products
                          </div>
                        </div>
                        <div id="customer" className="px-4 flex flex-col">
                          <strong>Address</strong>
                          <span>{order.order_customer_address?.name}</span>
                          <span>{order.order_customer_address?.full_address}</span>
                        </div>
                        <div id="partner" className="px-4 flex flex-col justify-between">
                          <div className="flex flex-col">
                            <strong>Shipment</strong>
                            <span>{order.order_partners?.[0]?.delivery_ekspedisi_code}</span>
                            <span>{order.order_partners?.[0]?.delivery_ekspedisi_service}</span>
                          </div>
                          <div className="flex flex-col">
                            <strong>Resi No.</strong>
                            <span>{order.order_partners?.[0]?.delivery_receipt}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-2 w-full inline-flex justify-between border-t border-b">
                      <span>Total Payment</span>
                      <span>{order.price_total}</span>
                    </div>
                    <div className="px-4 py-2 w-full inline-flex justify-end space-x-4">
                    {order.order_status.status === OrderStatus.Shipping && (

                      <div className="w-32">
                        <Button  className="w-32" onClick={() => openTrackingModal(1)}>Tracking</Button>
                      </div>
                    )}
                    {order.order_status.status === OrderStatus.New && (
                      <>
                        <div className="w-52">
                          <Button >Confirm Payment</Button>
                        </div>
                        <div className="w-32">
                          <Button outlined>Reject</Button>
                        </div>
                      </>
                    )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>


      
      {/* Tracking Modal modal */}
      <RegularModal
        isOpen={trackingModalIsOpen}
        setIsOpen={setTrackingModalIsOpen}
        title="Tracking"
      >
        <div className="w-full flex flex-col space-y-4">
          <div className="w-full grid grid-cols-2 gap-4">
            <div className="px-12 flex flex-col space-y-2">
              <strong>Expedition</strong>
              <p>JNE - Trucking</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Estimation Arrival</strong>
              <p>03-04 June 2023</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Service</strong>
              <p>JNE - Trucking</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Status</strong>
              <p>Delivered</p>
            </div>
          </div>
          <div className="px-12 w-full inline-flex space-y-12 border-t-2 border-b-2 py-4">
            <strong>No. Resi</strong>
            <p>TLJC3DFC83RX5HWR</p>
          </div>
          <div className="p-6 flex flex-col">
            {new Array(5).fill(1).map((item, index) => (
              <div className="relative w-full flex flex-col space-y-4 pb-6 pl-6 " style={{ borderLeft:'3px solid', borderStyle: 'dashed' }}>
                <div className="w-4 h-4 rounded-full  absolute" style={{ background: 'green', left: '-9px' }}></div>
                <strong className="mt-0" style={{ margin:'0px' }}>WITH DELIVERY COURIER [JAKARTA, SP PANCORAN]</strong>
                <p>08.46 WIB | 04 June 2023</p>
              </div>
            ))}
          </div>
        </div>
      </RegularModal>
    </>
  );
}

Order.layout = Admin;



function OrderTab ({
  openTab = 1,
  setOpenTab = (n) => {},
  ...props
}) {
  return (
    <>
      {/*// Tabs*/}
      <div className="flex flex-wrap">
          <div className="w-full p-4">
              <ul
                  className="w-full flex mb-0 list-none pt-3 pb-4 flex-row flex-nowrap overflow-x-scroll"
                  role="tablist"
              >
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 1
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(1);
                          }}
                          data-toggle="tab"
                          href="#link1"
                          role="tablist"
                      >
                          All Order
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 2
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(2);
                          }}
                          data-toggle="tab"
                          href="#link2"
                          role="tablist"
                      >
                          New Order
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 3
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(3);
                          }}
                          data-toggle="tab"
                          href="#link3"
                          role="tablist"
                      >
                          Waiting Confirmation
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 4
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(4);
                          }}
                          data-toggle="tab"
                          href="#link4"
                          role="tablist"
                      >
                          Ready to Ship
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 5
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(5);
                          }}
                          data-toggle="tab"
                          href="#link5"
                          role="tablist"
                      >
                          Shipping
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 5
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(5);
                          }}
                          data-toggle="tab"
                          href="#link5"
                          role="tablist"
                      >
                          Completed
                      </a>
                  </li>
                  <li className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === 5
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(5);
                          }}
                          data-toggle="tab"
                          href="#link5"
                          role="tablist"
                      >
                          Failed
                      </a>
                  </li>
              </ul>
          </div>
      </div>
      {/*End Tabs*/}
    </>
  )
}