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
  {name: 'pet?.pet_name', text: 'Pet', render: item => item?.pet?.pet_name},
  {name: 'address', text: 'Address'},
  {name: 'pet_condition', text: 'Pet Condition'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function TransactionDetail({
    transactionId,
    ...props
}) {
  const color = "light"

  const user = useContext(UserContext)

  const [transactionDetails, setTransactionDetails] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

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
    });
  }

  // const openEditModal = (transaction) => {
  //   setDataState({
  //     id: transaction.id,
  //     transaction_name: transaction.transaction_name,
  //     pet_category_id: transaction.pet_category_id,
  //   })
  //   console.log(dataState);
  //   setModalEditIsOpen(true)
  //   console.log(dataState)
  // }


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
                    Transaction Details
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
              <Table
                columns={columnsTable}
                rows={transactionDetails}
                setRows={setTransactionDetails}
              />
            </div>
          </div>
        </div>
      </div>


      {/* Detail modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Edit Transaction"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
        </div>
        <p>Detail Transaction</p>
      </RegularModal>
    </>
  );
}

TransactionDetail.layout = Admin;
