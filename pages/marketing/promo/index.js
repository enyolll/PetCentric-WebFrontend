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

const optionStatus = [
    { label: "Active", value: '1'},
    { label: "InActive", value: '0'},
];

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'title', text: 'Title'},
    {name: 'start_date', text: 'Start Date'},
    {name: 'end_date', text: 'End Date'},
    {name: 'partner.partner_name', text: 'Partner Name'},
    {name: 'partner.address', text: 'Partner Address'},
    {name: 'partner.telp', text: 'Partner Telp'},
    {name: 'status', text: 'Status'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function MarketingAds() {
    const color = "light"

    const user = useContext(UserContext)
    const [promotions, setPromotions] = useState([])
    const [partnerData, setPartnerData] = useState([])
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

    const [dataState, setDataState] = useState({
        title: '',
        partner_id: '',
        start_date: '',
        end_date: '',
        status: '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchPromotions()
        fetchPartners()
    }, []);


    useEffect(() => {
        if(modalCreateIsOpen || modalEditIsOpen)
            setError('')
    }, [modalCreateIsOpen, modalEditIsOpen])


    const openEditModal = (promotions) => {
        setDataState({
            id: promotions.id,
            title: promotions.title,
            partner_id: promotions.partner_id,
            start_date: promotions.end_date,
            end_date: promotions.end_date,
            status: promotions.status,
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

    const fetchPromotions = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo`, {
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
                        // router.push('/500')
                    }
                }
            })
            .catch(err => console.error(err))
            .then(res => {
                const addedIndex = res.data.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))
                setPromotions(addedIndex)
            })
    }

    const handleSubmitCreate = async e  => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("title", dataState.title);
        formData.append("partner_id", dataState.partner_id);
        formData.append("start_date", dataState.start_date);
        formData.append("end_date", dataState.end_date);
        formData.append("status", dataState.status);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    fetchPromotions()
                    console.log('success')
                    setModalCreateIsOpen(false)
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
        formData.append("title", dataState.title);
        formData.append("partner_id", dataState.partner_id);
        formData.append("start_date", dataState.start_date);
        formData.append("end_date", dataState.end_date);
        formData.append("status", dataState.status);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo/${dataState.id}`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    fetchPromotions()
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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo/${id}`,{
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
                    fetchPromotions()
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
                                        Marketing Promo Data
                                    </h3>
                                    <div className="">
                                        {checkPermission(user, 'create ads') &&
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
                            {/* Projects table */}
                            <Table
                                columns={columnsTable}
                                rows={promotions}
                                setRows={setPromotions}
                                onShowCallback={(item) =>  router.push(`/marketing/promo/${item.id}/detail`)}
                                onEditCallback={checkPermission(user, 'edit promotions')
                                    ? (item) =>  openEditModal(item)
                                    : undefined
                                }
                                onDeleteCallback={checkPermission(user, 'delete promotions')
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
                title="Create Marketing Ads"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">

                    <InputGroups
                        name="title"
                        label="Title *"
                        placeholder="Title"
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />

                    <InputGroups
                        name="start_date"
                        label="Start Date *"
                        type="datetime-local"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="end_date"
                        label="End Date *"
                        type="datetime-local"
                        onChange={handleChangeField}
                        required
                    />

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
                        label="Status *"
                        name="status"
                        options={optionStatus}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                status: option.value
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
                title="Edit Marketing Ads"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitEdit} className="">

                    <InputGroups
                        name="title"
                        label="Title *"
                        placeholder="Title"
                        defaultValue={dataState.title}
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />

                    <InputGroups
                        name="start_date"
                        label="Start Date *"
                        type="datetime-local"
                        defaultValue={dataState.start_date}
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="end_date"
                        label="End Date *"
                        type="datetime-local"
                        defaultValue={dataState.end_date}
                        onChange={handleChangeField}
                        required
                    />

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
                        label="Status *"
                        name="status"
                        options={optionStatus}
                        defaultValue={optionStatus.find(status => status.value === dataState?.status)}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                status: option.value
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

MarketingAds.layout = Admin;
