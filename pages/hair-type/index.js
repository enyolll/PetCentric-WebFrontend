import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";

const getHairTypeData = async (callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/hair_type`, {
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

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}


const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'name_of_hair_type', text: 'Name'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

const initDataState = {
    name_of_hair_type: '',
}
export default function HairType() {
    const color = "light"

    const user = useContext(UserContext)

    const [hairTypes, setHairTypes] = useState([])
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

    const [dataState, setDataState] = useState(initDataState);
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        updateHairTypesData()
    }, []);

    useEffect(() => {
        if(modalCreateIsOpen || modalEditIsOpen)
            setError('')
        if(modalCreateIsOpen)
            setDataState(initDataState)
    }, [modalCreateIsOpen, modalEditIsOpen])

    const updateHairTypesData = () => {
        getHairTypeData((data) => {
            setHairTypes(data)
        });
    }

    const openEditModal = (color) => {
        setDataState({
            id: color.id,
            name_of_hair_type: color.name_of_hair_type,
        })
        console.log(dataState);
        setModalEditIsOpen(true)
        console.log(dataState)
    }

    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmitCreate = async e  => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const cookies = parseCookies()
        // console.log(cookies)

        var formData = new FormData();
        formData.append("name_of_hair_type", dataState.name_of_hair_type);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/hair_type`,{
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
                    updateHairTypesData()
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
        // console.log(cookies)

        var formData = new FormData();
        formData.append("name_of_hair_type", dataState.name_of_hair_type);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/hair_type/${dataState.id}`,{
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
                    updateHairTypesData()
                    console.log('success')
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
                        const deletedUser = await handleDelete(id)
                        // console.log(await deletedUser)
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

        const cookies = parseCookies()

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/hair_type/${id}`,{
            method: 'DELETE',
            headers: {
                authorization: 'Bearer ' + cookies.token,
            }
        })
            .then(res => {
                console.log(res.status)
                if(res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if(res.code === 200){
                    updateHairTypesData()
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
                                        Hair Type Data
                                    </h3>
                                    <div className="">
                                        {/* {checkPermission(user, 'create hair type') && */}
                                            <Button
                                                onClick={() => setModalCreateIsOpen(true)}
                                            >
                                                Create
                                            </Button>
                                        {/* } */}
                                        {/* <Link href="/color/create">
                        <Button>Create</Button>
                      </Link> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">

                            <hr />
                            <Table
                                columns={columnsTable}
                                rows={hairTypes}
                                setRows={setHairTypes}
                                onEditCallback={true //checkPermission(user, 'edit color')
                                    ? (item) =>  openEditModal(item)
                                    : undefined
                                }
                                onDeleteCallback={true //checkPermission(user, 'delete color')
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
                title="Create Hair Type"
            >
                {/* form */}
                <div className="text-center text-red-500 -pt-16">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
                    <InputGroups
                        name="name_of_hair_type"
                        label="Hair Type"
                        placeholder="Hair Type"
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />

                    <Button
                        type="submit"
                        disabled={isLoading}
                    >Submit</Button>

                </form>
            </RegularModal>


            {/* edit modal */}
            <RegularModal
                isOpen={modalEditIsOpen}
                setIsOpen={setModalEditIsOpen}
                title="Edit color"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
                    <InputGroups
                        name="name_of_hair_type"
                        label="Hair Type"
                        defaultValue={dataState.name_of_hair_type}
                        placeholder="Hair Type"
                        onChange={handleChangeField}
                        required
                        autoFocus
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

HairType.layout = Admin;
