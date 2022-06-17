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





const getTransactionsData = async (start = '', end = '', callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/transaction?start=${start}&end=${end}`, {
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
  {name: 'customer.fullname', text: 'Customer', render: item => item?.customer?.fullname},
  {name: 'membership.title', text: 'Membership'},
  {name: 'trx_no', text: 'Transaction Number'},
  {name: 'type', text: 'Type'},
  {name: 'amount', text: 'Amount'},
  {name: 'transfer_at', text: 'Transafer At'},
  {name: 'status_transaction', text: 'Status Transaction'},
  {name: 'partner.partner_name', text: 'Partner', render: item => item?.partner?.partner_name},
  // {name: 'pet_category.type', text: 'Category'},
  {name: 'created_at', text: 'Created At', render: item => (new Date(item.created_at)).toLocaleDateString()},
]
export default function Transaction({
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
    getTransactionsData(dataState.start, dataState.end, (data) => {
      setTransactions(data)
    });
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
            <div className="block w-full overflow-x-auto">

              <hr />
              <div className="inline-flex w-full  ">
                <div className="w-full px-4">
                  <InputGroups
                      name="start"
                      type="date"
                      label="Start"
                      onChange={handleChangeField}
                      value={dataState.start}
                  />
                </div>
                <div className="w-full px-4">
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
        <form onSubmit={handleSubmitEdit} className="">
            <SelectGroup
              label="Status Transaction"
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
