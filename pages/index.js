import React, { useContext, useState } from "react";
import router from "next/router";
import nookies, { parseCookies } from "nookies";

// components

import CardLineChart from "components/Cards/CardLineChart.js";
import CardBarChart from "components/Cards/CardBarChart.js";
import CardPageVisits from "components/Cards/CardPageVisits.js";
import CardSocialTraffic from "components/Cards/CardSocialTraffic.js";

// layout for page

import Admin from "layouts/Admin.js";
import CardStats from "components/Cards/CardStats";
import { useEffect } from "react";
import UserContext from "contexts/UserContext";
import Link from "next/link";
import Table from "components/Table/Table";


const getDashboardData = async (search, callback) => {
  const cookies = parseCookies()
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/dashboard?search=${search}`, {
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
    // const addedIndex = res.data.map((item, index) => ({
    //   ...item,
    //   no: index + 1,
    // }))
    callback(res.data)
  })
}


const transactionColumnsTable = [
  {name: 'trx_no', text: 'Code Transaction'},
  {name: 'partner_service_schedule?.service?.service_name', text: 'Service', render: item => item?.partner_service_schedule?.service?.service_name},
  {name: 'amount', text: 'Total Payment', render: item => (new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits:0 }).format(item.amount)) },
  {name: 'status_transaction', text: 'Status'},
]

export default function Dashboard() {
  
  const user = useContext(UserContext);

  const [dashboardData, setDashboardData] = useState()
  const [searchMembership, setSearchMembership] = useState('')

  useEffect(() => {
    getDashboardData(searchMembership, (item) => {
      setDashboardData(item)
    })
  }, [searchMembership]);

  const isSuperAdmin = user?.roles?.find(item => item.name === "Super Admin")

  return (
    <>
      <div className="relative py-6 ">
        <div className="mx-auto w-full">
          <div>
            {/* Card stats */}
            <div className="flex flex-wrap">
              <div className={`w-full mb-8 ${isSuperAdmin ? 'lg:w-4/12' : 'lg:w-3/12'} px-4`}>
                <CardStats
                  statSubtitle="New Book"
                  statTitle={dashboardData?.booking_count_day}
                  statArrow=""
                  statPercent=""
                  statPercentColor="text-emerald-500"
                  statDescripiron=""
                  statIconName="far fa-chart-bar"
                  statIconColor="bg-red-500"
                />
              </div>
              {
                isSuperAdmin && (
                <>
                  <div className="w-full mb-8 lg:w-4/12 px-4">
                    <CardStats
                      statSubtitle="New Membership"
                      statTitle={dashboardData?.membership_day_count}
                      statArrow=""
                      statPercent=""
                      statPercentColor="text-red-500"
                      statDescripiron=""
                      statIconName="fas fa-chart-pie"
                      statIconColor="bg-orange-500"
                    />
                  </div>
                  <div className="w-full mb-8 lg:w-4/12 px-4">
                    <CardStats
                      statSubtitle="New Customer"
                      statTitle={dashboardData?.customer_count_day}
                      statArrow=""
                      statPercent=""
                      statPercentColor="text-orange-500"
                      statDescripiron
                      statIconName="fas fa-users"
                      statIconColor="bg-pink-500"
                    />
                  </div>
                </>
              )}
              <div className={`w-full mb-12 ${isSuperAdmin ? 'lg:w-12/12' :  'lg:w-9/12'} mb-12 xl:mb-0 px-4`}>
                {/* <CardPageVisits /> */}
                <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                  <div className="rounded-t mb-0 px-4 py-3 border-0">
                    <div className="flex flex-wrap items-center">
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1">
                        <h3 className="font-semibold text-base text-blueGray-700">
                          Transaction
                        </h3>
                      </div>
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
                        <Link href='/transaction'>
                          <button
                            className="bg-indigo-500 text-white active:bg-indigo-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                            type="button"
                          >
                            See all
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="block w-full overflow-x-auto">
                    {/* Projects table */}
                    <table className="items-center w-full bg-transparent border-collapse">
                      <thead>
                        <tr>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Code Transaction
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Service
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Total Payment
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData?.transaction_day?.length === 0 ? (
                          <tr>
                              <td colSpan={4} className="text-center text-gray-500 py-5 italic">No Data</td>
                          </tr>
                        ):(
                          dashboardData?.transaction_day?.map(item => (
                            <tr>
                              <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left">
                                {item?.trx_no}
                              </th>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.partner_service_schedule?.service?.service_name}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.amount}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.status_transaction}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="w-full xl:w-6/12 mb-12 xl:mb-0 px-4">
                {/* <CardPageVisits /> */}
                <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                  <div className="rounded-t mb-0 px-4 py-3 border-0">
                    <div className="flex flex-wrap items-center">
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1">
                        <h3 className="font-semibold text-base text-blueGray-700">
                          Membership
                        </h3>
                      </div>
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
                        <div className="flex justify-end m-3">
                            <input 
                                type="text" 
                                name="search" 
                                id="search" 
                                placeholder="Search Membership Number"
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                onChange={(e) => setSearchMembership(e.target.value)}
                            />
                        </div>
                      </div>
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
                        <Link href='/transaction-membership'>
                          <button
                            className="bg-indigo-500 text-white active:bg-indigo-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                            type="button"
                          >
                            See all
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="block w-full overflow-x-auto">
                    {/* Projects table */}
                    <table className="items-center w-full bg-transparent border-collapse">
                      <thead>
                        <tr>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Membership ID
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Name
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Category
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Pet Name
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData?.customer_membership?.length === 0 ? (
                          <tr>
                              <td colSpan={4} className="text-center text-gray-500 py-5 italic">No Data</td>
                          </tr>
                        ):(
                          dashboardData?.customer_membership?.map(item => (
                            <tr>
                              <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left">
                                {item?.membership_number}
                              </th>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.membership?.title}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.membership?.pet_category?.type}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.pet?.pet_name}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="w-full xl:w-6/12 mb-12 xl:mb-0 px-4">
                {/* <CardPageVisits /> */}
                <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                  <div className="rounded-t mb-0 px-4 py-3 border-0">
                    <div className="flex flex-wrap items-center">
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1">
                        <h3 className="font-semibold text-base text-blueGray-700">
                          Booking
                        </h3>
                      </div>
                      <div className="relative w-full px-4 max-w-full flex-grow flex-1 text-right">
                        <Link href='/booking'>
                          <button
                            className="bg-indigo-500 text-white active:bg-indigo-600 text-xs font-bold uppercase px-3 py-1 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                            type="button"
                          >
                            See all
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="block w-full overflow-x-auto">
                    {/* Projects table */}
                    <table className="items-center w-full bg-transparent border-collapse">
                      <thead>
                        <tr>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Booking ID
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Service
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Customer
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Pet 
                          </th>
                          <th className="px-6 bg-blueGray-50 text-blueGray-500 align-middle border border-solid border-blueGray-100 py-3 text-xs uppercase border-l-0 border-r-0 whitespace-nowrap font-semibold text-left">
                            Time 
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboardData?.booking_day?.length === 0 ? (
                          <tr>
                              <td colSpan={4} className="text-center text-gray-500 py-5 italic">No Data</td>
                          </tr>
                        ):(
                          dashboardData?.booking_day?.map(item => (
                            <tr>
                              <th className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4 text-left">
                                {item?.booking_id}
                              </th>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.partner_service_schedule?.service?.service_name}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.customer?.fullname}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.transaction_details?.map(item2 => item2?.pet?.pet_name).join(', ')}
                              </td>
                              <td className="border-t-0 px-6 align-middle border-l-0 border-r-0 text-xs whitespace-nowrap p-4">
                                {item?.partner_quota?.time}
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
          </div>
        </div>
      </div>
      {/* <div className="flex flex-wrap">
        <div className="w-full xl:w-6/12 mb-12 xl:mb-0 px-4">
          <CardLineChart />
        </div>
        <div className="w-full xl:w-4/12 px-4">
          <CardBarChart />
        </div>
      </div> */}
      
    </>
  );
}

Dashboard.layout = Admin;
