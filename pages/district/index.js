import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import FormatDateYMD from "Utils/Date/FormatDateYMD";

const getDistrictsData = async (callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/district`, {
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
    {name: 'district_name', text: 'Name'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function District() {
    const color = "light"

    const user = useContext(UserContext)

    const [districts, setDistricts] = useState([])
    const [detailDistricts, setDetailDistricts] = useState([])
    const [modalEditIsOpen, setModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        getDistrictsData((data) => {
            setDistricts(data)
        });
    }, []);

    const getDetailDistricts = async (id) => {
        setIsLoading(true)
        const cookies = parseCookies()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/district/${id}`, {
            method: 'GET',
            headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + cookies.token,
            }
        })
            .then(res => {
                if(res.status === 200){
                    setIsLoading(false)
                    return res.json()
                }else{
                    console.log('not 200')
                }
            })
            .then(res => {
                setDetailDistricts(res.data)
            })
            .catch(err => console.error(err))
    }

    const checkPermission = (userContext, permissionName) => {
        return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
    }

    const showDataModal = async (id) => {
        setModalOpen(true)
        getDetailDistricts(id)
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
                                        District Data
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">
                            <hr />
                            {/* Projects table */}
                            <Table
                                columns={columnsTable}
                                rows={districts}
                                pagination={100}
                                setRows={setDistricts}
                                onShowCallback={checkPermission(user, 'edit district')
                                    ? (item) =>  showDataModal(item.id)
                                    : undefined
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* edit modal */}
            <RegularModal
                isOpen={modalEditIsOpen}
                setIsOpen={setModalOpen}
                title="Detail District"
            >
                {isLoading ? <p className="text-base font-light leading-relaxed mt-0 mb-0 text-orange-800">Loading...</p> :
                    <div>
                        <p className="text-base font-light leading-relaxed mt-0 text-blueGray-800">City</p>
                        <p className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-600">{detailDistricts.city ? detailDistricts.city.city_name : ''}</p>
                        <p className="text-base font-light leading-relaxed mt-0 text-blueGray-800">District</p>
                        <p className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-600">{detailDistricts.district_name}</p>
                        <p className="text-base font-light leading-relaxed mt-0 text-blueGray-800">Postal Code</p>
                        <p className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-600">{detailDistricts.city ? detailDistricts.city.postal_code : ''}</p>
                        <button
                            className="bg-red-500 text-white active:bg-red-600 font-bold uppercase text-sm px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                            type="button"
                            onClick={() => setModalOpen(false)}
                        >
                            Close
                        </button>
                    </div>
                }
            </RegularModal>
        </>
    );
}

District.layout = Admin;
