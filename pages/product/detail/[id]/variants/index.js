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
import TextareaGroup from "../../../../../components/Input/TextareaGroup";
import CreatableSelect from "react-select/creatable";


const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}

const activeOptions = [
    {label: "Active", value: 1},
    {label: "Nonactive", value: 0},
]

const isDefaultOptions = [
    {label: "Yes", value: 1},
    {label: "No", value: 0},
]

const conditionOptions = [
    {label: "New", value: "new"}, {label: "Secondhand", value: "secondhand"}
]

const variantData = [
    { label: "Color", value: "color"},
    {label: "Size", value: "size"}
]

const components = {
    DropdownIndicator: null
}

const createOption = label => ({
    label,
    value: label
})

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

export default function ProductDetail() {
    const color = "light"

    const user = useContext(UserContext)
    const router = useRouter()
    const idProduct = router.query.id

    const [dataState, setDataState] = useState([])
    const [dataDetail, setDataDetail] = useState([])
    const [detailProduct, setDetailProduct] = useState([])
    const [variants, setVariants] = useState([])
    const [variants1, setKeyVariant1] = useState('')
    const [variants2, setKeyVariant2] = useState('')
    const [imageGallery, setImageGallery] = useState([])
    const [modalEditVariantIsOpen, setModalEditVariantIsOpen] = useState(false)
    const [modalCreateVariantIsOpen, setModalCreateVariantIsOpen] = useState(false)
    const [modalCreateGalleryIsOpen, setModalCreateGalleryIsOpen] = useState(false)
    const [imageList, setImageList] = useState(['img1','img2', 'img3', 'img4', 'img5', 'img6'])

    const [partnerData, setPartnerData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);

    const [selectedValueVariantOne, setValueVariantOne] = useState([])
    const [inputValueOne, setinputValueOne] = useState("")

    const [selectedValueVariantTwo, setValueVariantTwo] = useState([])
    const [inputValueTwo, setinputValueTwo] = useState("")


    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        fetchCategory()
        fetchPartners()
        fetchDetailProducts()
    }, [])

    const tableVariants = [
        {name: 'no', text: 'No.'},
        {name: `product_gallery?.image_url`, text: 'Image', render: item => Images(item.product_gallery?.image_url)},
        {name: 'attribute1', text: variants1},
        {name: `attribute2`, text: variants2 ? variants2 : ''},
        {name: 'sku', text: 'SKU'},
        {name: 'price', text: 'Price'},
        {name: 'stock', text: 'Stock'},
        {name: 'weight', text: 'Weight'},
        {name: 'is_default', text: 'Is Main', render: item => IsDefault(item)},
        {name: 'is_active', text: 'Is Active', render: item => Status(item)},
        {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
    ]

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
                setDetailProduct(res.data)
                setDataDetail({
                    id: res.data.id,
                    title: res.data.title,
                    category_id: res.data.product_category_id,
                    condition: res.data.detail[0].value,
                    minimum: res.data.detail[1].value,
                    partner_id: res.data.partner_id,
                    description: res.data.description,
                    variant1: res.data.variants.variant1,
                    variant2: res.data.variants.variant2,
                })
                setVariants(addedIndexVariants)
                setKeyVariant1(res.data.variants?.variant1)
                setKeyVariant2(res.data.variants?.variant2)
                setImageGallery(addedIndexGallery)
                setValueVariantOne({label: res.data.variants.variant1, value: res.data.variants.variant1})
                setValueVariantTwo({label: res.data.variants.variant2, value: res.data.variants.variant2})

            })
            .catch(err => console.error(err))
    }

    const handleChange = e => {
        setDataDetail({
            ...dataDetail,
            [e.target.name]: e.target.value
        })
    }

    const handleChangeVariant = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }


    const openEditVariantModal = (index, variant) => {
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
        })
        setModalEditVariantIsOpen(true)
    }

    const handleSubmitEditVariant = async e => {
        e.preventDefault()

        const index = variants.findIndex(variant => variant.id === dataState.id);

        const newData = [...variants]
        newData[index] = dataState

        setVariants(newData)
        setDataState('')
        setModalEditVariantIsOpen(false)
    }

    const handleSubmitCreateVariant = async e => {
        e.preventDefault()

        setVariants([...variants, dataState])
        setModalCreateVariantIsOpen(false)

        // setIsLoading(true)
        // setError('')
        //
        // const formData = new FormData();
        // formData.append("attribute1", dataState.attribute1)
        // formData.append("attribute2", dataState.attribute2 === '' ? '' : dataState.attribute2)
        // formData.append("sku", dataState.sku)
        // formData.append("price", dataState.price)
        // formData.append("stock", dataState.stock)
        // formData.append("weight", dataState.weight)
        // formData.append("is_default", dataState.is_default)
        // formData.append("is_active", dataState.is_active)
        // formData.append("file", dataState?.file ?? '')
        //
        // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/variant`, {
        //     method: 'POST',
        //     body: formData,
        //     headers: HEADER
        // })
        //     .then(res => res.json())
        //     .then(res => {
        //         if (res.code === 200) {
        //             fetchDetailProducts()
        //             setModalCreateVariantIsOpen(false)
        //             swal("Poof! Your data has been created!", {
        //                 icon: "success",
        //             });
        //         } else {
        //             document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
        //             setError(res.msg)
        //             if (res.code === 401) {
        //                 router.push('/auth/login')
        //             }
        //         }
        //     })
        //     .finally(() => {
        //         setIsLoading(false)
        //     })
    }

    const handleDeleteVariant = async (idVariant) => {
        const newVariants = variants.filter(variant => variant.id !== idVariant);
        setVariants(newVariants);
    }


    const handleKeyDownOne = event => {
        if (!inputValueOne) return
        switch (event.key) {
            case "Enter":
            case "Tab":
                setValueVariantOne(prev => createOption(inputValueOne))
                setDataDetail({
                    ...dataDetail,
                    variant1: inputValueOne,
                })
                setinputValueOne("")
                event.preventDefault()
        }
    }

    const handleKeyDownTwo = event => {
        if (!inputValueTwo) return
        switch (event.key) {
            case "Enter":
            case "Tab":
                setValueVariantTwo(prev => createOption(inputValueTwo))
                setDataDetail({
                    ...dataDetail,
                    variant2: inputValueTwo,
                })
                setinputValueTwo("")
                event.preventDefault()
        }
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

    const handleIsDefaultGallery = async (id) => {

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("_method", 'PUT')

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/gallery/${id}/set-default`, {
            method: 'PUT',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    fetchDetailProducts()
                    setModalCreateGalleryIsOpen(false)
                    swal("Poof! Your gallery has been default!", {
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

    const changeStatus = (status) => {
        setDataDetail({
                ...dataDetail,
                status: status,
            }
        )
        console.log(status)
    }

    const handleSubmitEditProduct = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        var formData = new FormData();
        formData.append("title", dataDetail.title);
        formData.append("description", dataDetail.description)
        formData.append("product_category_id", dataDetail.category_id)
        formData.append("partner_id", dataDetail.partner_id);
        formData.append(`variants[0]`, selectedValueVariantOne.value === null ? '' : selectedValueVariantOne.value)
        formData.append(`variants[1]`, selectedValueVariantTwo.value === null ? '' : selectedValueVariantTwo.value)
        formData.append("detail[0][key]", 'Condition')
        formData.append("detail[1][key]", 'Minimum Order')
        formData.append("detail[0][value]", dataDetail.condition)
        formData.append("detail[1][value]", dataDetail.minimum)
        formData.append("status", dataDetail.status)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${dataDetail.id}`, {
            method: 'POST',
            body: formData,
            headers: HEADER
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    swal("Poof! Your data has been update!", {
                        icon: "success",
                    });
                    router.push('/product')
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

    const handleDeleteGallery = async (idGallery) => {
        console.log("Hallo")
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/gallery/${idGallery}`, {
            method: 'DELETE',
            headers: HEADER
        })
            .then(res => {
                setMessage(res.msg)
                if (res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                console.log("Hallo")
                if (res.code === 200) {
                    fetchDetailProducts()
                } else {
                    setMessage(res.msg)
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
                        swal("Oops! Can't Delete variant gallery, please edit from variant edit page!", {
                            icon: "warning",
                        });
                    }
                } else {
                    swal("Your data is safe!");
                }
            });
    }

    return (
        <>
            <div>
                <div className="flex flex-wrap mt-4">
                    <form className="w-full mb-12 px-4" autoComplete="off" onSubmit={handleSubmitEditProduct}>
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
                                                                                        <p
                                                                                            className={`text-sm text-white bg-emerald-500 uppercase px-2 py-1 rounded my-auto `}
                                                                                        >
                                                                                            <i className="fas fa-check"></i>
                                                                                        </p>
                                                                                        :
                                                                                        <button
                                                                                            onClick={e => handleIsDefaultGallery(imageGallery[indexImg]?.id)}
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
                                                                        <label htmlFor={`group_images[${indexImg}][file]`}>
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
                                "relative flex flex-col min-w-0 break-words w-full shadow-lg rounded " +
                                (color === "light" ? "bg-white" : "bg-blueGray-700 text-white")
                            }
                        >
                            {
                                detailProduct.length !== 0 ?
                                    <form className="relative w-full">
                                        <hr/>
                                        <div className="p-4 pb-6 bg-white shadow-md rounded">
                                            <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                                Product Information
                                            </h6>
                                            <div>
                                                <InputGroups
                                                    name="title"
                                                    label="Product Name *"
                                                    defaultValue={dataDetail.title}
                                                    placeholder="Example: Royal Canin, Whiskas"
                                                    required
                                                    onChange={handleChange}
                                                />
                                                <SelectGroup
                                                    label="Category *"
                                                    name="category_id"
                                                    defaultValue={categoryData.find(category => category.value === dataDetail?.category_id)}
                                                    options={categoryData}
                                                    onChange={option => {
                                                        setDataDetail({
                                                            ...dataDetail,
                                                            category_id: option.value
                                                        })
                                                    }}
                                                    required
                                                />

                                                <SelectGroup
                                                    label="Condition *"
                                                    name="condition"
                                                    defaultValue={conditionOptions.find(condition => condition.value === dataDetail?.condition)}
                                                    options={conditionOptions}
                                                    onChange={option => {
                                                        setDataDetail({
                                                            ...dataDetail,
                                                            condition: option.value
                                                        })
                                                    }}
                                                    required
                                                />

                                                {!(user?.partner?.id) &&
                                                    <SelectGroup
                                                        label="Partner*"
                                                        // options={partnerData}
                                                        name={`partner_id`}
                                                        defaultValue={partnerData.find(partner => partner.value === dataDetail?.partner_id)}
                                                        options={partnerData}
                                                        onChange={option => {
                                                            setDataDetail({
                                                                ...dataDetail,
                                                                partner_id: option.value
                                                            })
                                                        }}
                                                        required
                                                    />
                                                }
                                                <TextareaGroup
                                                    label="Description *"
                                                    name="description"
                                                    defaultValue={dataDetail.description}
                                                    // onChange={handleChange}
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
                                                <InputGroups
                                                    name="minimum"
                                                    label="Minimum Order *"
                                                    defaultValue={dataDetail.minimum}
                                                    placeholder="Example: 1"
                                                    type="number"
                                                    required
                                                    onChange={handleChange}
                                                />



                                                <div className="grid grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                                            Key Variant 1
                                                        </label>
                                                        <CreatableSelect
                                                            className="mb-3"
                                                            components={components}
                                                            inputValue={inputValueOne}
                                                            isClearable
                                                            menuIsOpen={false}
                                                            onChange={newValue => setValueVariantOne(newValue)}
                                                            onInputChange={newValue => setinputValueOne(newValue)}
                                                            onKeyDown={handleKeyDownOne}
                                                            placeholder="Type variant and press enter..."
                                                            value={selectedValueVariantOne}
                                                        />
                                                    </div>
                                                    {/*<SelectGroup*/}
                                                    {/*    label="Type Variant 1 *"*/}
                                                    {/*    name="variant1"*/}
                                                    {/*    defaultValue={variantData.find(variant => variant.value === dataDetail?.variant1)}*/}
                                                    {/*    options={variantData}*/}
                                                    {/*    onChange={option => {*/}
                                                    {/*        setDataDetail({*/}
                                                    {/*            ...dataDetail,*/}
                                                    {/*            variant1: option.value*/}
                                                    {/*        })*/}
                                                    {/*    }}*/}
                                                    {/*    required*/}
                                                    {/*/>*/}

                                                    {
                                                        dataDetail.variant2 ?
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                    Key Variant 2
                                                                </label>
                                                                <CreatableSelect
                                                                    className="mb-3"
                                                                    components={components}
                                                                    inputValue={inputValueTwo}
                                                                    isClearable
                                                                    menuIsOpen={false}
                                                                    onChange={newValue => setValueVariantTwo(newValue)}
                                                                    onInputChange={newValue => setinputValueTwo(newValue)}
                                                                    onKeyDown={handleKeyDownTwo}
                                                                    placeholder="Type variant and press enter..."
                                                                    value={selectedValueVariantTwo}
                                                                />
                                                            </div>
                                                            : ''

                                                    }

                                                </div>
                                            </div>
                                        </div>
                                    </form>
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
                                <div className=" relative rounded-xl overflow-auto p-5">
                                    <div className="shadow-sm overflow-hidden my-8">
                                        <table className="border-collapse table-auto w-full text-sm ">
                                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr className="text-left">
                                                <th style={{ width: "5%" }}>No</th>
                                                <th style={{ width: "15%" }}>Image</th>
                                                <th style={{ width: "15%" }}>{variants1}</th>
                                                <th style={{ width: "15%" }}>{variants2 === null ? '' : variants2 }</th>
                                                <th style={{ width: "10%" }}>SKU</th>
                                                <th style={{ width: "10%" }}>Stock</th>
                                                <th style={{ width: "20%" }}>Price</th>
                                                <th style={{ width: "20%" }}>Action</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {variants.map((valProducts, index) => {
                                                return (
                                                    <tr>
                                                        <td className="py-4">{index + 1}</td>
                                                        <td className="py-2">
                                                            <img
                                                                className="shadow object-cover rounded border-none h-10"
                                                                src={valProducts.product_gallery?.image_url}
                                                            />
                                                        </td>
                                                        <td className="py-4">
                                                            <td>{valProducts.attribute1}</td>
                                                        </td>
                                                        <td className="py-4">
                                                            <td>{valProducts.attribute2}</td>
                                                        </td>
                                                        <td className="py-4">
                                                            <td>{valProducts.sku}</td>
                                                        </td>
                                                        <td className="py-4">
                                                            <td>{valProducts.stock}</td>
                                                        </td>
                                                        <td className="py-4">
                                                            <td>
                                                                Rp.{" "}
                                                                {valProducts.price.toLocaleString("id-ID")}
                                                            </td>
                                                        </td>
                                                        <td className="py-4">
                                                            <td>
                                                                <div className="flex">
                                                                    <button
                                                                        onClick={e => handleVariantDeleteConfirmation(valProducts.id)}
                                                                        className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                                    >
                                                                        <i className="fas fa-trash"></i>
                                                                    </button>
                                                                    <button
                                                                        onClick={e => openEditVariantModal(index, valProducts)}
                                                                        className={`text-sm uppercase px-2 py-1 rounded shadow  mr-3 my-auto `}
                                                                    >
                                                                        <i className="fas fa-edit"></i>
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/*<Table*/}
                                {/*    columns={tableVariants}*/}
                                {/*    rows={variants}*/}
                                {/*    customClass={'pt-5'}*/}
                                {/*    setRows={setVariants}*/}
                                {/*    onDeleteCallback={(itemId) => handleVariantDeleteConfirmation(itemId)}*/}
                                {/*    onEditCallback={(item) => openEditVariantModal(item)}*/}
                                {/*/>*/}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Button type="submit" onClick={() => changeStatus(0)}>
                                Update as Draft
                            </Button>
                            <Button type="submit" onClick={() => changeStatus(1)}>
                                Update Request Approval
                            </Button>
                        </div>
                    </form>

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
                                onChange={handleChangeVariant}
                                autoFocus
                            />

                            {
                                dataDetail.variant2 ?
                                    <InputGroups
                                        name="attribute2"
                                        label="Variant 2"
                                        maxLength="15"
                                        placeholder="Variant 2"
                                        onChange={handleChangeVariant}
                                        autoFocus
                                    />
                                    :
                                    ''
                            }


                            <InputGroups
                                name="sku"
                                label="SKU"
                                placeholder="SKU"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="price"
                                label="Price"
                                type="number"
                                placeholder="Price"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="stock"
                                label="Stock"
                                type="number"
                                placeholder="Stock"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />


                            <InputGroups
                                name="weight"
                                label="Weight"
                                type="number"
                                placeholder="Weight"
                                onChange={handleChangeVariant}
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
                                label={`Variant ${dataDetail.variant1}`}
                                defaultValue={dataState.attribute1}
                                placeholder="Variant 1"
                                onChange={handleChangeVariant}
                                autoFocus
                            />
                            {
                                dataState.attribute2 !== null ?
                                    <InputGroups
                                        name="attribute2"
                                        label={`Variant ${dataDetail.variant2}`}
                                        defaultValue={dataState.attribute2}
                                        placeholder="Variant 2"
                                        onChange={handleChangeVariant}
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
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="price"
                                label="Price"
                                type="number"
                                defaultValue={dataState.price}
                                placeholder="Price"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="stock"
                                label="Stock"
                                type="number"
                                defaultValue={dataState.stock}
                                placeholder="Stock"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />


                            <InputGroups
                                name="weight"
                                label="Weight"
                                type="number"
                                defaultValue={dataState.weight}
                                placeholder="Weight"
                                onChange={handleChangeVariant}
                                required
                                autoFocus
                            />

                            <InputGroups
                                name="file"
                                label="Change Photos"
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