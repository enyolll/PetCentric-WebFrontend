import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import { Switch } from "@headlessui/react";
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import nookies, { parseCookies } from "nookies";
import ButtonDropdown from "components/Dropdowns/ButtonDropdown";
import FormatToRp from "Utils/Currency/FormatToRp";
import Datepicker from "react-tailwindcss-datepicker"; 
import { OrderStatus } from "Utils/Order/Status";

export async function getServerSideProps(ctx) {
  const { order_id } = ctx.query 
  const cookies = nookies.get(ctx)

  return {
    props: {
      orderId: order_id
    },
  }
}


const getOrderData = async (
  orderId,
  callback
) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/admin/orders/${orderId}`, {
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
    console.log(res.data)
    callback(res.data)
  })
}

const checkPermission = (userContext, permissionName) => {
  return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions?.map(item => item.name).includes(permissionName))
}


export default function OrderDetail({
  orderId,
  ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [order, setOrder] = useState([])
  const [isLoading, setIsLoading] = useState(false);

  const products = order?.order_partners?.flatMap(item => item?.order_partner_products);

  useEffect(() => {
    updateOrderData()
  }, []);

  useEffect(() => {
    updateOrderData()
  }, []);


  const updateOrderData = () => {
    getOrderData(
      orderId,
      (data) => {
        setOrder(data)
      }
    );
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
                <div className="relative w-full px-4 max-w-full flex justify-end text-right">
                  {/* <h3
                    className={
                      "w-full font-semibold text-lg " +
                      (color === "light" ? "text-blueGray-700" : "text-white")
                    }
                  >
                    Order Detail
                  </h3> */}
                  <div className="w-full inline-flex justify-between items-center">
                      <div className="w-full text-right flex flex-col space-y-2">
                        <strong className="text-blue-500">{order?.code}</strong>
                        <p>{order?.order_partners?.map(item => item.partner_name).join(', ')}</p>
                      </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">
                <div className="w-full grid grid-cols-2 px-12 gap-4">
                  <div className="w-full flex flex-col space-y-2">
                    <strong>Seller</strong>
                    <p>{order?.order_partners?.map(item => item.partner_name).join(', ')}</p>
                  </div>
                  <div className="w-full flex flex-col space-y-2">
                    <strong>Account Name</strong>
                    <p>{order?.customer?.username}</p>
                  </div>
                  <div className="w-full flex flex-col space-y-2">
                    <strong>Purchase Date</strong>
                    <p>{new Date(order?.created_at)?.toDateString()}</p>
                  </div>
                  <div className="w-full flex flex-col space-y-2">
                    <strong>Shipping Address</strong>
                    <p>
                      {order?.order_customer_address?.name} - {order?.order_customer_address?.phone_number} 
                      <br /> 
                      {order?.order_customer_address?.full_address}  
                    </p>
                  </div>
                </div>  
                <div className="mt-4 w-full block overflow-x-scroll px-12">
                  <table className="table-auto w-full">
                    <thead className="border-t-2 border-b-2 py-2">
                      <tr className=" text-left">
                        <th>Product Info</th>
                        <th>Qty</th>
                        <th>Product Price</th>
                        <th>Sub Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products?.map(product => (
                        <tr>
                          <td>
                            <div className="w-full flex flex-col">
                              <strong className="text-blue-500">{product.title} {product.attribute1} {product.attribute2}</strong>
                              <p>SKU : {product.sku} | Weight : {Intl.NumberFormat('id-ID').format(product.weight)/1000} Kg</p>
                            </div>
                          </td>
                          <td>{Intl.NumberFormat('id-ID').format(product.quantity)}</td>
                          <td>{FormatToRp(!!product.price_discount ? (product.price_original - product.price_discount) :product.price_original)}</td>
                          <td>{FormatToRp(product.price_total)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}></td>
                        <td className="text-right">Total Price ({products?.length} products)</td>
                        <td className="text-right">{FormatToRp(products?.reduce((accumulator, product) =>  accumulator + product.price_original, 0))}</td>
                      </tr>
                      <tr>
                        <td colSpan={2}></td>
                        <td className="text-right">Discount</td>
                        <td className="text-right">-({FormatToRp(products?.reduce((accumulator, product) =>  accumulator + product.price_discount, 0))})</td>
                      </tr>
                      <tr>
                        <td colSpan={2}></td>
                        {/* <td className="text-right">Delivery Fee {products?.reduce((acc, item) =>  acc + item.weight, 0)/1000}</td> */}
                        <td className="text-right">Delivery Fee ({Intl.NumberFormat('id-ID').format(products?.reduce((acc, item) =>  acc + item.weight, 0)/1000)}Kg)</td>
                        <td className="text-right">{FormatToRp(order?.order_partners?.reduce((accumulator, orderPartner) =>  accumulator + orderPartner.delivery_ekspedisi_price, 0))}</td>
                      </tr>
                      <tr className="font-semibold">
                        <td colSpan={2}></td>
                        <td className="text-right border-t-2 border-dashed">Total Payment</td>
                        <td className="text-right border-t-2 border-dashed">{FormatToRp(order?.price_total)}</td>
                      </tr>
                      <tr className="border-t-2">
                        <td colSpan={4}>
                          <div className="w-full flex flex-col space-y-2">
                            <strong>Expedition</strong>
                            <p>JNE - JNE Trucking</p>
                          </div>
                        </td>
                      </tr>
                    </tfoot>

                  </table>
                </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

OrderDetail.layout = Admin;

