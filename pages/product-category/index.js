import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";



const getProductCategoriesData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category`, {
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


const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'category', text: 'Category'},
  {name: 'created_at', text: 'Created At', render: item => (new Date(item.created_at)).toLocaleDateString()},
]

export default function ProductCategory() {
  const color = "light"

  const user = useContext(UserContext)

  const [productCategories, setProductCategories] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
      category: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateServiceData()
  }, []);

  const updateServiceData = () => {
    getProductCategoriesData((data) => {
      setProductCategories(data)
    });
  }

  const openEditModal = (city) => {
    setDataState({
      id: city.id,
      category: city.category,
    })
    // console.log(dataState);
    setModalEditIsOpen(true)
    // console.log(dataState)
  }
  
  const handleChangeField = e => {
      setDataState({
          ...dataState,
          [e.target.name]: e.target.value
      })
  }

  const handleSubmitCreate = async e  => {
      e.preventDefault()
      
      setIsLoading(true)
      setError('')

      const cookies = parseCookies()
      // console.log(cookies)

      var formData = new FormData();
      formData.append("category", dataState.category);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category`,{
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
            updateServiceData()
            console.log('success')
            setModalCreateIsOpen(false)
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


  const handleSubmitEdit = async e  => {
    e.preventDefault()
    
    setIsLoading(true)
    setError('')

    const cookies = parseCookies()
    // console.log(cookies)

    var formData = new FormData();
    formData.append("category", dataState.category);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category/${dataState.id}`,{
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
          updateServiceData()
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



  const handleDelete = async(id)  => {
    if(!window.confirm("Are you sure yo want to delete"))
      return 0

    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => res.json())
    .then(res => {
        if(res.code === 200){
          updateServiceData()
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
                    Product Category Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create product category') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/city/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">

              <hr />
              {/* Projects table */}
              <Table
                columns={columnsTable}
                rows={productCategories}
                setRows={setProductCategories}
                onEditCallback={checkPermission(user, 'edit product category') 
                    ? (item) =>  openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete product category')
                    ? (itemId) => handleDelete(itemId)
                    : undefined
                  }
              />
            </div>
          </div>
        </div>
      </div>

      {/* create modal */}
      <RegularModal
        isOpen={modalCreateIsOpen}
        setIsOpen={setModalCreateIsOpen}
        title="Create Product Category"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitCreate} className="">
            <InputGroups
                name="category"
                label="Name"
                placeholder="Product Category Name"
                onChange={handleChangeField}
                required
                autoFocus
            />

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>


      {/* edit modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Edit Product Category"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="category"
                label="Name"
                defaultValue={dataState.category}
                placeholder="Product Category Name"
                onChange={handleChangeField}
                required
                autoFocus
            />

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
    </>
  );
}

ProductCategory.layout = Admin;
