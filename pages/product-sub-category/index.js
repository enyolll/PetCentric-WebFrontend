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
  const cookies = nookies.get(ctx)

  const resProductSubCategory = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category?type=category`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    // console.log(res.status)
    if(res.status != 200){  
      console.log('not 200')
      if(res.status === 401){
        // console.log('unnauthennnn')
        router.push('/auth/login')
        // return 1
      }else{
        throw Error
      }
    }
    return res.json()
  })
  .catch(err => console.error(err))

  const productCategoryOptions = resProductSubCategory.data.map(productCategory => ({
    label: productCategory.name,
    value: productCategory.id
  }))

  
  const resPetCategory = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/pet_category`, {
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

  const petCategoryOptions = resPetCategory.data.map(permission => ({
    label: permission.type,
    value: permission.id
  }))



  
  return {
    props: {
      productCategoryOptions: productCategoryOptions,
      petCategoryOptions: petCategoryOptions,
    },
  }
}


const getProductSubCategoriesData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category?type=sub-category`, {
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
  {name: 'name', text: 'Sub Category'},
  {name: 'parent?.name', text: 'Category'},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function ProductSubCategory({
  productCategoryOptions,
  petCategoryOptions,
}) {
  const color = "light"
  
  const user = useContext(UserContext)

  const [productCategories, setProductCategories] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

  const [dataState, setDataState] = useState({
      name: '',
      parent_id: '',
      pet_category: [],
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateServiceData()
  }, []);

  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])

  const updateServiceData = () => {
    getProductSubCategoriesData((data) => {
      setProductCategories(data)
    });
  }

  const openEditModal = (productCategory) => {
    setDataState({
      id: productCategory.id,
      name: productCategory.name,
      parent_id: productCategory.parent_id,
      pet_category: productCategory?.pet_categories?.map(item => item.id),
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
      formData.append("name", dataState.name);
      formData.append("parent_id", dataState.parent_id ?? '');
      dataState.pet_category.forEach((value, index) => {
          formData.append("pet_category[]", value);
      })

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
            document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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
    formData.append("name", dataState.name);
    formData.append("parent_id", dataState.parent_id ?? '');
    dataState.pet_category.forEach((value, index) => {
        formData.append("pet_category[]", value);
    })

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
          document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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



  const handleDeleteConfirmation = (id) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this data!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    })
    .then((willDelete) => {
      if (willDelete) {
        handleDelete(id)
      } else {
        swal("Your data is safe!");
      }
    });

  }



  const handleDelete = async(id)  => {
    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => {
      // console.log(res, 'res')
      // if(res.status !== 200)
      //   throw Error(res)
      return res.json()
    })
    .then(res => {
        if(res.code === 200){
          swal("Poof! Your data has been deleted!", {
            icon: "success",
          });
          updateServiceData()
          console.log('success')
        }else{
          setError(res.msg)
          if(res.code === 401){
            router.push('/auth/login')
          }else{
            swal(res.msg, {
              icon: "warning",
            });
          }
        }
    })
    .catch(err => {
      console.log(err, 'err')
        const msg = (typeof err === 'string') ? err : "Oops! Something wrong with our server!"  
        swal(msg, {
          icon: "warning",
        });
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
                    Product Sub Category Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create product category') &&
                     <Button onClick={() => setModalCreateIsOpen(true)}>
                        Create
                      </Button>
                    }
                    {/* <Link href="/product_category/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">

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
                    ? (itemId) => handleDeleteConfirmation(itemId)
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
        title="Create Product Sub Category"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
            <InputGroups
                name="name"
                label="Sub Category"
                placeholder="Product Sub Category Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <SelectGroup
                isClearable
                label="Product Category"
                name="parent_id"
                options={productCategoryOptions}
                onChange={option => {
                  setDataState({
                    ...dataState,
                    parent_id: option?.value ?? ''
                  })
                }} 
              />
            
            <SelectGroup
                isMulti={true}
                label="Pet Category"
                name="pet_category"
                options={petCategoryOptions}
                onChange={option => {
                    setDataState({
                        ...dataState,
                        pet_category: option.map(item => item.value)
                    })
                }}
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
        title="Edit Product Sub Category"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
            <InputGroups
                name="name"
                label="Sub Category"
                defaultValue={dataState.name}
                placeholder="Product Sub Category Name"
                onChange={handleChangeField}
                required
                autoFocus
            />
            <SelectGroup
              isClearable
              label="Product Category"
              name="parent_id"
              options={productCategoryOptions}
              defaultValue={productCategoryOptions.find(productCategory => productCategory.value === dataState?.parent_id)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  parent_id: option?.value ?? ''
                })
              }} 
            />
            <SelectGroup
                isMulti={true}
                label="Pet Category"
                name="pet_category"
                options={petCategoryOptions}
                defaultValue={petCategoryOptions.filter(option => dataState.pet_category?.includes(option.value))}
                onChange={option => {
                    setDataState({
                        ...dataState,
                        pet_category: option.map(item => item.value)
                    })
                }}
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

ProductSubCategory.layout = Admin;
