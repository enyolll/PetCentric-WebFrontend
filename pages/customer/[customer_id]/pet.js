import {useState, useEffect} from "react";
import Admin from "layouts/Admin.js";
import { parseCookies } from "nookies";
import router, { useRouter } from "next/router";
import Table from "components/Table/Table";
import FormatDateYMD from "Utils/Date/FormatDateYMD";


const getPetsData = async (customerId, callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/my_pet/${customerId}`, {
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
  {name: 'pet_name', text: 'Name'},
  {name: 'gender', text: 'Gender'},
  {name: 'weight', text: 'Weight'},
  {name: 'long', text: 'Long'},
  {name: 'image', text: 'Photo', render: item => (
    <a target="_blank" rel="noreferrer" href={item.image}>
      <img src={item.image} alt={item.pet_name} className="w-full"/>
    </a>
  )},
  {name: 'pet_health?.health_status', text: 'Health Status', render: item => item.pet_health?.health_status},
  {name: 'breed?.breed_name', text: 'Breed', render: item => item.breed?.breed_name},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Pet({
  ...props
}) {
  const color = "light"
  const router = useRouter()
  const { customer_id } = router.query 

  const [pets, setPets] = useState([])
  // const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updatePetsData()
  }, []);

  const updatePetsData = () => {
    getPetsData(customer_id, (data) => {
      setPets(data)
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
                    Customer Pet Data
                  </h3>
                  <div className="">
                    {/* <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button> */}
                    {/* <Link href="/pet/create">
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
                rows={pets}
                setRows={setPets}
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

Pet.layout = Admin;
