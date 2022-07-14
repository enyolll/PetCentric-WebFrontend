import {useState, useEffect} from "react";
import Admin from "layouts/Admin.js";
import { parseCookies } from "nookies";
import router, { useRouter } from "next/router";
import Table from "components/Table/Table";
import FormatDateYMD from "Utils/Date/FormatDateYMD";


const getMembershipsData = async (customerId, callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/my_memberships/${customerId}`, {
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
      status_text : item.status ? 'active' : 'expired',
      no: index + 1,
    }))
    callback(addedIndex)
  })
}


const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'membership_number', text: 'Membership Number'},
  {name: 'membership?.title', text: 'Membership'},
  {name: 'pet?.pet_name', text: 'Pet'},
  {name: 'expired_at', text: 'Expired At'},
  {name: 'status_text', text: 'status'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Membership({
  ...props
}) {
  const color = "light"
  const router = useRouter()
  const { customer_id } = router.query 

  const [memberships, setMemberships] = useState([])
  // const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateMembershipsData()
  }, []);

  const updateMembershipsData = () => {
    getMembershipsData(customer_id, (data) => {
      setMemberships(data)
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
                    Customer Membership Data
                  </h3>
                  <div className="">
                    {/* <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button> */}
                    {/* <Link href="/membership/create">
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
                rows={memberships}
                setRows={setMemberships}
                // onShowCallback={(item) => console.log(item)}
                // onEditCallback={(item) => openEditModal(item)}
                // onDeleteCallback={(itemId) => handleDeleteConfirmation(itemId)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Membership.layout = Admin;
