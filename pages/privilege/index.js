import React, {useState, useEffect} from "react";

// components


// layout for page

import Admin from "layouts/Admin.js";
import Link from "next/link";
import Button from "components/Atoms/Button";
import ActionDropdown from "components/Table/ActionDropdown.js";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import Table from "components/Table/Table";


const getPrivilegesData = async (callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/permission`, {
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



const columnsTable = [
  {name: 'no', text: 'No.'},
  {name: 'name', text: 'Name'},
  {name: 'created_at', text: 'Created At', render: item => (new Date(item.created_at)).toLocaleDateString()},
]
export default function Privilege({...props}) {
  const color = "light"

  const [privileges, setPrivileges] = useState([]);

  useEffect(() => {
    updateServiceData()
  }, []);

  const updateServiceData = () => {
    getPrivilegesData((data) => {
      setPrivileges(data)
    });
  }



  const handleDelete = async(id)  => {
    if(!window.confirm("Are you sure yo want to delete"))
      return 0

    const cookies = parseCookies()

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/permission/${id}`,{
        method: 'DELETE',
        headers: {
            authorization: 'Bearer ' + cookies.token,
        }
    })
    .then(res => {
        if(res.status != 200)
          console.error(res.msg) 
        if(res.status == 401){
          // console.log('unnauthennnn')
          router.push('/auth/login')
        }else {
            router.push('/privilege')
        }
    })
  }

  return (
    <>
    
      {/* <RegularModal
        isOpen={true}
        setIsOpen={setMpdalIsOpen}
      ></RegularModal> */}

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
                    Privilege Data
                  </h3>
                  {/* <div className="">
                    <Link href="/privilege/create">
                      <Button>Create</Button>
                    </Link>
                  </div> */}
                </div>
              </div>
            </div>
            <div className="block w-full overflow-x-auto">
              {/* <hr />
              <Table 
                columns={[
                  {
                    field: 'id',
                    use: 'ID',
                  },
                  {
                    field: 'name',
                    use: 'Name',
                  },
                  {
                    field: 'created_at',
                    use: 'Created At',
                  },
                ]} 
                rows={data}
                per_page={2}
              /> */}

                <hr />
              {/* Projects table */}
              <Table
                columns={columnsTable}
                rows={privileges}
                setRows={setPrivileges}
                // onEditCallback={(item) => console.log(item)}
                // onDeleteCallback={(itemId) => console.log(itemId)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Privilege.layout = Admin;
