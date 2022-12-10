import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";


const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}


const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'ekspedisi.code', text: 'Code'},
    {name: 'ekspedisi.ekspedisi_name', text: 'Expedition Name'},
    {name: 'partner.partner_name', text: 'Partner Name'},
    {name: 'partner.address', text: 'Partner Address'},
    {name: 'partner.telp', text: 'Partner Telp'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function Shipping() {
    const color = "light"

    const user = useContext(UserContext)
    const [shipping, setShipping] = useState([])
    const [partnerData, setPartnerData] = useState([])
    const [expeditionData, setExpeditions] = useState([])
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

    const [dataState, setDataState] = useState({
        partner_id: '',
        ekspedisi_id: '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        getExpeditionsData()
        fetchPartners()
        fetchExpeditions()
    }, []);


    useEffect(() => {
        if(modalCreateIsOpen || modalEditIsOpen)
            setError('')
    }, [modalCreateIsOpen, modalEditIsOpen])


    const openEditModal = (shipping) => {
        setDataState({
            id: shipping.id,
            partner_id: shipping.partner_id,
            ekspedisi_id: shipping.ekspedisi_id,
        })
        setModalEditIsOpen(true)
    }

    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const fetchPartners = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
            method: 'GET',
            headers: HEADER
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
                const partners = []
                res.data.map((element, index) => {
                    partners.push({ label: element.partner_name, value: element.id })
                })
                setPartnerData(partners)
            })
            .catch(err => console.error(err))
    }

    const fetchExpeditions = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/ekspedisi`, {
            method: 'GET',
            headers: HEADER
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
                const expeditionOptions = []
                res.data.map((element, index) => {
                    expeditionOptions.push({ label: element.ekspedisi_name, value: element.id })
                })
                setExpeditions(expeditionOptions)
            })
            .catch(err => console.error(err))
    }

    const getExpeditionsData = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_has_ekspedisi`, {
            method: 'GET',
            headers: HEADER,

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
                setShipping(addedIndex)
            })
    }

    const handleSubmitCreate = async e  => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("partner_id", dataState.partner_id);
        formData.append("ekspedisi_id", dataState.ekspedisi_id);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_has_ekspedisi`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    console.log('success')
                    setModalCreateIsOpen(false)
                    getExpeditionsData()
                }else{
                    document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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


    const handleSubmitEdit = async e  => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const cookies = parseCookies()

        const formData = new FormData();
        formData.append("partner_id", dataState.partner_id);
        formData.append("ekspedisi_id", dataState.ekspedisi_id);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_has_ekspedisi/${dataState.id}`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    getExpeditionsData()
                    setModalEditIsOpen(false)
                }else{
                    document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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


    const handleDeleteConfirmation = (id) => {
        swal({
            title: "Are you sure?",
            text: "Once deleted, you will not be able to recover this data!",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        })
            .then(async (willDelete) => {
                if (willDelete) {
                    try {
                         await handleDelete(id)
                        swal("Poof! Your data has been deleted!", {
                            icon: "success",
                        });
                    } catch (error) {
                        console.error(error)
                        swal("Oops! Something wrong with our server!", {
                            icon: "warning",
                        });
                    }
                } else {
                    swal("Your data is safe!");
                }
            });

    }

    const handleDelete = async(id)  => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_has_ekspedisi/${id}`,{
            method: 'DELETE',
            headers: HEADER,
        })
            .then(res => {
                console.log(res.status)
                if(res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if(res.code === 200){
                    getExpeditionsData()
                    console.log('success')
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
                                        Shiping Data
                                    </h3>
                                    <div className="">
                                        {checkPermission(user, 'create expeditions') &&
                                            <Button
                                                onClick={() => setModalCreateIsOpen(true)}
                                            >
                                                Create
                                            </Button>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">

                            <hr />
                             {/*Projects table */}
                            <Table
                                columns={columnsTable}
                                rows={shipping}
                                setRows={setShipping}
                                onEditCallback={checkPermission(user, 'edit shipping')
                                    ? (item) =>  openEditModal(item)
                                    : undefined
                                }
                                onDeleteCallback={checkPermission(user, 'delete shipping')
                                    ? (itemId) => handleDeleteConfirmation(itemId)
                                    : undefined
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* create modal */}
            <RegularModal
                isOpen={modalCreateIsOpen}
                setIsOpen={setModalCreateIsOpen}
                title="Create Treatment Category"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">

                    {!(user?.partner?.id) &&
                        <SelectGroup
                            label="Partner *"
                            name="partner"
                            options={partnerData}
                            onChange={option => {
                                setDataState({
                                    ...dataState,
                                    partner_id: option.value
                                })
                            }}
                        />
                    }
                    <SelectGroup
                        label="Expedition *"
                        name="expedition"
                        options={expeditionData}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                ekspedisi_id: option.value
                            })
                        }}
                    />

                    <Button
                        type="submit"
                        disabled={isLoading}
                    >Submit</Button>

                </form>
            </RegularModal>


             {/*edit modal */}
            <RegularModal
                isOpen={modalEditIsOpen}
                setIsOpen={setModalEditIsOpen}
                title="Edit Shipping"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
                    {!(user?.partner?.id) &&
                        <SelectGroup
                            label="Partner *"
                            name="partner"
                            options={partnerData}
                            defaultValue={partnerData.find(partner => partner.value === dataState?.partner_id)}
                            onChange={option => {
                                setDataState({
                                    ...dataState,
                                    partner_id: option.value
                                })
                            }}
                        />
                    }
                    <SelectGroup
                        label="Expedition *"
                        name="expedition"
                        options={expeditionData}
                        defaultValue={expeditionData.find(expedition => expedition.value === dataState?.ekspedisi_id)}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                ekspedisi_id: option.value
                            })
                        }}
                    />
                    <Button
                        type="submit"
                        disabled={isLoading}
                    >Submit</Button>

                </form>
            </RegularModal>
        </>
    );
}

Shipping.layout = Admin;
