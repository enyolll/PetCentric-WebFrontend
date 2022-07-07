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
import FormatDateYMD from "utils/date/formatYMD";


export async function getServerSideProps(ctx) {
    const { transaction_id } = ctx.query 
    const cookies = nookies.get(ctx)
  
    return {
      props: {
        transactionId: transaction_id
      },
    }
  
  
  }

const getTransactionsData = async (transactionId, callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction_detail/${transactionId}`, {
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
    console.log(res)
    const addedIndex = res.data;
    addedIndex.transaction_details = res.data.transaction_details.map((item, index) => ({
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
  {
    name: 'transaction_detail_products?.product?.product_category?.category', 
    text: 'Category Product', 
    render: item => item?.transaction_detail_products?.map(item2 => (
      <li>
        {item2?.product?.product_category?.category}
      </li>
      ))
  },
  {
    name: 'transaction_detail_products?.product?.product_name', 
    text: 'Product', 
    render: item => item?.transaction_detail_products?.map(item2 => (
      <li>
        {item2?.product?.product_name}
      </li>
      ))
  },
  {
    name: 'transaction_detail_products?.product?.price', 
    text: 'Product Price', 
    render: item => 
      item?.transaction_detail_products?.map(item2 => (
        <li>
          {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item2?.product?.price)}
        </li>
      ))
  },
  {name: 'address', text: 'Address'},
  {
    name: 'pet?.pet_name', 
    text: 'Pet Name', 
    render: item => item?.pet?.pet_name
  },
  {
    name: 'pet?.breed?.pet_category?.type', 
    text: 'Pet Type', 
    render: item => item?.pet?.breed?.pet_category?.type
  },
  {
    name: 'pet?.breed?.breed_name', 
    text: 'Breed', 
    render: item => item?.pet?.breed?.breed_name
  },
  {
    name: 'pet?.weight', 
    text: 'Weight', 
    render: item => item?.pet?.weight
  },
  {
    name: 'pet?.age', 
    text: 'Age', 
    render: item => item?.pet?.age
  },
  {
    name: 'pet?.gender', 
    text: 'Gender', 
    render: item => item?.pet?.gender
  },
  {
    name: 'pet?.healths?.health_status', 
    text: 'Health Status', 
    render: item => item?.pet?.healths?.map(item => (
      <li>{item?.health_status}</li>
    ))},
  
  {name: 'pet_condition', text: 'Pet Condition'},

  // {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function BookingDetail({
    transactionId,
    ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [transactionDetails, setTransactionDetails] = useState([])
  const [transactionType, setTransactionType] = useState('');

  const [dataState, setDataState] = useState({
      transaction_name: '',
      pet_category_id: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateTransactionsData()
  }, []);

  const updateTransactionsData = () => {
    getTransactionsData(transactionId, (data) => {
      setTransactionDetails(data.transaction_details)
      setTransactionType(data.type)
    });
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
                    Booking Details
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

              <hr />
              <div className="w-full flex flex-wrap">
                <strong></strong>
              </div>
              <Table
                columns={columnsTable.filter(item => (transactionType === 'booking_clinic')
                  ? item.name !== 'address'
                  : item.name !== 'pet_condition'
                )}
                rows={transactionDetails}
                setRows={setTransactionDetails}
              />
            </div>
          </div>
        </div>
      </div>

    </>
  );
}

BookingDetail.layout = Admin;
