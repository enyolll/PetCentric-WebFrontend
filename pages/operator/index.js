import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import TextEditorGroup from "components/Input/TextEditorGroup";
import CheckboxGroup from 'components/Input/CheckboxGroup'
import { data } from "autoprefixer";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import InputPasswordGroups from "components/Input/InputPasswordGroup";
import { useRef } from "react";
import FormatDateYMD from "Utils/Date/FormatDateYMD";

export async function getServerSideProps(ctx) {
    const cookies = nookies.get(ctx)

    const resPermission = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/permission`, {
        method: 'GET',
        headers: {
            accept: 'application/json',
            authorization: 'Bearer ' + cookies.token,
        }

    })
        .then(res => {
            if(res.status != 200){

            }else if(res.status == 401){
                router.push('/auth/login')
            }
            return res.json()
        })
        .catch(err => console.error(err))

    const permissionOptions = resPermission.data.map(permission => ({
        label: permission.name,
        value: permission.id
    }))


    return {
        props: {
            permissionOptions: permissionOptions,
        },
    }
}


const getUsersData = async (callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user?type=operator`, {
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

const getUserData = async (userId, callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}`, {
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
            callback(res.data)
        })
}


const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}


const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'username', text: 'Username'},
    {name: 'email', text: 'Email'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Operator({
                                 partnerOptions,
                                 permissionOptions,
                                 ...props
                             }) {
    const color = "light"

    const user = useContext(UserContext);

    const [users, setUsers] = useState([])
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

    useEffect(() => {
        if(modalCreateIsOpen || modalEditIsOpen)
            setError('')
    }, [modalCreateIsOpen, modalEditIsOpen])

    const [dataState, setDataState] = useState({
        username: '',
        email: '',
        password: '',
        permissions: [],
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    // const [isPasswordShow, setIsPasswordShow] = useState(false);

    useEffect(() => {
        updateUsersData()
    }, []);

    useEffect(() => {
        console.log(dataState)
    }, [dataState]);

    const updateUsersData = () => {
        getUsersData((data) => {
            setUsers(data)
        });
    }

    const openEditModal = (user) => {
        getUserData(user.id, (user) => {
            setDataState({
                id: user.id,
                username: user.username,
                email: user.email ?? '',
                password: user.password ?? '',
                permissions: user.permissions?.map(permission => permission.id),
            })

            console.log(dataState);
            setModalEditIsOpen(true)
            console.log(dataState)
        } )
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
        formData.append("username", dataState.username);
        formData.append("password", dataState.password);
        formData.append("email", dataState.email);
        dataState.permissions.forEach(item => {
            formData.append("permissions[]", item);
        })

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user`,{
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
                    updateUsersData()
                    console.log('success')
                    setModalCreateIsOpen(false)
                }else{
                    document.querySelector('div[type=modal]').scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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
        formData.append("username", dataState.username);
        if(dataState.password)
            formData.append("password", dataState.password);
        dataState.permissions.forEach(item => {
            formData.append("permissions[]", item);
        })


        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${dataState.id}`,{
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
                    updateUsersData()
                    console.log('success')
                    setModalEditIsOpen(false)
                }else{
                    document.querySelector('div[type=modal]').scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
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

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${id}`,{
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
                    updateUsersData()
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
                                        User Operator Data
                                    </h3>
                                    <div className="">
                                        {checkPermission(user, 'create user') &&
                                            <Button
                                                onClick={() => {
                                                    setModalCreateIsOpen(true)
                                                    setDataState({
                                                        username: '',
                                                        email: '',
                                                        password: '',
                                                        permissions : []
                                                    })
                                                }}
                                            >
                                                Create
                                            </Button>
                                        }
                                        {/* <Link href="/user/create">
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
                                rows={users}
                                setRows={setUsers}
                                onEditCallback={checkPermission(user, 'edit user')
                                    ? (item) =>  {
                                        openEditModal(item)
                                    }
                                    : undefined
                                }
                                onDeleteCallback={checkPermission(user, 'delete user')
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
                title="Create User"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
                    <InputGroups
                        name="username"
                        label="Username *"
                        placeholder="Username"
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />
                    <InputGroups
                        name="email"
                        label="Email"
                        type="email"
                        // defaultValue={dataState.email}
                        placeholder="User Mail"
                        onChange={handleChangeField}
                    />
                    <InputPasswordGroups
                        minLength="6"
                        name="password"
                        label="Password *"
                        // type={isPasswordShow ? "text" : "password"}
                        // defaultValue={dataState.email}
                        onChange={handleChangeField}
                        required
                    />
                    <CheckboxGroup
                        data={permissionOptions}
                        label="Privilege *"
                        name="permissions"
                        values={dataState.permissions}
                        // defaultValues={dataState.permissions}
                        onChange={e => {
                            // console.log(e.target.checked, e.target.value)
                            let newPermissions = []
                            if(e.target.checked){
                                newPermissions = [
                                    ...dataState.permissions,
                                    Number(e.target.value)
                                ]
                            }else{
                                newPermissions = [...dataState.permissions.filter(item => item !== Number(e.target.value))]
                            }

                            // console.log(newPermissions)
                            setDataState({
                                ...dataState,
                                permissions: newPermissions
                            })
                        }}
                        onCheckAll={(e) => {
                            console.log(e.target.checked)
                            setDataState({
                                ...dataState,
                                permissions : (e.target.checked)
                                    ? permissionOptions.map(item => item.value)
                                    : []
                            })
                        }}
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
                title="Edit User"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
                    <InputGroups
                        name="username"
                        label="Username *"
                        placeholder="Username"
                        defaultValue={dataState.username}
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />
                    <InputGroups
                        type="email"
                        name="email"
                        label="Email"
                        defaultValue={dataState.email}
                        placeholder="User Mail"
                        onChange={handleChangeField}
                    />
                    <InputPasswordGroups
                        minLength="6"
                        name="password"
                        label="Password *"
                        // type="password"
                        // defaultValue={dataState.password}
                        onChange={handleChangeField}
                    />
                    <CheckboxGroup
                        data={permissionOptions}
                        label="Privilege *"
                        name="permissions"
                        // defaultValues={dataState.permissions}
                        values={dataState.permissions}
                        onChange={e => {
                            // console.log(e.target.checked, e.target.value)
                            let newPermissions = []
                            if(e.target.checked){
                                newPermissions = [
                                    ...dataState.permissions,
                                    Number(e.target.value)
                                ]
                            }else{
                                newPermissions = [...dataState.permissions.filter(item => item !== Number(e.target.value))]
                            }

                            // console.log(newPermissions)
                            setDataState({
                                ...dataState,
                                permissions: newPermissions
                            })
                            console.log(dataState)
                        }}
                        onCheckAll={(e) => {
                            console.log(e.target.checked)
                            setDataState({
                                ...dataState,
                                permissions : (e.target.checked)
                                    ? permissionOptions.map(item => item.value)
                                    : []
                            })
                        }}
                    />
                    {/* } */}

                    <Button
                        type="submit"
                        disabled={isLoading}
                    >Submit</Button>

                </form>
            </RegularModal>
        </>
    );
}

Operator.layout = Admin;
