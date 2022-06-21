import { useState, useEffect } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import Select from 'react-select'
import SelectGroup from "components/Input/SelectGroup";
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
      title: '',
      description: '',
      price: 0,
      day: 0,
      pet_category_id: '',
      weight_category: '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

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
        formData.append("pet_category_id", data.pet_category_id);
        formData.append("weight_category", data.weight_category);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/membership/${membership.id}`,{
            method: 'POST',
            body: formData,
            headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + cookies.token,
            }
        })
        .then(res => {
            if(res.status != 200)
                setError(res.msg)
            else if(res.status == 401){
              // console.log('unnauthennnn')
              router.push('/auth/login')
            }else {
                setIsLoading(false)
                router.push('/membership')
            }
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
                    Create Membership Data
                  </h3>
                  <div className="">
                    <Link href="/membership">
                      <Button>Back</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">
              <hr />

              {/* form */}
              
              <div className="text-center text-red-500 my-4">
                {error && (<span>{error}</span>)}
                </div>
              <form autoComplete="off" onSubmit={handleSubmit} className="p-4 ">
              <InputGroups
                      name="title"
                      label="Title"
                      placeholder="Membership Title"
                      onChange={handleChangeField}
                      defaultValue={membership.title}
                      required
                      autoFocus
                  />
                  <InputGroups
                      name="description"
                      label="Description"
                      placeholder="Membership Description"
                      onChange={handleChangeField}
                      defaultValue={membership.description}
                      required
                  />
                  <InputGroups
                      name="price"
                      type="number"
                      label="Price"
                      placeholder="Membership Price"
                      defaultValue={membership.price}
                      onChange={handleChangeField}
                      required
                  />
                  <InputGroups
                      name="day"
                      type="number"
                      label="Day"
                      placeholder="Membership Day"
                      defaultValue={membership.day}
                      onChange={handleChangeField}
                      required
                  />
                  <SelectGroup
                    label="Category"
                    name="pet_category_id"
                    options={petCategoryOptions}
                    defaultValue={petCategoryOptions.find(petCategory => petCategory.value === membership.pet_category_id)}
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
                      label="Weight Category"
                      placeholder="Membership Weight Category"
                      defaultValue={membership.weight_category}
                      onChange={handleChangeField}
                      required
                  />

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