import {useState, useEffect} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";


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


  const resPartner = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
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
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`, {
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
    callback(res.data)
  })
}
export default function Product({ 
  productCategoryOptions,
  partnerOptions,
}) {
  const color = "light"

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
    partner_id: '',
  });
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateProductData()
  }, []);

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
      partner_id: product.partner?.id,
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
    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => res.json())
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
                    <Button
                      onClick={() => setModalCreateIsOpen(true)}
                      >
                      Create
                    </Button>
                    {/* <Link href="/product/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">

              <hr />
              {/* Projects table */}
              <div className="flex justify-end m-3">
                <input 
                  type="text" 
                  name="search" 
                  id="search" 
                  placeholder="search"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-3/12 sm:text-sm border-gray-300 rounded-md"
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <table className="items-center w-full bg-transparent border-collapse">
                <thead>
                  <tr>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left bg-blueGray-50 text-blueGray-500 border-blueGray-100 " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      No.
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Name
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Description
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Quantity
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Price
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Category
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Partner
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    >
                      Created At
                    </th>
                    <th
                      className={
                        "px-6 align-middle border border-solid py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left " +
                        (color === "light"
                          ? "bg-blueGray-50 text-blueGray-500 border-blueGray-100"
                          : "bg-blueGray-600 text-blueGray-200 border-blueGray-500")
                      }
                    ></th>
                  </tr>
                </thead>
                <tbody>
                  { products.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center text-gray-500 py-5 italic">No Data</td>
                    </tr>
                  ) : ( 
                    products.filter(item => (
                        item.product_name.toLowerCase().includes(search.toLowerCase()) ||
                        item.description.toLowerCase().includes(search.toLowerCase()) ||
                        item.quantity.toString().toLowerCase().includes(search.toLowerCase()) ||
                        item.price.toString().toLowerCase().includes(search.toLowerCase()) ||
                        item.product_category?.category.toLowerCase().includes(search.toLowerCase()) || 
                        item.partner?.partner_name.toLowerCase().includes(search.toLowerCase()) 
                      ))
                      .map((item, index) => (
                      <tr key={item.id}>
                      <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left flex items-center">
                          {index + 1}
                        </th>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.product_name}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.description}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.quantity}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.price}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.product_category?.category}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {item.partner?.partner_name}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                          {new Date(item.created_at).toLocaleDateString('id')}
                        </td>
                        <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-right">
                          {/* <ActionDropdown
                            // onShowAction={() => {}}
                            // onEditAction={() => {router.push(`/product/${item.id}/edit`)}}
                            onEditAction={() => openEditModal(item)}
                            onDeleteAction={() => handleDelete(item.id)}
                          /> */}
                          <button
                            onClick={() => openEditModal(item)}
                            className="bg-orange-500 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-3 py-2 rounded shadow  mr-1 mb-1 w-fit ease-linear transition-all duration-150" 
                          ><i className="fas fa-edit"></i></button>
                          <button
                            className="bg-red-600 text-white active:bg-blueGray-600 text-sm font-bold uppercase px-3 py-2 rounded shadow  mr-1 mb-1 w-fit ease-linear transition-all duration-150" 
                            onClick={() => handleDelete(item.id)}
                          ><i className="fas fa-trash"></i></button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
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
        <form onSubmit={handleSubmitCreate} className="">
          <InputGroups
              name="product_name"
              label="Name"
              placeholder="Product Name"
              onChange={handleChangeField}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description"
              placeholder="Product Description"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="quantity"
              type="number"
              label="Quantity"
              placeholder="Product Quantity"
              onChange={handleChangeField}
              required
          />
          <InputGroups
              name="price"
              type="number"
              label="Price"
              placeholder="Product Price"
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category"
            name="product_category_id"
            options={productCategoryOptions}
            onChange={option => {
              setDataState({
                ...dataState,
                product_category_id: option.value
              })
            }} 
          />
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
        <form onSubmit={handleSubmitEdit} className="">
          <InputGroups
              name="product_name"
              label="Name"
              placeholder="Product Name"
              onChange={handleChangeField}
              defaultValue={dataState.product_name}
              required
              autoFocus
          />
          <InputGroups
              name="description"
              label="Description"
              placeholder="Product Description"
              onChange={handleChangeField}
              defaultValue={dataState.description}
              required
          />
          <InputGroups
              name="quantity"
              type="number"
              label="Quantity"
              placeholder="Product Quantity"
              defaultValue={dataState.quantity}
              onChange={handleChangeField}
              required
            />
          <InputGroups
              name="price"
              type="number"
              label="Price"
              placeholder="Product Price"
              defaultValue={dataState.price}
              onChange={handleChangeField}
              required
          />
          <SelectGroup
            label="Category"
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
