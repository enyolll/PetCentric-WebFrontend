import { useState, useEffect } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import nookies, { parseCookies } from "nookies";
import router, { useRouter } from "next/router";


export async function getServerSideProps(ctx) {
  const { id } = ctx.query 
  // console.log(id)
  const cookies = nookies.get(ctx)
  // console.log('cokies', cookies)
  // console.log('cokies.token', 'bearer ' + cookies.token)

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service/${id}`, {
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
  
  console.log(res.data)

  return {
    props: {data: res.data},
  }

}


export default function ServiceEdit({data}) {
    const color="light"

    const [dataState, setDataState] = useState({
        'service_name': data.service_name || '' 
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async e  => {
        e.preventDefault()
        
        setIsLoading(true)
        setError('')

        const cookies = parseCookies()
        // console.log(cookies)

        const formData = new FormData()
        formData.append('service_name', dataState.service_name)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/service/${data.id}`,{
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
                router.push('/service')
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
                    Create Service Data
                  </h3>
                  <div className="">
                    <Link href="/service">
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
                      name="service_name"
                      label="Name"
                      placeholder="Service Name"
                      value={dataState.service_name}
                      onChange={handleChangeField}
                      required
                      autoFocus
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


ServiceEdit.layout = Admin;