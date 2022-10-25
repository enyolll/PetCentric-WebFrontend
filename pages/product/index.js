import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import { textSpanIsEmpty } from "typescript";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import InputNumberFormatGroups from "components/Input/InputNumberFormatGroup";


export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx)
  
  const resCategory = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    // console.log(res)
    if(res.status != 200){  
      
    }else if(res.status == 401){
      // console.log('unnauthennnn')
      router.push('/auth/login')
    }
    return res.json()
  })
  .catch(err => console.error(err))

  const productCategoryOptions = resCategory.data.map(productCategory => ({
    label: productCategory.category,
    value: productCategory.id
  }))


  const resPartner = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_list`, {
    method: 'GET',
    headers: {
      accept: 'application/json',
      authorization: 'Bearer ' + cookies.token,
    }
    
  })
  .then(res => {
    console.log(res.status)
    // if(res.status != 200){  
    //   console.log('not 200')
    //   if(res.status === 401){
    //     // console.log('unnauthennnn')
    //     router.push('/auth/login')
    //     // return 1
    //   }else{
    //     throw Error
    //   }
    // }
    return res.json()
  })
  .catch(err => console.error(err))

  const partnerOptions = resPartner.data.map(partner => ({
    label: partner.partner_name,
    value: partner.id
  }))

  return {
    props: {
      productCategoryOptions: productCategoryOptions,
      partnerOptions: partnerOptions,
    },
  }
}



const getProductsData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_list`, {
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
  {name: 'product_name', text: 'Name'},
  {name: 'description', text: 'Description'},
  {name: 'quantity', text: 'Quantity'},
  {name: 'price', text: 'Price', render: item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.price))},
  {name: 'product_category?.category', text: 'Category', render: item => item.product_category?.category},
  {name: 'partner?.partner_name', text: 'Partner', render: item => item.partner?.partner_name},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Product({ 
  productCategoryOptions,
  partnerOptions,
}) {
  const color = "light"

  const user = useContext(UserContext);

  const [products, setProducts] = useState([])
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [dataState, setDataState] = useState({
    product_name: '',
    description: '',
    quantity: 0,
    price: 0,
    product_category_id: '',
    partner_id: user?.partner_id || '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateProductData()
  }, []);

  
  useEffect(() => {
    if(modalCreateIsOpen || modalEditIsOpen)
      setError('')
  }, [modalCreateIsOpen, modalEditIsOpen])


  const updateProductData = () => {
    getProductsData((data) => {
      setProducts(data)
    });
  }

  const openEditModal = (product) => {
    setDataState({
      id: product.id,
      product_name: product.product_name,
      description: product.description,
      quantity: product.quantity,
      price: product.price,
      product_category_id: product.product_category?.id,
      partner_id: user?.partner_id || product.partner_id,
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
      formData.append("product_name", dataState.product_name);
      formData.append("description", dataState.description);
      formData.append("quantity", dataState.quantity);
      formData.append("price", dataState.price);
      formData.append("product_category_id", dataState.product_category_id);
      formData.append("partner_id", dataState.partner_id);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`,{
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
            updateProductData()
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
    formData.append("product_name", dataState.product_name);
    formData.append("description", dataState.description);
    formData.append("quantity", dataState.quantity);
    formData.append("price", dataState.price);
    formData.append("product_category_id", dataState.product_category_id);
    formData.append("partner_id", dataState.partner_id);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${dataState.id}`,{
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
          updateProductData()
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
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => {
      console.log(res.status)
      if(res.status !== 200)
        throw Error
      return res.json()
    })
    .then(res => {
        if(res.code === 200){
          updateProductData()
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
                    Product Data
                  </h3>
                  <div className="">
                    {checkPermission(user, 'create product') && 
                      <Button
                        onClick={() => setModalCreateIsOpen(true)}
                        >
                        Create
                      </Button>
                    }
                    {/* <Link href="/product/create">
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
                rows={products}
                setRows={setProducts}
                onEditCallback={checkPermission(user, 'edit product') 
                    ? (item) =>  openEditModal(item) 
                    : undefined
                  }
                onDeleteCallback={checkPermission(user, 'delete product')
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
        title="Create Product"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
          <InputGroups
              name="product_name"
              label="Name *"
              placeholder="Product Name"
              onChange={handleChangeField}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description *"
              placeholder="Product Description"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="quantity"
              type="number"
              label="Quantity *"
              placeholder="Product Quantity"
              onChange={handleChangeField}
              required
          />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            placeholder="Product Price"
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={value => {
              setDataState({
                ...dataState,
                price: value.floatValue
              })
            }}
            required
          />
          <SelectGroup
            label="Category *"
            name="product_category_id"
            options={productCategoryOptions}
            onChange={option => {
              setDataState({
                ...dataState,
                product_category_id: option.value
              })
            }} 
          />
          {!(user?.partner?.id)  && 
            <SelectGroup
              label="Partner"
              name="partner_id"
              options={partnerOptions}
              onChange={option => {
                setDataState({
                  ...dataState,
                  partner_id: option.value
                })
              }} 
            />
          
          }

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
        title="Edit Product"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && (<span>{error}</span>)}
          </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
          <InputGroups
              name="product_name"
              label="Name *"
              placeholder="Product Name"
              onChange={handleChangeField}
              defaultValue={dataState.product_name}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description *"
              placeholder="Product Description"
              onChange={handleChangeField}
              defaultValue={dataState.description}
              required
          />
          <InputGroups
              name="quantity"
              type="number"
              label="Quantity *"
              placeholder="Product Quantity"
              defaultValue={dataState.quantity}
              onChange={handleChangeField}
              required
            />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            defaultValue={dataState.price}
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={value => {
              setDataState({
                ...dataState,
                price: value.floatValue
              })
            }}
            required
          />
          <SelectGroup
            label="Category *"
            name="product_category_id"
            options={productCategoryOptions}
            defaultValue={productCategoryOptions.find(petCategory => petCategory.value === dataState.product_category_id)}
            onChange={option => {
              setDataState({
                ...dataState,
                product_category_id: option.value
              })
            }} 
          />
          {!(user?.partner?.id)  &&
            <SelectGroup
              label="Partner"
              name="partner_id"
              options={partnerOptions}
              defaultValue={partnerOptions.find(partner => partner.value === dataState.partner_id)}
              onChange={option => {
                setDataState({
                  ...dataState,
                  partner_id: option.value
                })
              }} 
            />
          }

            <Button 
              type="submit"
              disabled={isLoading}  
            >Submit</Button>

        </form>
      </RegularModal>
    </>
  );
}

Product.layout = Admin;
