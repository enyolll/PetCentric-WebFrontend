import { useState, useEffect } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import { parseCookies } from "nookies";
import router, { Router } from "next/router";
import CheckboxGroup from "components/Input/CheckboxGroup";

export default function RoleCreate() {
    const color="light"

    const [data, setData] = useState({
        'name': '',
        'permissions': [],
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [permissions, setPermissions] = useState([]);


    useEffect(() => {
      const cookies = parseCookies()
      
      const res = fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/permission`, {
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
          Router.push('/auth/login')
        }
        return res.json()
      })
      .then(permissions => setPermissions(permissions.data))
      .catch(err => console.error(err))
  
    }, []);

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

        const formData = new FormData()
        formData.append('name', data.name)
        data.permissions.forEach((item, inded) => {
          formData.append('permissions[]', item)
        })

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/role`,{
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
                router.push('/role')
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
                    Create Role Data
                  </h3>
                  <div className="">
                    <Link href="/role">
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
                      name="name"
                      label="Name"
                      placeholder="Role Name"
                      onChange={handleChangeField}
                      required
                      autoFocus
                  />
                  <CheckboxGroup
                    data={permissions}
                    label='Permission'
                    name='permission'
                    onChange={e => {
                      let newArray = [...data.permissions, e.target.value]
                      if(data.permissions.includes(e.target.value))
                        newArray = newArray.filter(item => item !== e.target.value)
                      setData({
                        ...data,
                        permissions : newArray
                      })
                      // console.log(data.permissions)
                    }}
                  />
                  <Button 
                    className="mt-5"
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


RoleCreate.layout = Admin;