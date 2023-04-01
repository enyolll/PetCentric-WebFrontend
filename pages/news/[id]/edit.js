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

  const resNews = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news/${id}`, {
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
  
  // console.log(resNews.data)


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
      news: resNews.data
    },
  }


}


export default function NewsCreate({news, petCategoryOptions, ...props}) {
    const color="light"
    
    let startDate = new Date(news.start_date)
    startDate = new Date(startDate - startDate.getTimezoneOffset() * 60000 ).toISOString()
    let endDate = new Date(news.end_date)
    endDate = new Date(endDate - endDate.getTimezoneOffset() * 60000 ).toISOString()


    const [data, setData] = useState({
      id: news?.id || '',
      title: news?.title || '',
      description: news?.description || '',
      start_date: startDate.substr(0,16) || '',
      end_date: endDate.substr(0,16) || '',
      status: news?.status || '',
      photo: news?.photo || '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [ImagePreview, setImagePreview] = useState();
    
    useEffect(() => {
      
      if(typeof data.photo === 'object'){
        const objectUrl = window.URL.createObjectURL(data.photo)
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
        formData.append("start_date", data.start_date);
        formData.append("end_date", data.end_date);
        formData.append("status", data.status);
        formData.append("status", 0);
        if(typeof data.photo !== 'string')
          formData.append("photo", data.photo);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/news/${news.id}`,{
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
              router.push('/news')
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
                    Edit News Data
                  </h3>
                  <div className="">
                    <Link href="/news">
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
                      defaultValue={data.title}
                      placeholder="News Title"
                      onChange={handleChangeField}
                      required
                      autoFocus
                  />    
                  <TextEditorGroup
                    label='Description *'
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
                    required
                  />     
                  <InputGroups
                      name="start_date"
                      label="Start Date *"
                      type="datetime-local"
                      defaultValue={data.start_date}
                      onChange={handleChangeField}
                      required
                  />
                  <InputGroups
                      name="end_date"
                      label="End Date *"
                      type="datetime-local"
                      defaultValue={data.end_date}
                      onChange={handleChangeField}
                      required
                  />
                  <InputGroups
                      name="photo"
                      label="Photo"
                      type="file"
                      // defaultValue={data.photo}
                      placeholder="News Photo"
                      onChange={(e) => {
                        setData({
                          ...data,
                          photo : e.target.files[0]
                        })
                      }}
                  />
                  {data.photo && (
                      typeof data.photo === 'object' ? (
                        <a className="w-fit inline-flex" target="_blank" rel="noreferrer" href={ImagePreview}>
                          <img src={ImagePreview} className="h-24" alt={data.news_name}/>
                        </a>
                      ):(
                        <a className="w-fit inline-flex" target="_blank" rel="noreferrer" href={data.photo}>
                          <img src={data.photo} className="h-24" alt={data.news_name}/>
                        </a>
                      )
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


NewsCreate.layout = Admin;