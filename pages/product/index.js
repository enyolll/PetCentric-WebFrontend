import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, {parseCookies} from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import TextareaGroup from "../../components/Input/TextareaGroup";
import SelectGroup from "../../components/Input/SelectGroup";
import IconDropdown from "../../components/Dropdowns/IconDropdown";


const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}

const columnsTable = [
    {name: 'no', text: 'No.'},
    {
        name: 'title',
        text: 'Image',
        render: item => Images(item.product_galleries.find(item2 => (item2.is_default === 1)).image_url)
    },
    {name: 'title', text: 'Name', render: item => TitleProduct(item.title)},
    // {name: 'published_at', text: 'Published At', render: item => Published(item)},
    {name: 'product_category.name', text: 'Category'},
    {name: 'partner.partner_name', text: 'Partner'},
    {name: 'status', text: 'Status', render: item => Status(item)},
    // {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

const conditionOptions = [
    {label: "New", value: "new"}, {label: "Secondhand", value: "secondhand"}
]

const variantOptions = [
    {label: "Color", value: "color"}, {label: "Size", value: "size"}
]

const statusOptionForAdmin = [
    {label: "Draft", value: 0},
    {label: "Pending", value: 1},
    {label: "Approved", value: 2},
    {label: "Rejected", value: 3},
]

const statusOptionForPartner = [
    {label: "Draft", value: 0},
    {label: "Pending", value: 1},
]

export default function Product() {
    const color = "light"

    const user = useContext(UserContext)

    const [openTab, setOpenTab] = useState(1);
    const [dataState, setDataState] = useState([]);
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
    const [modalStatusIsOpen, setModaStatusIsOpen] = useState(false);
    const [products, setProducts] = useState([])
    const [productsActive, setProductsActive] = useState([])
    const [productsNonActive, setProductsNonActive] = useState([])
    const [productsWaitingApproval, setProductsWaitingApproval] = useState([])
    const [productsRejected, setProductsRejected] = useState([])
    const [categoryData, setCategoryData] = useState([]);
    const [partnerData, setPartnerData] = useState([]);
    const [keyVariantOptions, setKeyVariant] = useState([]);

    const checkPermission = (userContext, permissionName) => {
        return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
    }

    useEffect(() => {
        fetchProducts()
        fetchCategory()
        fetchPartners()
    }, []);


    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const openModalStatus = async (e, product) => {
        setDataState({
            id: product.id,
            title: product.title,
            status: product.status,
            descriptionReject: product.product_status.description
        })
        setModaStatusIsOpen(true)
    }

    const openEditModal = (product) => {
        const variantsTemp = []
        if (typeof product.variants !== 'object') {
            JSON.parse(product.variants).map((val, index) => {
                variantsTemp.push({value: val, label: val})
            })
        } else {
            product.variants.map((val, index) => {
                variantsTemp.push({value: val, label: val})
            })
        }
        setKeyVariant(variantsTemp)
        setDataState({
            id: product.id,
            title: product.title,
            description: product.description,
            product_category_id: product.product_category.id,
            variant1: product.variants.length === 0 ? '' : typeof product.variants !== 'object' ? JSON.parse(product.variants)[0] : product.variants[0],
            variant2: product.variants.length === 0 ? '' : typeof product.variants !== 'object' ? JSON.parse(product.variants)[1] : product.variants[1],
            condition: product.variants.length === 0 ? '' : typeof product.variants !== 'object' ? JSON.parse(product.detail)[0].value : product.detail[0].value,
            minimum: product.variants.length === 0 ? '' : typeof product.variants !== 'object' ? JSON.parse(product.detail)[1].value : product.detail[1].value,
            partner_id: product.partner.id,
        })
        setModalEditIsOpen(true)
    }

    const fetchPartners = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
            method: 'GET',
            headers: HEADER
        })
            .then(res => {
                if (res.status === 200) {
                    setIsLoading(false)
                    return res.json()
                } else {
                    console.log('not 200')
                }
            })
            .then(res => {
                const partners = []
                res.data.map((element, index) => {
                    partners.push({label: element.partner_name, value: element.id})
                })
                setPartnerData(partners)
            })
            .catch(err => console.error(err))
    }

    const fetchCategory = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category`, {
            method: 'GET',
            headers: HEADER
        })
            .then(res => {
                if (res.status === 200) {
                    setIsLoading(false)
                    return res.json()
                } else {
                    console.log('not 200')
                }
            })
            .then(res => {
                const categories = []
                res.data.map((element, index) => {
                    categories.push({label: element.name, value: element.id})
                })
                setCategoryData(categories)
            })
            .catch(err => console.error(err))
    }

    const fetchProducts = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`, {
            method: 'GET',
            headers: HEADER
        })
            .then(res => {
                if (res.status === 200) {
                    setIsLoading(false)
                    return res.json()
                } else {
                    console.log('not 200')
                }
            })
            .then(res => {
                const productActive = []
                const productNonActive = []
                const productWaitingApproval = []
                const productRejected = []

                // 0 draf
                // 1 pending
                // 3 approval
                // 4 reject
                res.data.forEach((item, index) => {
                    if (item.status === 0) {
                        productNonActive.push(item)
                    } else if (item.status === 1) {
                        productWaitingApproval.push(item)
                    } else if (item.status === 2) {
                        productActive.push(item)
                    } else {
                        productRejected.push(item)
                    }
                })

                const products = res.data.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))

                const productActiveIndex = productActive.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))

                const productNonActiveIndex = productNonActive.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))

                const productWaitingApprovalIndex = productWaitingApproval.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))

                const productRejectedIndex = productRejected.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))

                setProducts(products)
                console.log(products)
                setProductsActive(productActiveIndex)
                setProductsNonActive(productNonActiveIndex)
                setProductsWaitingApproval(productWaitingApprovalIndex)
                setProductsRejected(productRejectedIndex)
            })
            .catch(err => console.error(err))
    }


    const handlePublished = async (e, product) => {
        e.preventDefault()
        setIsLoading(true)
        setError('')
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${product.id}/publish-toggle`, {
            method: 'PUT',
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchProducts()
                    swal("Poof! Your product status has been update!", {
                        icon: "success",
                    });
                } else {
                    document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
                    setError(res.msg)
                    swal(res.msg, {
                        icon: "error",
                    });
                    if (res.code === 401) {
                        router.push('/auth/login')
                    }
                }
            })
            .finally(() => {
                setIsLoading(false)
            })
    }

    const handleSubmitStatus =  async (val, item) => {
        setIsLoading(true)
        setError('')

        var formData = new FormData();
        formData.append("_method", "PUT");
        formData.append("status", val === 'Approve' ? 2 : 3);
        formData.append("description", '');

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${item.id}/status`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchProducts()
                    swal("Poof! Your product status has been update!", {
                        icon: "success",
                    });
                } else {
                    document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
                    setError(res.msg)
                    swal(res.msg, {
                        icon: "error",
                    });
                    if (res.code === 401) {
                        router.push('/auth/login')
                    }
                }
            })
            .finally(() => {
                setIsLoading(false)
            })
    }

    const handleSubmitEdit = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        var formData = new FormData();
        formData.append("title", dataState.title);
        formData.append("description", dataState.description)
        formData.append("product_category_id", dataState.product_category_id)
        formData.append("partner_id", dataState.partner_id);
        formData.append(`variants[0]`, dataState.variant1)
        formData.append(`variants[1]`, dataState.variant2)
        formData.append("detail[0][key]", 'Condition')
        formData.append("detail[1][key]", 'Minimum Order')
        formData.append("detail[0][value]", dataState.condition)
        formData.append("detail[1][value]", dataState.minimum)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${dataState.id}`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchProducts()
                    setModalEditIsOpen(false)
                    swal("Poof! Your data has been update!", {
                        icon: "success",
                    });
                } else {
                    document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
                    setError(res.msg)
                    if (res.code === 401) {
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


    const handleDelete = async (id) => {

        const cookies = parseCookies()

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${id}`, {
            method: 'DELETE',
            headers: HEADER
        })
            .then(res => {
                if (res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if (res.code === 200) {
                    fetchProducts()
                } else {
                    setError(res.msg)
                    if (res.code === 401) {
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
                                        List Product
                                    </h3>
                                    <div className="">

                                        <Button
                                            onClick={() => router.push('/product/create')}
                                        >
                                            Create Product
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/*// Tabs*/}

                        <div className="flex flex-wrap">
                            <div className="w-full p-4">
                                <ul
                                    className="flex mb-0 list-none flex-wrap pt-3 pb-4 flex-row"
                                    role="tablist"
                                >
                                    <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                        <a
                                            className={
                                                "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                                                (openTab === 1
                                                    ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                                    : "text-blueGray-400 bg-white")
                                            }
                                            onClick={e => {
                                                e.preventDefault();
                                                setOpenTab(1);
                                            }}
                                            data-toggle="tab"
                                            href="#link1"
                                            role="tablist"
                                        >
                                            All Product ({products.length})
                                        </a>
                                    </li>
                                    <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                        <a
                                            className={
                                                "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                                                (openTab === 2
                                                    ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                                    : "text-blueGray-400 bg-white")
                                            }
                                            onClick={e => {
                                                e.preventDefault();
                                                setOpenTab(2);
                                            }}
                                            data-toggle="tab"
                                            href="#link2"
                                            role="tablist"
                                        >
                                            Active ({productsActive.length})
                                        </a>
                                    </li>
                                    <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                        <a
                                            className={
                                                "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                                                (openTab === 3
                                                    ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                                    : "text-blueGray-400 bg-white")
                                            }
                                            onClick={e => {
                                                e.preventDefault();
                                                setOpenTab(3);
                                            }}
                                            data-toggle="tab"
                                            href="#link3"
                                            role="tablist"
                                        >
                                            Non-Active ({productsNonActive.length})
                                        </a>
                                    </li>
                                    <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                        <a
                                            className={
                                                "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                                                (openTab === 4
                                                    ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                                    : "text-blueGray-400 bg-white")
                                            }
                                            onClick={e => {
                                                e.preventDefault();
                                                setOpenTab(4);
                                            }}
                                            data-toggle="tab"
                                            href="#link4"
                                            role="tablist"
                                        >
                                            Waiting Approval ({productsWaitingApproval.length})
                                        </a>
                                    </li>
                                    <li className="-mb-px mr-2 last:mr-0 flex-auto text-center">
                                        <a
                                            className={
                                                "text-xs font-bold uppercase px-5 py-3 rounded block leading-normal " +
                                                (openTab === 5
                                                    ? "text-blueGray-600 border-blueGray-600 border-b-2"
                                                    : "text-blueGray-400 bg-white")
                                            }
                                            onClick={e => {
                                                e.preventDefault();
                                                setOpenTab(5);
                                            }}
                                            data-toggle="tab"
                                            href="#link5"
                                            role="tablist"
                                        >
                                            Rejected ({productsRejected.length})
                                        </a>
                                    </li>
                                </ul>
                                <div
                                    className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-lg rounded">
                                    <div className="px-4 py-5 flex-auto">
                                        <div className="tab-content tab-space">
                                            <div className={openTab === 1 ? "block" : "hidden"} id="link1">
                                                <div className="relative w-full">
                                                    <Table
                                                        columns={columnsTable}
                                                        rows={products}
                                                        setRows={setProducts}
                                                        customClass={'pt-5'}
                                                        otherRawAction={item => [
                                                            <button
                                                                onClick={e => handlePublished(e, item)}
                                                                className={`text-xs font-semibold inline-block py-1 uppercase rounded uppercase last:mr-0 mr-3 ${item.published_at === null ?
                                                                    'text-blueGray-600 bg-blueGray-200  px-2' :
                                                                    'text-emerald-600 bg-emerald-200  px-3'}
                                                                    `}>{
                                                                item.published_at === null ?
                                                                    'NACTIVE' :
                                                                    'ACTIVE'
                                                            }</button>,
                                                            <button
                                                                onClick={e => router.push(`/product/detail/${item.id}/variants`)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-circle-info"></i>
                                                            </button>,
                                                            // <button
                                                            //     onClick={e => openEditModal(item)}
                                                            //     className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            // >
                                                            //     <i className="fas fa-edit"></i>
                                                            // </button>,
                                                            <button
                                                                onClick={e => handleDeleteConfirmation(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-trash"></i></button>,
                                                            <button
                                                                onClick={e => openModalStatus(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto `}
                                                            ><i className="fas fa-ellipsis-vertical"></i></button>,
                                                            <IconDropdown
                                                                icon="fas fa-ellipsis-vertical"
                                                                list={['Approve', 'Reject']}
                                                                onClick={e => handleSubmitStatus(e, item)}
                                                            />
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                            <div className={openTab === 2 ? "block" : "hidden"} id="link2">
                                                <div className="relative w-full">
                                                    <Table
                                                        columns={columnsTable}
                                                        rows={productsActive}
                                                        setRows={setProductsActive}
                                                        customClass={'pt-5'}
                                                        otherRawAction={item => [
                                                            <button
                                                                onClick={e => handlePublished(e, item)}
                                                                className={`text-xs font-semibold inline-block py-1 uppercase rounded uppercase last:mr-0 mr-3 ${item.published_at === null ?
                                                                    'text-blueGray-600 bg-blueGray-200  px-2' :
                                                                    'text-emerald-600 bg-emerald-200  px-3'}
                                                                    `}>{
                                                                item.published_at === null ?
                                                                    'NACTIVE' :
                                                                    'ACTIVE'
                                                            }</button>,
                                                            <button
                                                                onClick={e => router.push(`/product/detail/${item.id}/variants`)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-circle-info"></i>
                                                            </button>,
                                                            // <button
                                                            //     onClick={e => openEditModal(item)}
                                                            //     className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            // >
                                                            //     <i className="fas fa-edit"></i>
                                                            // </button>,
                                                            <button
                                                                onClick={e => handleDeleteConfirmation(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-trash"></i></button>,
                                                            <button
                                                                onClick={e => openModalStatus(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto `}
                                                            ><i className="fas fa-ellipsis-vertical"></i></button>,
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                            <div className={openTab === 3 ? "block" : "hidden"} id="link3">
                                                <div className="relative w-full">
                                                    <Table
                                                        columns={columnsTable}
                                                        rows={productsNonActive}
                                                        setRows={setProductsNonActive}
                                                        customClass={'pt-5'}
                                                        otherRawAction={item => [
                                                            <button
                                                                onClick={e => handlePublished(e, item)}
                                                                className={`text-xs font-semibold inline-block py-1 uppercase rounded uppercase last:mr-0 mr-3 ${item.published_at === null ?
                                                                    'text-blueGray-600 bg-blueGray-200  px-2' :
                                                                    'text-emerald-600 bg-emerald-200  px-3'}
                                                                    `}>{
                                                                item.published_at === null ?
                                                                    'NACTIVE' :
                                                                    'ACTIVE'
                                                            }</button>,
                                                            <button
                                                                onClick={e => router.push(`/product/detail/${item.id}/variants`)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-circle-info"></i>
                                                            </button>,
                                                            // <button
                                                            //     onClick={e => openEditModal(item)}
                                                            //     className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            // >
                                                            //     <i className="fas fa-edit"></i>
                                                            // </button>,
                                                            <button
                                                                onClick={e => handleDeleteConfirmation(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-trash"></i></button>,
                                                            <button
                                                                onClick={e => openModalStatus(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto `}
                                                            ><i className="fas fa-ellipsis-vertical"></i></button>,
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                            <div className={openTab === 4 ? "block" : "hidden"} id="link4">
                                                <div className="relative w-full">
                                                    <Table
                                                        columns={columnsTable}
                                                        rows={productsWaitingApproval}
                                                        setRows={setProductsWaitingApproval}
                                                        customClass={'pt-5'}
                                                        otherRawAction={item => [
                                                            <button
                                                                onClick={e => handlePublished(e, item)}
                                                                className={`text-xs font-semibold inline-block py-1 uppercase rounded uppercase last:mr-0 mr-3 ${item.published_at === null ?
                                                                    'text-blueGray-600 bg-blueGray-200  px-2' :
                                                                    'text-emerald-600 bg-emerald-200  px-3'}
                                                                    `}>{
                                                                item.published_at === null ?
                                                                    'NACTIVE' :
                                                                    'ACTIVE'
                                                            }</button>,
                                                            <button
                                                                onClick={e => router.push(`/product/detail/${item.id}/variants`)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-circle-info"></i>
                                                            </button>,
                                                            // <button
                                                            //     onClick={e => openEditModal(item)}
                                                            //     className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            // >
                                                            //     <i className="fas fa-edit"></i>
                                                            // </button>,
                                                            <button
                                                                onClick={e => handleDeleteConfirmation(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-trash"></i></button>,
                                                            <button
                                                                onClick={e => openModalStatus(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto `}
                                                            ><i className="fas fa-ellipsis-vertical"></i></button>,
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                            <div className={openTab === 5 ? "block" : "hidden"} id="link5">
                                                <div className="relative w-full">
                                                    <Table
                                                        columns={columnsTable}
                                                        rows={productsRejected}
                                                        setRows={setProductsRejected}
                                                        customClass={'pt-5'}
                                                        otherRawAction={item => [
                                                            <button
                                                                onClick={e => handlePublished(e, item)}
                                                                className={`text-xs font-semibold inline-block py-1 uppercase rounded uppercase last:mr-0 mr-3 ${item.published_at === null ?
                                                                    'text-blueGray-600 bg-blueGray-200  px-2' :
                                                                    'text-emerald-600 bg-emerald-200  px-3'}
                                                                    `}>{
                                                                item.published_at === null ?
                                                                    'NACTIVE' :
                                                                    'ACTIVE'
                                                            }</button>,
                                                            <button
                                                                onClick={e => router.push(`/product/detail/${item.id}/variants`)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-circle-info"></i>
                                                            </button>,
                                                            // <button
                                                            //     onClick={e => openEditModal(item)}
                                                            //     className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            // >
                                                            //     <i className="fas fa-edit"></i>
                                                            // </button>,
                                                            <button
                                                                onClick={e => handleDeleteConfirmation(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                            >
                                                                <i className="fas fa-trash"></i></button>,
                                                            <button
                                                                onClick={e => openModalStatus(e, item)}
                                                                className={`text-sm uppercase px-2 py-1 rounded shadow  mr-1 my-auto `}
                                                            ><i className="fas fa-ellipsis-vertical"></i></button>,
                                                        ]}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/*End Tabs*/}
                        {/* status modal */}
                        <RegularModal
                            isOpen={modalStatusIsOpen}
                            setIsOpen={setModaStatusIsOpen}
                            title="Change Status Product"
                        >
                            <div className="text-center text-red-500">
                                {error && (<span>{error}</span>)}
                            </div>
                            <form autoComplete="off" onSubmit={handleSubmitStatus}>

                                <h6 className="text-lg font-normal leading-normal mt-0 mb-2 text-blueGray-800 mb-4">
                                    {dataState.title}
                                </h6>

                                <SelectGroup
                                    label="Update Status Product *"
                                    name="statusProduct"
                                    defaultValue={statusOptionForAdmin.find(statusProduct => statusProduct.value === dataState?.status)}
                                    options={(user?.partner?.id) ? statusOptionForPartner : statusOptionForAdmin}
                                    onChange={option => {
                                        setDataState({
                                            ...dataState,
                                            status: option.value
                                        })
                                    }}
                                    required
                                />

                                {
                                    dataState?.status === 3 ?
                                        <InputGroups
                                            name="descriptionReject"
                                            label="Reason Rejected"
                                            defaultValue={dataState.descriptionReject}
                                            placeholder="For example, because the product contains sara"
                                            onChange={handleChangeField}
                                            required
                                            autoFocus
                                        />
                                        : ''
                                }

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
                            title="Edit Product"
                        >
                            <div className="text-center text-red-500">
                                {error && (<span>{error}</span>)}
                            </div>
                            <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
                                <InputGroups
                                    name="title"
                                    label="Title Product"
                                    defaultValue={dataState.title}
                                    placeholder="Title Product"
                                    onChange={handleChangeField}
                                    required
                                    autoFocus
                                />

                                <SelectGroup
                                    label="Category *"
                                    name="category_id"
                                    defaultValue={categoryData.find(category => category.value === dataState?.product_category_id)}
                                    options={categoryData}
                                    onChange={option => {
                                        setDataState({
                                            ...dataState,
                                            product_category_id: option.value
                                        })
                                    }}
                                    required
                                />

                                <SelectGroup
                                    label="Condition *"
                                    name="condition"
                                    defaultValue={conditionOptions.find(condition => condition.value === dataState?.condition)}
                                    options={conditionOptions}
                                    onChange={option => {
                                        setDataState({
                                            ...dataState,
                                            condition: option.value
                                        })
                                    }}
                                    required
                                />

                                <TextareaGroup
                                    label="Description *"
                                    defaultValue={dataState.description}
                                    name="description"
                                    onChange={handleChangeField}
                                    rows="10"
                                    placeholder={'Royal Canin Kitten in Gravy Makanan Anak Kucing Wet 3x85gr\n' +
                                        '\n' +
                                        'IMMUNE SYSTEM SUPPORT\n' +
                                        'Helps support the 2nd age kitten’s natural defences by maintaining health.\n' +
                                        '\n' +
                                        'EASY CHEWING\n' +
                                        'Small chunks in gravy.\n' +
                                        '\n' +
                                        'INSTINCTIVELY PREFERRED\n' +
                                        'Formulated to match the optimal Macro Nutritional Profile instinctively preferred by kittens.\n\n'}
                                    required
                                />
                                {
                                    dataState.variant1 !== '' ?
                                        <div>
                                            <SelectGroup
                                                label="Variant 1 *"
                                                name="variant1"
                                                defaultValue={variantOptions.find(variant => variant.value === dataState?.variant1)}
                                                options={variantOptions}
                                                onChange={option => {
                                                    setDataState({
                                                        ...dataState,
                                                        variant1: option.value
                                                    })
                                                }}
                                                isDisabled
                                                required
                                            />

                                            {
                                                dataState?.variant2 !== undefined ?
                                                    <SelectGroup
                                                        label="Variant 2 *"
                                                        name="variant2"
                                                        defaultValue={variantOptions.find(variant => variant.value === dataState?.variant2)}
                                                        options={variantOptions}
                                                        onChange={option => {
                                                            setDataState({
                                                                ...dataState,
                                                                variant2: option.value
                                                            })
                                                        }}
                                                        isDisabled
                                                        required
                                                    />
                                                    :
                                                    ''
                                            }
                                        </div>
                                        : ''
                                }


                                <InputGroups
                                    name="minimum"
                                    label="Minimum Order"
                                    defaultValue={dataState.minimum}
                                    placeholder="Minimum Order"
                                    onChange={handleChangeField}
                                    required
                                    autoFocus
                                />


                                {!(user?.partner?.id) &&
                                    <SelectGroup
                                        label="Partner*"
                                        options={partnerData}
                                        name={`partner_id`}
                                        defaultValue={partnerData.find(partner => partner.value === dataState?.partner_id)}
                                        onChange={option => {
                                            setDataState({
                                                ...dataState,
                                                partner_id: option.value
                                            })
                                        }}
                                        required
                                    />
                                }

                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                >Submit</Button>

                            </form>
                        </RegularModal>
                    </div>
                </div>
            </div>
        </>
    );
}

function Images(props) {
    return <img
        src={props}
        className="shadow object-cover rounded h-10 w-10 border-none"
        alt={props}/>
        ;
}

function TitleProduct(props) {
    return <div style={{maxWidth: '200px', whiteSpace: 'pre-wrap'}}>
    {
        props
    }
  </div>;
}

function Published(props) {
    return <span
        className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded uppercase last:mr-0 mr-1 ${props.published_at === null ?
            'text-blueGray-600 bg-blueGray-200' :
            'text-emerald-600 bg-emerald-200'}
          `}>{
        props.published_at === null ?
            'UNPUBLISHED' :
            'PUBLISHED'
    }
  </span>;
}

function Status(props) {
    return <span
        className={`text-xs font-semibold inline-block rounded  last:mr-0 mr-1 ${props.status === 0 ?
            'text-blueGray-600' :
            props.status === 1 ?
                'text-orange-500' :
                props.status === 2 ?
                    'text-emerald-500' :
                    props.status === 3 ?
                        'text-red-500' :
                        ''} 
                  `}>{
        props.status === 0 ?
            'Draft' :
            props.status === 1 ?
                'Pending' :
                props.status === 2 ?
                    'Approved' :
                    props.status === 3 ?
                        'Rejected' :
                        ''
    }
  </span>;
}

Product.layout = Admin;
