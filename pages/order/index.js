import {useState, useEffect, useContext, useCallback} from "react";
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
import { getColorClass, GetLabelForAdmin, GetLabelForPartner, OrderStatus } from "Utils/Order/Status";
import { debounce } from 'lodash'
import Link from "next/link";
import AddDays from "Utils/Date/AddDays";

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



const checkPermission = (userContext, permissionName) => {
  return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions?.map(item => item.name).includes(permissionName))
}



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


const TABS = [
  {text: 'All Order', status: 0},
  {text: 'New order', status: OrderStatus.New},
  {text: 'Waiting Confirmation', status: OrderStatus.ConfirmedByOperator},
  {text: 'Ready To Ship', status: OrderStatus.AcceptedByPartner},
  {text: 'Shipping', status: OrderStatus.Shipping},
  {text: 'Completed', status: OrderStatus.Completed},
  {text: 'Failed', status: OrderStatus.Failed},
]
export default function Order({
  partnerOptions,
  serviceOptions,
  transTypeOptions,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [dataReceipt, setDataReceipt] = useState([{orderId:'', receipt: '', isEdit: false}]);
  const [dataRajaOngkir, setDataRajaOngkir] = useState({})
  const [selectedOrder, setSelectedOrder] = useState({});
  const [orders, setOrders] = useState([])
  const [openTab, setOpenTab] = useState(0);
  const [trackingModalIsOpen, setTrackingModalIsOpen] = useState(false);
  const [filterDateRange, setFilterDateRange] = useState({ 
    startDate: null, //new Date('01/01/2022'), 
    endDate: null, //new Date('01/01/2999') 
  }); 

  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(false);


  useEffect(() => {
    updateOrdersData()
  }, []);

  useEffect(() => {
    // console.log(filterDateRange)
    // debounce(updateOrdersData, 500)
    updateOrdersData()
  }, [openTab, filterDateRange, search]);

  
  const getOrdersData = async (
    start = '',
    end = '',
    status = '',
    search = '',
    callback
  ) => {
    setIsLoading(true)
    if(!!start && !!!end)
      end = now;
    if(!!end && !!!start)
      start = now;
    if(!status) 
      status = '';
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders?start_date=${start}&end_date=${end}&status=${status}&search=${search}`, {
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
    .finally(() => setIsLoading(false))
  }


  const getOrdersDataFn = useCallback(debounce(getOrdersData, 500), []);


  const updateOrdersData = () => {
    const filterDateParam = {...filterDateRange}
    if(!!filterDateRange.startDate && !!filterDateRange.endDate){
      filterDateParam.startDate = new Date(filterDateRange.startDate)
      filterDateParam.endDate = new Date(filterDateRange.endDate)
    }
    getOrdersDataFn(
      filterDateParam?.startDate?.toISOString()?.substring(0,10), 
      filterDateParam?.endDate?.toISOString()?.substring(0,10), 
      openTab, 
      search, 
      (data) => {
        setOrders(data)
      }
    );
  }
  

  

  const openTrackingModal = async (order) => {
    const cookies = parseCookies()
    setIsLoading(true)
    setTrackingModalIsOpen(true)
    setSelectedOrder(order)
    
    var formData = new FormData();
    formData.append("order_id", order.id);
    formData.append("partner_id", order?.order_partners?.[0]?.partner_id);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders/tracking`, {
      method: 'POST',
      body: formData,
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
      // const resJson = res.json()
      // console.log(res.data)
      setDataRajaOngkir(res.data.rajaongkir)
      return res
    })
    .finally(() => setIsLoading(false))
  }
  
  const handleSubmitConfirmByAdmin = async (e, orderId)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("order_id", orderId);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders/confirm`,{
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
  
  const handleSubmitConfirmByPartner = async (e, orderId, confirmation)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("order_id", orderId);
    formData.append("status", confirmation);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/orders/confirm`,{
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


  const handleSubmitReceipt = async (e, orderId, receipt)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("order_id", orderId);
    formData.append("receipt", receipt);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/orders/ready_to_ship`,{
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

  const handleSubmitUpdateReceipt = async (e, orderId, partnerId, receipt)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("_method", 'PUT');
    formData.append("partner_id", partnerId);
    formData.append("order_id", orderId);
    formData.append("delivery_receipt", receipt);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders/${orderId}`,{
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
          setDataReceipt(prev => ([
            ...prev.filter(item => item.orderId != orderId), 
            {
              ...prev.find(item => item.orderId != orderId),
              isEdit: false
            }, 
            
          ]))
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

  const handleSubmitDelivered = async (e, orderId)  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("order", orderId);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders/delivered`,{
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
        }else{
          setError(res.msg)
          if(res.code === 401){
            router.push('/auth/login')
          }
        }
    })
    .finally(() => {
      setIsLoading(false)
      setTrackingModalIsOpen(false)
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
            }jaongkir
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
                    Order
                  </h3>
                  <div className="w-full inline-flex justify-between items-center">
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
                tabs={TABS.filter(item => (!!user?.partner_id ? item.status !== OrderStatus.New : true))}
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
                {isLoading && (
                  <p className="w-full text-center">Loading ..</p>
                )}
                {orders.map(order => (
                  <div className="w-full rounded-lg shadow-lg border">
                    <div className="px-4 py-2 w-full inline-flex justify-between ">
                      <div>
                        <Link href={`/order/${order.id}`}>
                          <a href={`/order/${order.id}`} className="text-blue-500 font-semibold hover:underline">{order.code}</a> 
                        </Link>
                        {' '} / {' '}  
                        <span>{new Date(order.created_at).toLocaleString('en', {dateStyle:'long', timeStyle: 'short'})} WIB</span>
                      </div>
                      <div>
                        <strong 
                          className={`font-semibold ${getColorClass(order.order_status?.status)}`} 
                        >
                        {/* {order.order_status?.title} */}
                        {(!user?.partner_id) ? GetLabelForAdmin(order.order_status.status)  : GetLabelForPartner(order.order_status.status)}
                        </strong>
                      </div>
                    </div>
                    <div className="py-4 w-full justify-between border-t border-b">
                      <div className="w-full grid grid-cols-3 justify-center">
                        <div id="product" className="px-4 w-full flex flex-col border-r">
                          <div className="p-4 border rounded inline-flex justify-between">
                          {/* {JSON.stringify(order.order_partners?.[0]?.order_partner_products?.[0])} */}
                            <img  className="object-contain  object-top" width="60px" height="60px" src={order.order_partners?.[0]?.order_partner_products?.[0]?.product?.product_gallery?.image_url} alt="" />
                            <div className="px-2 w-full flex flex-col whitespace-pre-wrap">
                              <span>{order.order_partners?.[0]?.order_partner_products?.[0]?.title}</span>
                              <span className="text-gray-500">SKU : {order.order_partners?.[0]?.order_partner_products?.[0]?.sku}</span>
                              <span>
                                {FormatToRp(order.order_partners?.[0]?.order_partner_products?.[0]?.price_original)} 
                                {' '} x {' '} 
                                {order.order_partners?.[0]?.order_partner_products?.[0]?.quantity}
                                {' '}product 
                              </span>
                            </div>
                          </div>
                          {order.order_partners?.[0]?.order_partner_products.length > 1 && (
                            <div className="text-right font-semibold">
                              {order.order_partners?.[0]?.order_partner_products.length - 1} more products
                            </div>
                          )}
                        </div>
                        <div id="customer" className="px-4 flex flex-col">
                          <strong>Address</strong>
                          <span className="text-gray-500">{order.order_customer_address?.name}</span>
                          <span className="text-gray-500">{order.order_customer_address?.full_address}</span>
                        </div>
                        <div id="partner" className="px-4 flex flex-col  space-y-4">
                          <div className="flex flex-col">
                            <strong>Shipment</strong>
                            <span className="text-gray-500">{order.order_partners?.[0]?.delivery_ekspedisi_code}</span>
                            <span className="text-gray-500">{order.order_partners?.[0]?.delivery_ekspedisi_service}</span>
                          </div>
                          <div className="flex flex-col">
                            <strong>Resi No.</strong>
                            {!!order.order_partners?.[0]?.delivery_receipt && (
                              !dataReceipt.find(item => item.orderId === order.id)?.isEdit ? (
                                <span className="text-gray-500 inline-flex items-center gap-4">
                                  {order.order_partners?.[0]?.delivery_receipt} 
                                  {!!user.partner_id && order.order_status.status === OrderStatus.Shipping && (
                                    <i 
                                      onClick={() => setDataReceipt(prev => ([
                                        prev.filter(item => item.orderId != order.id),
                                        {orderId: order.id, receipt:order.order_partners?.[0]?.delivery_receipt, isEdit:true}
                                      ]))} 
                                      className="fa fa-edit"
                                    ></i>
                                  )}
                                </span>
                              ):(
                                <div className="w-full inline-flex items-center gap-4">
                                  <div className="w-full flex items-center my-auto space-y-0">
                                    <InputGroups
                                      label=""
                                      name={`delivery_receipt[${order.order_partners?.[0]?.id}]`}
                                      id={`delivery_receipt[${order.order_partners?.[0]?.id}]`}
                                      defaultValue={order.order_partners?.[0]?.delivery_receipt}
                                      // onChange={(e) => setDataReceipt(prev => [
                                      //   ...prev,
                                      //   {orderId: order.id, receipt: e.taget.value}
                                      // ])}
                                      onChange={e => {
                                        setDataReceipt(prev => ([
                                          ...prev.filter(item => item.orderId != order.id), 
                                          {orderId: order.id, receipt: e.target.value, isEdit: true}
                                        ]))
                                      }}
                                    />
                                  </div>
                                  <div className="w-fit flex items-center my-auto">
                                    <Button 
                                      className="w-fit px-4"
                                      onClick={(e) => handleSubmitUpdateReceipt(e, order.id, order?.order_partners?.[0]?.partner_id, dataReceipt?.find(item => item.orderId === order.id)?.receipt)} 
                                      disabled={isLoading}
                                    >Update</Button>
                                  </div>

                                </div>

                              )
                            )}
                            {order.order_status.status === OrderStatus.AcceptedByPartner && !!user?.partner_id && (
                              <InputGroups
                                label=""
                                name={`delivery_receipt[${order.order_partners?.[0]?.id}]`}
                                id={`delivery_receipt[${order.order_partners?.[0]?.id}]`}
                                // onChange={(e) => setDataReceipt(prev => [
                                //   ...prev,
                                //   {orderId: order.id, receipt: e.taget.value}
                                // ])}
                                onChange={e => {
                                  setDataReceipt(prev => ([
                                    ...prev.filter(item => item.orderId != order.id), 
                                    {orderId: order.id, receipt: e.target.value}
                                  ]))
                                }}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-2 w-full inline-flex justify-between border-t border-b">
                      <span>Total Payment</span>
                      <strong>{FormatToRp(order.price_total + ~~order?.order_payment?.unique_code)}</strong>
                    </div>
                    <div className="px-4 py-2 w-full inline-flex justify-between space-x-4">
                    <div>
                    {order.order_status.status === OrderStatus.New && (
                      <p className="text-gray-600">Last Time <strong className="text-black">{new Date(new Date(order.order_status.created_at).setHours(new Date(order.order_status.created_at).getHours() + 8)).toLocaleString('en', {dateStyle: 'long', timeStyle: 'short'})} WIB</strong></p>
                    )}
                    {order.order_status.status === OrderStatus.ConfirmedByOperator && (
                      <p className="text-gray-600">Last Time <strong className="text-black">{new Date(new Date(order.order_status.created_at).setHours(new Date(order.order_status.created_at).getHours() + 24)).toLocaleString('en', {dateStyle: 'long', timeStyle: 'short'})} WIB</strong></p>
                    )}
                    {order.order_status.status === OrderStatus.AcceptedByPartner && (
                      <p className="text-gray-600">Last Time <strong className="text-black">{new Date(new Date(order.order_status.created_at).setHours(new Date(order.order_status.created_at).getHours() + 48)).toLocaleString('en', {dateStyle: 'long', timeStyle: 'short'})} WIB</strong></p>
                    )}
                    {order.order_status.status === OrderStatus.Shipping && !!order?.order_partners?.[0]?.delivery_ekspedisi_etd && (
                      <p className="text-gray-600">Esimated Arrived <strong className="text-black">{
                        (() => {
                          {/* let minDay, maxDay; */}
                          const estimationString = order?.order_partners?.[0]?.delivery_ekspedisi_etd
                          {/* return new Date(order.order_status.created_at).toString() */}
                          if(!estimationString) return
                          const [minDay, maxDay] = estimationString.split('-')
                          if(!minDay || !maxDay) return estimationString
                          const minDate = AddDays(new Date(order.order_status.created_at), minDay)
                          const maxDate = AddDays(new Date(order.order_status.created_at), maxDay)
                          return minDate.toLocaleDateString('id', {dateStyle: 'medium'}) + ' - ' + maxDate.toLocaleDateString('id', {dateStyle: 'medium'})
                        })()
                      }</strong>
                      </p>
                        
                    )}
                    {order.order_status.status === OrderStatus.Delivered && (
                      <p className="text-gray-600">Complete Automatically <strong className="text-black">{new Date(new Date(order.order_status.created_at).setHours(new Date(order.order_status.created_at).getHours() + 72)).toLocaleString('en', {dateStyle: 'long', timeStyle: 'short'})} WIB</strong></p>
                    )}
                    </div>
                    <div className="inline-flex justify-end gap-4">
                      {order.order_status.status === OrderStatus.New && !user?.partner_id && (
                        <>
                          <div className="w-52">
                            <Button 
                              onClick={(e) => handleSubmitConfirmByAdmin(e, order.id)} 
                              disabled={isLoading}
                            >Confirm Payment</Button>
                          </div>
                          {/* <div className="w-32">
                            <Button 
                              outlined
                              disabled={isLoading}
                            >Reject</Button>
                          </div> */}
                        </>
                      )}
                      {order.order_status.status === OrderStatus.ConfirmedByOperator  && !!user?.partner_id && (
                        <>
                          <div className="w-32">
                            <Button 
                              onClick={(e) => handleSubmitConfirmByPartner(e, order.id, 1)} 
                              disabled={isLoading}
                            >Confirm</Button>
                          </div>
                          <div className="w-32">
                            <Button 
                              outlined
                              onClick={(e) => handleSubmitConfirmByPartner(e, order.id, 0)}
                              disabled={isLoading}
                            >Reject</Button>
                          </div>
                        </>
                      )}
                      {order.order_status.status === OrderStatus.AcceptedByPartner && !!user?.partner_id && (
                        <div className="w-32">
                          <Button  className="w-32" onClick={(e) => handleSubmitReceipt(e, order.id, dataReceipt.find(item => item.orderId === order.id).receipt)}>Confirm</Button>
                        </div>
                      )}
                      {[
                        OrderStatus.Shipping,
                        OrderStatus.Delivered,
                        OrderStatus.Completed,
                      ].includes(order.order_status.status) && !!order.order_partners?.[0]?.delivery_receipt && (
                        <div className="w-fit">
                          <Button  className="w-fit px-4 inline-flex justify-between items-center gap-2" onClick={() => openTrackingModal(order)}>
                            <i className="mt-1 fa fa-location-dot"></i>
                            Tracking
                          </Button>
                        </div>
                      )}
                      {[
                        OrderStatus.Failed,
                        OrderStatus.CancelledByCustomer,
                        OrderStatus.RejectedByPartner,
                      ].includes(order.order_status.status) && (
                        <div className="text-gray-400 inline-flex justify-between items-center gap-4">
                          <i className="fas fa-circle-info"></i>
                          {/* {(!user?.partner_id) ? GetLabelForAdmin(order.order_status.status)  : GetLabelForPartner(order.order_status.title)} */}
                          {order.order_status.description}
                        </div>
                      )}
                    </div>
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
        {isLoading && dataRajaOngkir ? (
          <p className="w-full text-center">Loading ..</p>
        ): (
        <div className="w-full flex flex-col space-y-4">
          <div className="w-full grid grid-cols-2 gap-4">
            <div className="px-12 flex flex-col space-y-2">
              <strong>Expedition</strong>
              <p>{selectedOrder?.order_partners?.[0]?.delivery_ekspedisi_code}</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Estimation Arrival</strong>
              {/* {JSON.stringify(new Date(dataRajaOngkir?.result?.summary?.waybill_date))} */}
              {/* {JSON.stringify(dataRajaOngkir)} */}
              <p>{
                (() => {
                  {/* let minDay, maxDay; */}
                  const estimationString = selectedOrder?.order_partners?.[0]?.delivery_ekspedisi_etd
                  if(!estimationString) return
                  const [minDay, maxDay] = estimationString.split('-')
                  if(!minDay || !maxDay) return estimationString
                  {/* const minDate = AddDays(new Date(dataRajaOngkir?.result?.summary?.waybill_date), minDay)
                  const maxDate = AddDays(new Date(dataRajaOngkir?.result?.summary?.waybill_date), maxDay) */}
                  const minDate = AddDays(new Date(selectedOrder.order_status.created_at), minDay)
                  const maxDate = AddDays(new Date(selectedOrder.order_status.created_at), maxDay)
                  return minDate.toLocaleDateString('id', {dateStyle: 'medium'}) + ' - ' + maxDate.toLocaleDateString('id', {dateStyle: 'medium'})
                })()
              }</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Service</strong>
              <p>{selectedOrder?.order_partners?.[0]?.delivery_ekspedisi_service}</p>
            </div>
            <div className="px-12 flex flex-col space-y-2">
              <strong>Status</strong>
              <p>{(!user?.partner_id) ? GetLabelForAdmin(selectedOrder?.order_status?.status)  : GetLabelForPartner(selectedOrder?.order_status?.status)}</p>
            </div>
          </div>
          <div className="px-12 w-full inline-flex justify-between items-center border-t-2 border-b-2 py-4">
            <strong>No. Resi</strong>
            <p>{selectedOrder?.order_partners?.[0]?.delivery_receipt}</p>
          </div>
          <div className="p-6 flex flex-col">
            {dataRajaOngkir?.result?.manifest?.map((item, index) => (
              <div className="relative w-full flex flex-col space-y-4 pb-6 pl-6 " style={{ borderLeft:'3px solid', borderStyle: 'dashed' }}>
                <div className="w-4 h-4 rounded-full  absolute" style={{ background: 'green', left: '-9px' }}></div>
                <strong className="mt-0" style={{ margin:'0px' }}>{item.manifest_description} [{item.city_name}]</strong>
                <p>{item.manifest_time} WIB | {new Date(item.manifest_date).toLocaleDateString('id', {dateStyle: 'medium'})}</p>
              </div>
            ))}

            {dataRajaOngkir?.status?.code !== 200 && (
              <div className="w-full flex flex-col space-y-4">
                {/* <p className="w-full text-center">{dataRajaOngkir?.status?.description}</p> */}
                <p className="w-full text-center">System cannot read this delivery progress, please find it manually on Official Ekspedition Website</p>
                {selectedOrder?.order_status?.status === OrderStatus.Shipping && (
                  <div className="w-52 mx-auto">
                    <Button 
                      className="w-fit px-4"
                      onClick={(e) => handleSubmitDelivered(e, selectedOrder.id)} 
                      disabled={isLoading}
                    >Set Delivered</Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </RegularModal>
    </>
  );
}

Order.layout = Admin;



function OrderTab ({
  tabs = [{text:'',status:0}],
  openTab = 0,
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
                {tabs.map((tab, index) => (
                  <li key={index} className="whitespace-nowrap -mb-px mr-2 last:mr-0 flex-auto text-center">
                      <a
                          className={
                              "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                              (openTab === tab.status
                                  ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                  : "text-blueGray-400 bg-white")
                          }
                          onClick={e => {
                              e.preventDefault();
                              setOpenTab(tab.status);
                          }}
                          data-toggle="tab"
                          href="#link1"
                          role="tablist"
                      >
                          {tab.text}
                      </a>
                  </li>
                ))}
              </ul>
          </div>
      </div>
      {/*End Tabs*/}
    </>
  )
}