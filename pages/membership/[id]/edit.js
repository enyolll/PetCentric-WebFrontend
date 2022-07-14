import { useState, useEffect } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import Select from 'react-select'
import SelectGroup from "components/Input/SelectGroup";
import TextEditorGroup from "components/Input/TextEditorGroup";
import InputNumberFormatGroups from "components/Input/InputNumberFormatGroup";
// import AsyncSelect from 'react-select/async'


export async function getServerSideProps(ctx) {
  const { id } = ctx.query 
  const cookies = nookies.get(ctx)

  const resMembership = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${id}`, {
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
  
  // console.log(resMembership.data)


  const petCategory = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/pet_category`, {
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

  const petCategoryOptions = petCategory.data.map(petCategory => ({
    label: petCategory.type,
    value: petCategory.id
  }))



  return {
    props: {
      petCategoryOptions: petCategoryOptions,
      membership: resMembership.data
    },
  }


}


export default function MembershipCreate({membership, petCategoryOptions, ...props}) {
    const color="light"

    const [data, setData] = useState({
      id: membership?.id || '',
      title: membership?.title || '',
      description: membership?.description || '',
      price: membership?.price || '',
      day: membership?.day || '',
      point: membership?.point || '',
      pet_category_id: membership?.pet_category_id || '',
      weight_category: membership?.weight_category || '',
      image: membership?.image || '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [ImagePreview, setImagePreview] = useState();
    
    useEffect(() => {
      
      if(typeof data.image === 'object'){
        const objectUrl = window.URL.createObjectURL(data.image)
        // create the preview
        setImagePreview(objectUrl)
        // free memory when ever this component is unmounted
        return () => window.URL.revokeObjectURL(objectUrl)
      }
  
    }, [data])

    const handleChangeField = e => {
        setData({
            ...data,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async e  => {
        e.preventDefault()
        
        setIsLoading(true)
        setError('')

        const cookies = parseCookies()
        // console.log(cookies)

        var formData = new FormData();
        formData.append("title", data.title);
        formData.append("description", data.description);
        formData.append("price", data.price);
        formData.append("day", data.day);
        formData.append("point", data.point);
        formData.append("pet_category_id", data.pet_category_id);
        formData.append("weight_category", data.weight_category);
        if(typeof data.image !== 'string')
          formData.append("image", data.image);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${membership.id}`,{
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
              console.log('success')
              router.push('/membership')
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
                    Edit Membership Data
                  </h3>
                  <div className="">
                    <Link href="/membership">
                      <Button>Back</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">
              <hr />

              {/* form */}
              
              <div className="text-center text-red-500 my-4">
                {error && (<span>{error}</span>)}
                </div>
              <form autoComplete="off" onSubmit={handleSubmit} className="p-4 ">
                <InputGroups
                    name="title"
                    label="Title *"
                    placeholder="Membership Title"
                    onChange={handleChangeField}
                    defaultValue={data.title}
                    required
                    autoFocus
                />
                <TextEditorGroup
                  label='Description'
                  name='description'
                  placeholder='Membership Description'
                  // handleChangeField={(e) => handleChangeField(e)}
                  defaultValue={data.description}
                  onChange={value => {
                    setData({
                      ...data,
                      description: value
                    })
                  }}
                />
                <InputNumberFormatGroups
                  label="Price *"
                  name="price"
                  thousandSeparator={true}
                  prefix="Rp. "
                  defaultValue={data.price}
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  onValueChange={value => {
                    setData({
                      ...data,
                      price: value.floatValue
                    })
                  }}
                  required
                />
                <InputGroups
                    name="day"
                    type="number"
                    label="Day *"
                    placeholder="Membership Day"
                    defaultValue={data.day}
                    onChange={handleChangeField}
                    required
                />
                <InputGroups
                    name="point"
                    type="number"
                    label="Point *"
                    placeholder="Membership Point"
                    defaultValue={data.point}
                    onChange={handleChangeField}
                    required
                />
                <SelectGroup
                  label="Category *"
                  name="pet_category_id"
                  options={petCategoryOptions}
                  defaultValue={petCategoryOptions.find(petCategory => petCategory.value === data.pet_category_id)}
                  onChange={option => {
                    setData({
                      ...data,
                      pet_category_id: option.value
                    })
                  }} 
                />
                <InputGroups
                    name="weight_category"
                    type="text"
                    label="Weight Category *"
                    placeholder="Membership Weight Category"
                    defaultValue={data.weight_category}
                    onChange={handleChangeField}
                    required
                />
                <InputGroups
                    name="image"
                    label="Image"
                    type="file"
                    // defaultValue={data.image}
                    placeholder="Membership Image"
                    onChange={(e) => {
                      setData({
                        ...data,
                        image : e.target.files[0]
                      })
                    }}
                />
                  {data.image && (
                    <a target="_blank" rel="noreferrer" href={data.image}>
                      {typeof data.image === 'object' ? (
                        <img src={ImagePreview} className="h-24" alt={data.title}/>
                      ):(
                        <img src={data.image} className="h-24" alt={data.title}/>
                      )}
                    </a>
                  )}

                  <Button 
                    type="submit"
                    disabled={isLoading}  
                  >Submit</Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
}


MembershipCreate.layout = Admin;