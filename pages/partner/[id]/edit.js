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

  const resPartner = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${id}`, {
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
  
  // console.log(resPartner.data)


  const resCity = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/city`, {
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

  const cityOptions = resCity.data.map(city => ({
    label: city.city_name,
    value: city.id
  }))

  const resService = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`, {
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

  const serviceOptions = resService.data.map(service => ({
    label: service.service_name,
    value: service.id
  }))


  return {
    props: {
      cityOptions: cityOptions,
      serviceOptions: serviceOptions,
      partner: resPartner.data
    },
  }


}


export default function PartnerCreate({partner, cityOptions, serviceOptions, ...props}) {
    const color="light"

    const [data, setData] = useState({
        partner_name: '',
        address: '',
        telp: '',
        city_id: '',
        service: [],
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
        formData.append("partner_name", data.partner_name);
        // formData.append("address", data.address);
        // formData.append("telp", data.telp);
        formData.append("city_id", data.city_id);
        data.service.forEach((value, index) => {
          formData.append("services[]", value);
        })

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${partner.id}`,{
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
                router.push('/partner')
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
                    Create Partner Data
                  </h3>
                  <div className="">
                    <Link href="/partner">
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
                      name="partner_name"
                      label="Name"
                      defaultValue={partner.partner_name}
                      placeholder="Partner Name"
                      onChange={handleChangeField}
                      required
                      autoFocus
                  />
                  <InputGroups
                      name="address"
                      label="Address"
                      defaultValue={partner.address}
                      placeholder="Partner Address"
                      onChange={handleChangeField}
                      disabled
                  />
                  <InputGroups
                      name="telp"
                      label="Phone Number"
                      placeholder="Partner Phone Number"
                      defaultValue={partner.telp}
                      onChange={handleChangeField}
                      disabled
                  />
                  <SelectGroup
                    label="City"
                    name="city_id"
                    options={cityOptions}
                    defaultValue={cityOptions.find(city => city.value === partner.city_id)}
                    onChange={option => {
                      setData({
                        ...data,
                        city_id: option.value
                      })
                    }} 
                  />
                  <SelectGroup
                    isMulti={true}
                    label="Sservice"
                    name="service"
                    options={serviceOptions}
                    // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
                    defaultValue={serviceOptions.filter(option => partner?.services.map(item => item.id).indexOf(option.value) !== -1)}
                    onChange={option => {
                      setData({
                        ...data,
                        service: option.map(item=>item.value)
                      })
                    }} 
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


PartnerCreate.layout = Admin;