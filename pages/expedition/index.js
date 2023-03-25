import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import { parseCookies } from "nookies";
import router from "next/router";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import FormatDateYMD from "Utils/Date/FormatDateYMD";

const getExpeditionData = async (callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/ekspedisi`, {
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
    {name: 'code', text: 'Code'},
    {name: 'ekspedisi_name', text: 'Ekspedisi Name'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function District() {
    const color = "light"

    const user = useContext(UserContext)

    const [expeditions, setExpeditions] = useState([])
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        getExpeditionData((data) => {
            setExpeditions(data)
        });
    }, []);


    const checkPermission = (userContext, permissionName) => {
        return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
    }

    return (
        <>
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
                                        Ekspedisi Data
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">
                            <hr />
                            {/* Projects table */}
                            <Table
                                columns={columnsTable}
                                rows={expeditions}
                                pagination={100}
                                setRows={setExpeditions}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

District.layout = Admin;
