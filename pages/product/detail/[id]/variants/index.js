import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, {parseCookies} from "nookies";
import router, {useRouter} from "next/router";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";


const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}

const tableVariants = [
    {name: 'no', text: 'No.'},
    {name: `product_gallery?.image_url`, text: 'Image', render: item => Images(item.product_gallery?.image_url)},
    {name: 'attribute1', text: 'variant 1'},
    {name: `attribute2`, text: 'Variant 2'},
    {name: 'sku', text: 'SKU'},
    {name: 'price', text: 'Price'},
    {name: 'stock', text: 'Stock'},
    {name: 'weight', text: 'Weight'},
    {name: 'is_default', text: 'Is Main', render: item => IsDefault(item)},
    {name: 'is_active', text: 'Is Active', render: item => Status(item)},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

const tableGallery = [
    {name: 'no', text: 'No.'},
    {name: `image_url`, text: 'Image', render: item => Images(item.image_url)},
    {name: 'is_default', text: 'Is Main', render: item => IsDefault(item)},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

const activeOptions = [
    {label: "Active", value: 1},
    {label: "Nonactive", value: 0},
]

const isDefaultOptions = [
    {label: "Yes", value: 1},
    {label: "No", value: 0},
]

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

export default function ProductDetail() {
    const color = "light"

    const user = useContext(UserContext)
    const router = useRouter()
    const idProduct = router.query.id

    const [dataState, setDataState] = useState([])
    const [detailProduct, setDetailProduct] = useState([])
    const [variants, setVariants] = useState([])
    const [imageGallery, setImageGallery] = useState([])
    const [modalEditVariantIsOpen, setModalEditVariantIsOpen] = useState(false)
    const [modalCreateVariantIsOpen, setModalCreateVariantIsOpen] = useState(false)
    const [modalCreateGalleryIsOpen, setModalCreateGalleryIsOpen] = useState(false)
    const [imageList, setImageList] = useState(['img1','img2', 'img3', 'img4', 'img5', 'img6'])
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        fetchDetailProducts()
    }, [])

    const fetchDetailProducts = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}`, {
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
                const addedIndexVariants = res.data.product_variants.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))
                const addedIndexGallery = res.data.product_galleries.map((item, index) => ({
                    ...item,
                    no: index + 1,
                }))
                setDetailProduct({
                    title: res.data.title,
                    description: res.data.description,
                    category: res.data.product_category.name,
                    partner: res.data.partner.partner_name,
                    publishedAt: res.data.published_at,
                    status: res.data.product_status.status,
                    statusDesc: res.data.product_status?.description ?? '',
                })
                setVariants(addedIndexVariants)
                setImageGallery(addedIndexGallery)
            })
            .catch(err => console.error(err))
    }

    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const openEditVariantModal = (variant) => {
        setDataState({
            id: variant.id,
            attribute1: variant.attribute1,
            attribute2: variant.attribute2,
            sku: variant.sku,
            price: variant.price,
            stock: variant.stock,
            weight: variant.weight,
            is_default: variant.is_default,
            is_active: variant.is_active,
            file: variant.product_gallery,
        })
        setModalEditVariantIsOpen(true)
    }

    const handleSubmitCreateGallery = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const { files } = e.target


        const formData = new FormData();
        formData.append("file", files[0])
        formData.append("is_default", 0)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/gallery`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchDetailProducts()
                    setModalCreateGalleryIsOpen(false)
                    swal("Poof! Your data has been created!", {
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

    const handleSubmitCreateVariant = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("attribute1", dataState.attribute1)
        formData.append("attribute2", dataState.attribute2 === '' ? '' : dataState.attribute2)
        formData.append("sku", dataState.sku)
        formData.append("price", dataState.price)
        formData.append("stock", dataState.stock)
        formData.append("weight", dataState.weight)
        formData.append("is_default", dataState.is_default)
        formData.append("is_active", dataState.is_active)
        formData.append("file", dataState?.file ?? '')

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/variant`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchDetailProducts()
                    setModalCreateVariantIsOpen(false)
                    swal("Poof! Your data has been created!", {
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

    const handleSubmitEditVariant = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("_method", 'PUT')
        formData.append("attribute1", dataState.attribute1)
        formData.append("attribute2", dataState.attribute2 === '' ? '' : dataState.attribute2)
        formData.append("sku", dataState.sku)
        formData.append("price", dataState.price)
        formData.append("stock", dataState.stock)
        formData.append("weight", dataState.weight)
        formData.append("is_default", dataState.is_default)
        formData.append("is_active", dataState.is_active)
        if (dataState.file !== null) {
            formData.append("file", dataState.file)
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/variant/${dataState.id}`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchDetailProducts()
                    setModalEditVariantIsOpen(false)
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

    const handleDeleteVariant = async (idVariant) => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/variant/${idVariant}`, {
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
                    fetchDetailProducts()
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

    const handleDeleteGallery = async (idGallery) => {
        console.log("Hallo")
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/gallery/${idGallery}`, {
            method: 'DELETE',
            headers: HEADER
        })
            .then(res => {
                if (res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                console.log("Hallo")
                if (res.code === 200) {
                    fetchDetailProducts()
                } else {
                    setError(res.msg)
                    console.log(res.msg)
                    if (res.code === 401) {
                        router.push('/auth/login')
                    }
                }
            })
            .finally(() => {
                setIsLoading(false)
            })
    }


    const handleVariantDeleteConfirmation = (idVariant) => {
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
                        await handleDeleteVariant(idVariant)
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

    const handleGalleryDeleteConfirmation = (idGallery) => {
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
                        await handleDeleteGallery(idGallery)
                        swal("Poof! Your data has been deleted!", {
                            icon: "success",
                        });
                    } catch (error) {
                        swal("Oops! Something wrong with our server!", {
                            icon: "warning",
                        });
                    }
                } else {
                    swal("Your data is safe!");
                }
            });
    }

    const handleChangeImageProduct = e => {
        const { name, files } = e.target

        setImageGallery({
            ...imageGallery,
            [name] : {
                file: files[0], objectUrl: window.URL.createObjectURL(files[0])
            }
        })
    }

    return (
        <>
            <div>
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
                                            className="font-semibold text-lg text-blueGray-700"
                                        >
                                            Photo Product
                                        </h3>
                                    </div>
                                </div>
                            </div>
                            {
                                detailProduct.length !== 0 ?
                                    <div className="relative w-full">
                                        <hr/>
                                        <div className="p-4">
                                            <div className="grid grid-cols-6 gap-6 border border-solid rounded-md p-3 mt-2">
                                                {
                                                    imageList.map((item, indexImg) => {
                                                        return <div className="shadow border p-2 rounded">
                                                            {
                                                                imageGallery[indexImg]?.image_url
                                                                    ?
                                                                    <div>
                                                                        <div className="flex justify-between mb-3">
                                                                            <button
                                                                                onClick={e => handleGalleryDeleteConfirmation(imageGallery[indexImg]?.id)}
                                                                                className={`text-sm text-red-500 px-2 py-1 rounded shadow my-auto `}
                                                                            >
                                                                                <i className="fas fa-trash"></i> Delete Photos {indexImg+1}
                                                                            </button>
                                                                        </div>
                                                                        <label htmlFor={`group_images[${indexImg}][file]`}>
                                                                            <img  src={imageGallery[indexImg]?.image_url} className="w-full object-cover rounded h-30"/>
                                                                        </label>
                                                                        <div className="flex justify-between mt-3">
                                                                            <div>
                                                                                <p>{ imageGallery[indexImg]?.is_default === 1 ? 'Main Photo' : '' }</p>
                                                                            </div>
                                                                            <div>
                                                                                {
                                                                                    imageGallery[indexImg]?.is_default === 1 ?
                                                                                        <button
                                                                                            className={`text-sm text-white bg-emerald-500 uppercase px-2 py-1 rounded my-auto `}
                                                                                        >
                                                                                            <i className="fas fa-check"></i>
                                                                                        </button>
                                                                                        :
                                                                                        <button
                                                                                            className={`text-sm text-white bg-blueGray-400 uppercase px-2 py-1 rounded my-auto `}
                                                                                        >
                                                                                            <i className="fas fa-check"></i>
                                                                                        </button>
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    :
                                                                    <div>
                                                                        <label
                                                                            htmlFor={`group_images[${indexImg}][file]`}>
                                                                            <div className="flex justify-center mb-3">
                                                                                <p
                                                                                    className={`text-sm text-white bg-emerald-500 px-2 py-1 rounded shadow my-auto `}
                                                                                >
                                                                                    <i className="fas fa-camera"></i> Add Photos
                                                                                </p>
                                                                            </div>
                                                                            <div
                                                                                className="box-content border-dashed border-2 w-full border-sky-500 rounded h-50 grid place-items-center text-center">
                                                                                <div className="fa fa-image"></div>
                                                                                {indexImg + 1 === 1 ? 'Main Photos' : <p>Click here to <br/> add a photos {indexImg+1}</p>}
                                                                            </div>
                                                                        </label>
                                                                        <input id={`group_images[${indexImg}][file]`} type="file" name={`${indexImg}`} hidden onChange={handleSubmitCreateGallery} />
                                                                    </div>
                                                            }
                                                        </div>
                                                    })
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    :
                                    <div className="rounded-t mb-0 px-4 py-3 border-0">
                                        <div className="flex flex-wrap items-center">
                                            <div className="relative w-full px-4 max-w-full flex justify-between">
                                                <h3
                                                    className="font-semibold text-lg text-blueGray-700"
                                                >
                                                    Loading...
                                                </h3>
                                            </div>
                                        </div>
                                    </div>
                            }
                        </div>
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
                                            className="font-semibold text-lg text-blueGray-700"
                                        >
                                            Detail Product
                                        </h3>
                                    </div>
                                </div>
                            </div>
                            {
                                detailProduct.length !== 0 ?
                                    <div className="relative w-full">
                                        <hr/>
                                        <div className="p-8">
                                            <table className="table-responsive w-full">
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Title
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        <h6 className="text-md font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                            {detailProduct.title}
                                                        </h6>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Partner
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        <h6 className="text-md font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                            {detailProduct.partner}
                                                        </h6>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Category
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        <h6 className="text-md font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                            {detailProduct.category}
                                                        </h6>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Description
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        <h6 className="text-md font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                            {detailProduct.description}
                                                        </h6>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Published At
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        <h6 className="text-md font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                            {detailProduct.publishedAt === null ? 'Product not yet published' : detailProduct.publishedAt}
                                                        </h6>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{'width': '10%'}}>
                                                        <h6 className="text-md font-semibold leading-normal mt-0 mb-2 text-blueGray-800">
                                                            Status Product
                                                        </h6>
                                                    </td>
                                                    <td style={{'width': '90%'}}>
                                                        {
                                                            StatusProduct(detailProduct.status)
                                                        }
                                                        <h6 className="text-sm font-normal leading-normal mt-0 mb-2 text-blueGray-500">
                                                            {detailProduct.status == 3 ? detailProduct.statusDesc : ''}
                                                        </h6>
                                                    </td>
                                                </tr>
                                            </table>
                                        </div>
                                    </div>
                                    :
                                    <div className="rounded-t mb-0 px-4 py-3 border-0">
                                        <div className="flex flex-wrap items-center">
                                            <div className="relative w-full px-4 max-w-full flex justify-between">
                                                <h3
                                                    className="font-semibold text-lg text-blueGray-700"
                                                >
                                                    Loading...
                                                </h3>
                                            </div>
                                        </div>
                                    </div>
                            }
                        </div>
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
                                            List Variants
                                        </h3>
                                        <div className="">
                                            <Button
                                                onClick={() => setModalCreateVariantIsOpen(true)}
                                            >
                                                Create Variants
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative w-full">

                                <hr/>
                                <Table
                                    columns={tableVariants}
                                    rows={variants}
                                    customClass={'pt-5'}
                                    setRows={setVariants}
                                    onDeleteCallback={(itemId) => handleVariantDeleteConfirmation(itemId)}
                                    onEditCallback={(item) => openEditVariantModal(item)}
                                />
                            </div>

                        </div>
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
                                            List Gallery
                                        </h3>
                                        <div className="">
                                            <Button
                                                onClick={() => setModalCreateGalleryIsOpen(true)}

                                            >
                                                Create Gallery
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="relative w-full">
                                <hr/>
                                <Table
                                    columns={tableGallery}
                                    customClass={'pt-5'}
                                    rows={imageGallery}
                                    setRows={setImageGallery}
                                    onDeleteCallback={(itemId) => handleGalleryDeleteConfirmation(itemId)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* create variant modal */}
                    <RegularModal
                        isOpen={modalCreateGalleryIsOpen}
                        setIsOpen={setModalCreateGalleryIsOpen}
                        title="Create Variant"
                    >
                        <div className="text-center text-red-500">
                            {error && (<span>{error}</span>)}
                        </div>
                        <form autoComplete="off" onSubmit={handleSubmitCreateGallery}>

                            <InputGroups
                                name="file"
                                label="Photos"
                                type="file"
                                placeholder="File"
                                onChange={(e) => {
                                    setDataState({
                                        ...dataState,
                                        file: e.target.files[0]
                                    })
                                }}
                                autoFocus
                            />

                            <SelectGroup
                                label="Is Main *"
                                name="is_default"
                                options={isDefaultOptions}
                                onChange={option => {
                                    setDataState({
                                        ...dataState,
                                        is_default: option.value
                                    })
                                }}
                                required
                            />

                            <Button
                                type="submit"
                                disabled={isLoading}
                            >Submit</Button>

                        </form>
                    </RegularModal>

                    {/* create variant modal */}
                    <RegularModal
                        isOpen={modalCreateVariantIsOpen}
                        setIsOpen={setModalCreateVariantIsOpen}
                        title="Create Variant"
                    >
                        <div className="text-center text-red-500">
                            {error && (<span>{error}</span>)}
                        </div>
                        <form autoComplete="off" onSubmit={handleSubmitCreateVariant}>
                            <InputGroups
                                name="attribute1"
                                label="Variant 1"
                                placeholder="Variant 1"
                                maxLength="15"
                                onChange={handleChangeField}
                                autoFocus
                            />

                            <InputGroups
                                name="attribute2"
                                label="Variant 2"
                                maxLength="15"
                                placeholder="Variant 2"
                                onChange={handleChangeField}
                                autoFocus
                            />

                            <InputGroups
                                name="sku"
                                label="SKU"
                                placeholder="SKU"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="price"
                                label="Price"
                                type="number"
                                placeholder="Price"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="stock"
                                label="Stock"
                                type="number"
                                placeholder="Stock"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />


                            <InputGroups
                                name="weight"
                                label="Weight"
                                type="number"
                                placeholder="Weight"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="file"
                                label="Photos"
                                type="file"
                                placeholder="File"
                                onChange={(e) => {
                                    setDataState({
                                        ...dataState,
                                        file: e.target.files[0]
                                    })
                                }}
                                autoFocus
                            />

                            <SelectGroup
                                label="Is Main *"
                                name="is_default"
                                options={isDefaultOptions}
                                onChange={option => {
                                    setDataState({
                                        ...dataState,
                                        is_default: option.value
                                    })
                                }}
                                required
                            />

                            <SelectGroup
                                label="Is Active *"
                                name="is_active"
                                options={activeOptions}
                                onChange={option => {
                                    setDataState({
                                        ...dataState,
                                        is_active: option.value
                                    })
                                }}
                                required
                            />

                            <Button
                                type="submit"
                                disabled={isLoading}
                            >Submit</Button>

                        </form>
                    </RegularModal>

                    {/* edit variant modal */}
                    <RegularModal
                        isOpen={modalEditVariantIsOpen}
                        setIsOpen={setModalEditVariantIsOpen}
                        title="Edit Variant"
                    >
                        <div className="text-center text-red-500">
                            {error && (<span>{error}</span>)}
                        </div>
                        <form autoComplete="off" onSubmit={handleSubmitEditVariant}>
                            <InputGroups
                                name="attribute1"
                                label="Variant 1"
                                defaultValue={dataState.attribute1}
                                placeholder="Variant 1"
                                onChange={handleChangeField}
                                autoFocus
                            />

                            {
                                dataState.attribute2 !== null ?
                                    <InputGroups
                                        name="attribute2"
                                        label="Variant 2"
                                        defaultValue={dataState.attribute2}
                                        placeholder="Variant 2"
                                        onChange={handleChangeField}
                                        autoFocus
                                    />
                                    :
                                    ''

                            }

                            <InputGroups
                                name="sku"
                                label="SKU"
                                defaultValue={dataState.sku}
                                placeholder="SKU"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="price"
                                label="Price"
                                type="number"
                                defaultValue={dataState.price}
                                placeholder="Price"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="stock"
                                label="Stock"
                                type="number"
                                defaultValue={dataState.stock}
                                placeholder="Stock"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />


                            <InputGroups
                                name="weight"
                                label="Weight"
                                type="number"
                                defaultValue={dataState.weight}
                                placeholder="Weight"
                                onChange={handleChangeField}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="file"
                                label="Photos"
                                type="file"
                                defaultValue={dataState.file}
                                placeholder="File"
                                onChange={(e) => {
                                    setDataState({
                                        ...dataState,
                                        file: e.target.files[0]
                                    })
                                }}
                                autoFocus
                            />

                            <SelectGroup
                                label="Is Main *"
                                name="is_default"
                                defaultValue={isDefaultOptions.find(option => option.value === dataState?.is_default)}
                                options={isDefaultOptions}
                                onChange={option => {
                                    setDataState({
                                        ...dataState,
                                        is_default: option.value
                                    })
                                }}
                                required
                            />

                            <SelectGroup
                                label="Is Active *"
                                name="is_active"
                                defaultValue={activeOptions.find(activeOption => activeOption.value === dataState?.is_active)}
                                options={activeOptions}
                                onChange={option => {
                                    setDataState({
                                        ...dataState,
                                        is_active: option.value
                                    })
                                }}
                                required
                            />

                            <Button
                                type="submit"
                                disabled={isLoading}
                            >Submit</Button>

                        </form>
                    </RegularModal>
                </div>
            </div>
        </>
    );
}

