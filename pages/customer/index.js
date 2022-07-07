import {useState, useEffect} from "react";
import Admin from "layouts/Admin.js";
import { parseCookies } from "nookies";
import router from "next/router";
import Table from "components/Table/Table";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";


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


const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'username', text: 'Username'},
  {name: 'email', text: 'Email'},
  {name: 'phone', text: 'Phone'},
  {name: 'address', text: 'Address'},
  {name: 'fullname', text: 'Full Name'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Customer({
  ...props
}) {
  const color = "light"

  const [customers, setCustomers] = useState([])
  // const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateCustomersData()
  }, []);

  const updateCustomersData = () => {
    getCustomersData((data) => {
      setCustomers(data)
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
                    Customer Data
                  </h3>
                  <div className="">
                    {/* <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button> */}
                    {/* <Link href="/customer/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

              <hr />
              <Table
                columns={columnsTable}
                rows={customers}
                setRows={setCustomers}
                onShowCallback={(item) => router.push(`/customer/${item.id}/pet`)}
                otherRawAction={(item) => [
                  <a
                    href={`/customer/${item.id}/membership`}
                    className="bg-lightBlue-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-2 py-1 rounded shadow  mr-1 my-auto  ease-linear transition-all duration-150" 
                  ><i className="fas fa-star"></i></a>
                ]}
                // onEditCallback={(item) => openEsditModal(item)}
                // onDeleteCallback={(itemId) => handleDeleteConfirmation(itemId)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Customer.layout = Admin;
