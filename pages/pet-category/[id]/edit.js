import { useState, useEffect } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import nookies, { parseCookies } from "nookies";
import router, { useRouter } from "next/router";


export async function getServerSideProps(ctx) {
  const data = ctx.query
  
  return {
    props: {data},
  }

}


export default function PetCategoryEdit({data}) {
    const color="light"

    const [dataState, setDataState] = useState({
        'type': data.type || '' 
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
        formData.append('type', dataState.type)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/pet_category/${data.id}`,{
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
                router.push('/pet-category ')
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
                    Create Pet  Category  Data
                  </h3>
                  <div className="">
                    <Link href="/pet-category">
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
                      name="type"
                      label="Name"
                      placeholder="Pet  Category  Name"
                      value={dataState.type}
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


PetCategoryEdit.layout = Admin;