function Images(image_url = null) {
    return image_url != null ? <img
            src={image_url}
            className="shadow object-cover rounded h-10 w-10 border-none"
            alt={image_url}/>
        : <i>No Image</i>
}


function Status(props) {
    return <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded uppercase last:mr-0 mr-1 ${
        props.is_active === 0 ?
            'text-white-500 bg-red-500' :
            props.is_active === 1 ?
                'text-white-500 bg-emerald-500' :
                ''} 
                  `}>{
        props.is_active === 0 ?
            'Nonactive' :
            props.is_active === 1 ?
                'Active' :
                ''
    }
  </span>;
}

function IsDefault(props) {
    return <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded uppercase last:mr-0 mr-1 ${
        props.is_default === 0 ?
            'text-blueGray-600 bg-blueGray-200' :
            props.is_default === 1 ?
                'text-white-500 bg-emerald-500' :
                ''} 
                  `}>{
        props.is_default === 0 ?
            'Not Main' :
            props.is_default === 1 ?
                'Main' :
                ''
    }
  </span>;
}

function StatusProduct(props) {
    return <span
        className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded uppercase last:mr-0 mr-1 ${props === 0 ?
            'text-blueGray-600 bg-blueGray-200' :
            props === 1 ?
                'text-orange-600 bg-orange-200' :
                props === 2 ?
                    'text-emerald-600 bg-emerald-200' :
                    props === 3 ?
                        'text-red-600 bg-red-200' :
                        ''} 
                  `}>{
        props === 0 ?
            'Draft' :
            props === 1 ?
                'Pending' :
                props === 2 ?
                    'Approved' :
                    props === 3 ?
                        'Rejected' :
                        ''
    }
  </span>;
}

ProductDetail.layout = Admin;