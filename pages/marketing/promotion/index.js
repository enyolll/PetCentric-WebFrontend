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

const optionHighlight = [
    { label: "Yes", value: '1'},
    { label: "No", value: '0'},
];

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'product.title', text: 'Product Title'},
    {name: 'discount', text: 'Discount (%)'},
    {name: 'quantity', text: 'Quantity'},
    {name: 'max_purchase', text: 'Max Purchase'},
    {name: 'is_highlight', text: 'Is Highlight'},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

export default function MarketingPromotion() {
    const color = "light"

    const user = useContext(UserContext)
    const [promotionProducts, setPromotionProduct] = useState([])
    const [promo, setPromo] = useState([])
    const [products, setProducts] = useState([]);
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);

    const [dataState, setDataState] = useState({
        promo_id: '',
        product_id: '',
        discount: '',
        quantity: '',
        max_purchase: '',
        is_highlight: '',
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchProducts()
        // fetchPromo()
        // fetchPromotionProducts()
    }, []);


    useEffect(() => {
        if(modalCreateIsOpen || modalEditIsOpen)
            setError('')
    }, [modalCreateIsOpen, modalEditIsOpen])


    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }


    const fetchProducts = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`, {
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
                const products = []
                res.data.map((element, index) => {
                    products.push({ label: element.title, value: element.id })
                })
                setProducts(products)
            })
            .catch(err => console.error(err))
    }

    const fetchPromo = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo`, {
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
                const promo = []
                res.data.map((element, index) => {
                    promo.push({ label: element.title, value: element.id })
                })
                setPromo(promo)
            })
            .catch(err => console.error(err))
    }

    const fetchPromotionProducts = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo_has_product`, {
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
                setPromotionProduct(addedIndex)
            })
    }

    const handleSubmitCreate = async e  => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const formData = new FormData();
        formData.append("promo_id", dataState.promo_id);
        formData.append("group_products[0][product_id]", dataState.product_id);
        formData.append("group_products[0][discount]", dataState.discount);
        formData.append("group_products[0][quantity]", dataState.quantity);
        formData.append("group_products[0][max_purchase]", dataState.max_purchase);
        formData.append("group_products[0][is_highlight]", dataState.is_highlight);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo_has_product`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    fetchPromotionProducts()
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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_promo/${id}`,{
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
                    fetchPromotionProducts()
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
                                        Marketing Ads Data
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
                                rows={promotionProducts}
                                setRows={setPromotionProduct}
                                onDeleteCallback={checkPermission(user, 'delete promotion products')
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
                title="Create Marketing Promotion"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">

                    <SelectGroup
                        label="Promo *"
                        name="promo"
                        options={promo}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                promo_id: option.value
                            })
                        }}
                    />

                    <SelectGroup
                        label="Product *"
                        name="product"
                        options={products}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                product_id: option.value
                            })
                        }}
                    />

                    <InputGroups
                        name="discount"
                        label="Discount *"
                        placeholder="10%"
                        type="number"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="quantity"
                        label="Quantity *"
                        placeholder="12"
                        type="number"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="max_purchase"
                        label="Max Purchase *"
                        placeholder="10"
                        type="number"
                        onChange={handleChangeField}
                        required
                    />

                    <SelectGroup
                        label="Is Highlight *"
                        name="is_highlight"
                        options={optionHighlight}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                is_highlight: option.value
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

MarketingPromotion.layout = Admin;
