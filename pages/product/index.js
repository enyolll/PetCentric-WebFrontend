import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";


const HEADER = {
  accept: 'application/json',
  authorization: 'Bearer ' + parseCookies().token,
}

const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'title', text: 'Name'},
  {name: 'product_category.name', text: 'Category'},
  {name: 'partner.partner_name', text: 'Partner'},
  {name: 'description', text: 'Description'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function Product() {
  const color = "light"

  const user = useContext(UserContext)

  const [dataState, setDataState] = useState([]);
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState([])

  const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
  }

  useEffect(() => {
    fetchProducts()
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true)
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`, {
      method: 'GET',
      headers: HEADER
    })
        .then(res => {
          if(res.status === 200){
            setIsLoading(false)
            return res.json()
          }else{
            console.log('not 200')
          }
        })
        .then(res => {
          const addedIndex = res.data.map((item, index) => ({
            ...item,
            no: index + 1,
          }))
          setProducts(addedIndex)
        })
        .catch(err => console.error(err))
  }

  const handleDeleteConfirmation = (id) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this data!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    })
        .then(async (willDelete) => {
          if (willDelete) {
            try {
              const deletedUser = await handleDelete(id)
              // console.log(await deletedUser)
              swal("Poof! Your data has been deleted!", {
                icon: "success",
              });
            } catch (error) {
              console.error(error)
              swal("Oops! Something wrong with our server!", {
                icon: "warning",
              });
            }
          } else {
            swal("Your data is safe!");
          }
        });

  }


  const handleDelete = async(id)  => {

    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${id}`,{
      method: 'DELETE',
      headers: HEADER
    })
        .then(res => {
          if(res.status !== 200)
            throw Error
          return res.json()
        })
        .then(res => {
          if(res.code === 200){
            fetchProducts()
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
                      List Product
                    </h3>
                    <div className="">
                      {checkPermission(user, 'create color') &&
                          <Button
                              onClick={() =>  router.push('/product/create')}
                          >
                            Create Product
                          </Button>
                      }
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative w-full">

                <hr />
                <Table
                    columns={columnsTable}
                    rows={products}
                    setRows={setProducts}
                    onDeleteCallback={checkPermission(user, 'delete product')
                        ? (itemId) => handleDeleteConfirmation(itemId)
                        : undefined
                    }
                />
              </div>
            </div>
          </div>
        </div>
      </>
  );
}

Product.layout = Admin;
