import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router, {useRouter} from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import CheckboxGroup from "../../../../../components/Input/CheckboxGroup";
import { collapseTextChangeRangesAcrossMultipleVersions } from "typescript";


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
    const router = useRouter()
    const idPromo  = router.query.id
    const idPartner  = router.query.id_partner
    const [promoDetail, setPromoDetail] = useState([])
    const [products, setProducts] = useState([]);
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
    const [toggle, setToggle] = useState(false);
    const [inputs, setInputs] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);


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
        fetchPromo()
        fetchProductVariant()    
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

    const handleToggle =  index => e => {
        setToggle({...toggle, [index]: e.value})
    }

    const fetchPromo = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo/${idPromo}`, {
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
                setPromoDetail(res.data)
            })
            .catch(err => console.error(err))
    }

    const fetchProductVariant = async () => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_varian_partner/${idPartner}`, {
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
                setProducts(res.data)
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

    const handleInputChange = (event, index) => {
        const values = [...inputs];
        if (event.target.name === 'potongan') {
            values[index][event.target.name] = event.target.value;
            values[index]['diskon'] = (event.target.value / values[index]['harga']) * 100;
        } else if (event.target.name === 'diskon') {
            values[index][event.target.name] = event.target.value;
            values[index]['potongan'] =
            values[index]['harga'] - (values[index]['harga'] * event.target.value) / 100;
        } else {
            values[index][event.target.name] = event.target.value;
        }
        setInputs(values);
    };
    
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

    const handleItemClick = (index, product) => {
        // menambahkan atau menghapus item dari daftar yang dipilih
        console.log(index, product)
        if (selectedItems.includes(product.id)) {
            setSelectedItems(selectedItems.filter(i => i !== product.id));

            const updatedItems = inputs.slice();            
            updatedItems.splice(selectedItems.indexOf(product.id), 1);
            setInputs(updatedItems);
        } else {
            setSelectedItems([...selectedItems, product.id]);
            setInputs([...inputs, { harga: product.price, potongan: 0, diskon: 0 }]);
        }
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
                                        New Discount Data
                                    </h3>
                                </div>
                            </div>
                        </div>
                        {!isLoading ?
                            <div className="relative w-full p-8">
                                <div className="flex justify-between">
                                    <div className="w-full">
                                        <InputGroups
                                            name="title"
                                            label="Promotion Name *"
                                            placeholder="Diskon kemerdekaan"
                                            defaultValue={promoDetail.title}
                                            onChange={handleChangeField}
                                            required
                                        />
                                    </div>
                                    <div className="w-full ml-3">
                                        <InputGroups
                                            name="start_date"
                                            label="Start Date *"
                                            type="datetime-local"
                                            defaultValue={promoDetail.start_date}
                                            onChange={handleChangeField}
                                            required
                                        />
                                    </div>
                                    <div className="w-full ml-3">
                                        <InputGroups
                                            name="end_date"
                                            label="End Date *"
                                            type="datetime-local"
                                            defaultValue={promoDetail.end_date}
                                            onChange={handleChangeField}
                                            required
                                        />
                                    </div>
                                </div>
                                <hr className="mb-3" />
                                {/* Projects table */}
                                <form>
                                    <div className=" relative rounded-xl overflow-auto">
                                        <div className="shadow-sm overflow-hidden my-8">
                                            <table className="border-collapse table-auto w-full text-sm ">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                    <tr className="text-left">
                                                        <th style={{ 'width': '5%' }}>No</th>
                                                        <th style={{ 'width': '5%' }}>Check</th>
                                                        <th style={{ 'width': '20%' }}>Product Info </th>
                                                        <th style={{ 'width': '10%' }}>Price</th>
                                                        <th style={{ 'width': '10%' }}>Promo Price</th>
                                                        <th style={{ 'width': '10%' }}>Discount (%)</th>
                                                        <th style={{ 'width': '10%' }}>Qty</th>
                                                        <th style={{ 'width': '10%' }}>Max Purchase</th>
                                                        <th style={{ 'width': '10%' }}>Highlight</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {products.map((valProducts, index) => {
                                                        return <tr>
                                                            <td className="py-4">{index + 1}</td>
                                                            <td>
                                                                <input type="checkbox" onClick={() => handleItemClick(index, valProducts)} checked={selectedItems.includes(valProducts.id)} />
                                                            </td>
                                                            <td className="py-2">
                                                                <div className="flex">
                                                                    <div style={{ 'width': '30%' }} >
                                                                        <img className="shadow object-cover rounded border-none h-20" style={{ 'width': '100px !important', 'height': '100px !important' }} src={valProducts.image_path} alt={valProducts.image_path} />
                                                                    </div>
                                                                    <div style={{ 'width': '70%' }} className="ml-2">
                                                                        <p className="block text-sm font-medium text-gray-700 mb-1" style={{ 'line-height': '1.5em', 'height': '3em', 'overflow': 'hidden', 'text-overflow': 'ellipsis' }}>
                                                                            {valProducts.title}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            Stock {valProducts.stock}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            SKU {valProducts.sku}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-4">
                                                                <td>Rp. {valProducts.price}</td>
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    disabled={!selectedItems.includes(valProducts.id)}
                                                                    placeholder="Rp. 50.000"
                                                                    type="number"
                                                                    name="potongan"
                                                                    onChange={(event) => handleInputChange(event, index)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    disabled={!selectedItems.includes(valProducts.id)}
                                                                    placeholder="50%"
                                                                    type="number"
                                                                    name="diskon"
                                                                    onChange={(event) => handleInputChange(event, index)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    disabled={!selectedItems.includes(valProducts.id)}
                                                                    name={`quantity_${index}`}
                                                                    placeholder="5"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    disabled={!selectedItems.includes(valProducts.id)}
                                                                    name={`max_purchase_${index}`}
                                                                    placeholder="10"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <SelectGroup
                                                                    disabled={!selectedItems.includes(valProducts.id)}
                                                                    options={optionHighlight}
                                                                    name={`status`}
                                                                    onChange={handleToggle(index)}
                                                                    required
                                                                />
                                                            </td>
                                                        </tr>

                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <hr className="mt-3" />
                                    <div className="flex mt-4">
                                        <Button>Save Draft</Button>
                                        <Button>Apply</Button>
                                    </div>
                                </form>
                                <form>
                                    <div className=" relative rounded-xl overflow-auto">
                                        <div className="shadow-sm overflow-hidden my-8">
                                            <table className="border-collapse table-auto w-full text-sm ">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                    <tr className="text-left">
                                                        <th style={{ 'width': '5%' }}>No</th>
                                                        <th style={{ 'width': '20%' }}>Product Info </th>
                                                        <th style={{ 'width': '10%' }}>Price</th>
                                                        <th style={{ 'width': '10%' }}>Promo Price</th>
                                                        <th style={{ 'width': '10%' }}>Discount (%)</th>
                                                        <th style={{ 'width': '10%' }}>Qty</th>
                                                        <th style={{ 'width': '10%' }}>Max Purchase</th>
                                                        <th style={{ 'width': '10%' }}>Highlight</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {inputs.map((input, index) => {
                                                        return <tr>
                                                            <td className="py-4">{index + 1}</td>
                                                            <td className="py-2">
                                                                <div className="flex">
                                                                    <div style={{ 'width': '30%' }} >
                                                                        {/* <img className="shadow object-cover rounded border-none h-20" style={{ 'width': '100px !important', 'height': '100px !important' }} src={valProducts.image_path} alt={valProducts.image_path} /> */}
                                                                    </div>
                                                                    <div style={{ 'width': '70%' }} className="ml-2">
                                                                        <p className="block text-sm font-medium text-gray-700 mb-1" style={{ 'line-height': '1.5em', 'height': '3em', 'overflow': 'hidden', 'text-overflow': 'ellipsis' }}>
                                                                            {/* {valProducts.title} */}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            {/* Stock {valProducts.stock} */}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            {/* SKU {valProducts.sku} */}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-4">
                                                                {/* <td>Rp. {valProducts.price}</td> */}
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    // disabled={!selectedItems.includes(valProducts.id)}
                                                                    placeholder="Rp. 50.000"
                                                                    type="number"
                                                                    name="potongan"
                                                                    value={ input.potongan }
                                                                    onChange={(event) => handleInputChange(event, index)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    // disabled={!selectedItems.includes(valProducts.id)}
                                                                    placeholder="50%"
                                                                    type="number"
                                                                    name="diskon"
                                                                    value={ input.diskon }
                                                                    onChange={(event) => handleInputChange(event, index)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    // disabled={!selectedItems.includes(valProducts.id)}
                                                                    name={`quantity_${index}`}
                                                                    placeholder="5"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    // disabled={!selectedItems.includes(valProducts.id)}
                                                                    name={`max_purchase_${index}`}
                                                                    placeholder="10"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <SelectGroup
                                                                    // disabled={!selectedItems.includes(valProducts.id)}
                                                                    options={optionHighlight}
                                                                    name={`status`}
                                                                    onChange={handleToggle(index)}
                                                                    required
                                                                />
                                                            </td>
                                                        </tr>

                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <hr className="mt-3" />
                                    <div className="flex mt-4">
                                        <Button>Save Draft</Button>
                                        <Button>Apply</Button>
                                    </div>
                                </form>
                            </div>
                            :
                            <div className="relative w-full p-8">
                                <div className="text-center">
                                    Loading...
                                </div>
                            </div>
                        }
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

                    {/*<SelectGroup*/}
                    {/*    label="Promo *"*/}
                    {/*    name="promo"*/}
                    {/*    options={promo}*/}
                    {/*    onChange={option => {*/}
                    {/*        setDataState({*/}
                    {/*            ...dataState,*/}
                    {/*            promo_id: option.value*/}
                    {/*        })*/}
                    {/*    }}*/}
                    {/*/>*/}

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
