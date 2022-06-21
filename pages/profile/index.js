import { useContext, useState } from "react";
import Button from "components/Atoms/Button";
import InputGroups from "components/Input/InputGroup";
import Admin from "layouts/Admin";
import Link from "next/link";
import { destroyCookie, parseCookies } from "nookies";
import router from "next/router";
import InputPasswordGroups from "components/Input/InputPasswordGroup";
import UserContext from "contexts/UserContext";
import SelectGroup from "components/Input/SelectGroup";

export default function Profile() {
    const color="light"

    const user = useContext(UserContext)

    const [data, setData] = useState({
        old_password: '',
        new_password: '',
        new_password_confirmation: '',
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

        const formData = new FormData()
        formData.append('old_password', data.old_password)
        formData.append('new_password', data.new_password)
        formData.append('new_password_confirmation', data.new_password_confirmation)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/change_password`,{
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
              destroyCookie(null, 'token', {
                path: '/'
              })
              window.location.href= "/auth/login"
            }else{
              setError(res.msg)
              if(res.code === 401){
                router.push('/auth/login')
              }
            }
        })
        .catch(err => {
          console.log('catch', err)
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
                    User Profile
                  </h3>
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
                    name="username"
                    label="Username *"
                    type="text"
                    defaultValue={user?.username}
                    disabled={true}
                  />
                  <InputGroups
                    name="email"
                    label="Email"
                    type="email"
                    defaultValue={user?.email}
                    disabled={true}
                  />
                  {user?.partner_id && 
                  <div className="mb-4">
                    <label htmlFor="partner_id" className="block text-sm font-medium text-gray-700">
                      Partner *
                    </label>
                    <div className="mt-1">
                      <select
                          name="partner_id"
                          id="partner_id"
                          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          disabled
                        >
                          <option value="" selected>{user?.partner?.partner_name}</option>
                        </select>
                    </div>
                  </div>
                  }
                  <InputPasswordGroups
                      minLength="6"
                      name="old_password"
                      label="Old Password"
                      onChange={handleChangeField}
                      required
                      autoFocus
                  />
                  <InputPasswordGroups
                      minLength="6"
                      name="new_password"
                      label="New Password"
                      onChange={handleChangeField}
                      required
                  />
                  <InputPasswordGroups
                      minLength="6"
                      name="new_password_confirmation"
                      label="New Password Confirmation"
                      onChange={handleChangeField}
                      required
                  />
                  <Button 
                    type="submit"
                    disabled={isLoading}  
                  >Update Password</Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
}


Profile.layout = Admin;