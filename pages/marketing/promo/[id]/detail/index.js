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
    const [dataState, setDataState] = useState({
        is_highlight: '',
    });
    const [promoDetail, setPromoDetail] = useState([])
    const [products, setProducts] = useState([]);
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
    const [toggle, setToggle] = useState(false);
    const [inputs, setInputs] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [errorInput, setErrorInput] = useState([]);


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

    const handleInputChange = (event, index, price) => {
        const values = [...inputs];

        if (event.target.name === 'potongan') {
            if (event.target.value > price) {
                setErrorInput({...errorInput, [index]: 'The promo price cannot exceed the price!'});
            } else {
                setErrorInput([]);
                values[index][event.target.name] = event.target.value;
                values[index]['diskon'] = (event.target.value / values[index]['harga']) * 100;
            }
        } else if (event.target.name === 'diskon') {
            if (event.target.value > 100) {
                setErrorInput({...errorInput, [index]: 'Max discount 100%!'});
            } else {
                setErrorInput([]);
                values[index][event.target.name] = event.target.value;
                values[index]['potongan'] = values[index]['harga'] - (values[index]['harga'] * event.target.value) / 100;
            }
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
        if (selectedItems.includes(product.id)) {
            setSelectedItems(selectedItems.filter(i => i !== product.id));

            const indexInputs = inputs.slice();            
            indexInputs.splice(selectedItems.indexOf(product.id), 1);
            setInputs(indexInputs);
        } else {
            setSelectedItems([...selectedItems, product.id]);
            setInputs([...inputs, { variant: product, harga: product.price, potongan: '', diskon: '' }]);
        }
    }

    const handleSubmit = async e => {
        e.preventDefault()

        var formData = new FormData()
        formData.append(`promo_id`, idPromo);
        inputs.map((input, index) => { 
            formData.append(`group_products[${index}][product_id]`, input.variant.product_id);
            formData.append(`group_products[${index}][discount]`, input.diskon);
            formData.append(`group_products[${index}][quantity]`,  dataState[`quantity_${index}`]);
            formData.append(`group_products[${index}][max_purchase]`, dataState[`max_purchase_${index}`]);
            formData.append(`group_products[${index}][is_highlight]`, toggle[index]);
        })
        // setIsLoading(true)
        console.log(e)

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promo_has_product`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    swal("Poof! Promo Product data successfully saved!", {
                        icon: "success",
                    });
                    router.push('/marketing/promo')
                }else{
                    swal("Oops! " + res.msg, {
                        icon: "warning",
                    });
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
                                    <div className=" relative rounded-xl overflow-auto">
                                        <div className="shadow-sm overflow-hidden my-8">
                                            <table className="border-collapse table-auto w-full text-sm ">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                    <tr className="text-left">
                                                        <th style={{ 'width': '5%' }}>No</th>
                                                        <th style={{ 'width': '10%' }}>Check Promo</th>
                                                        <th style={{ 'width': '15%' }}>Image</th>
                                                        <th style={{ 'width': '40%' }}>Title</th>
                                                        <th style={{ 'width': '10%' }}>SKU</th>
                                                        <th style={{ 'width': '10%' }}>Stock</th>
                                                        <th style={{ 'width': '10%' }}>Price</th>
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
                                                                <img className="shadow object-cover rounded border-none h-24" style={{ 'width': '200px !important', 'height': '400px !important' }} src={valProducts.image_path} alt={valProducts.image_path} />
                                                            </td>
                                                            <td className="py-4">
                                                                <td>{ valProducts.title }</td>
                                                            </td>
                                                            <td className="py-4">
                                                                <td>{ valProducts.sku }</td>
                                                            </td>
                                                            <td className="py-4">
                                                                <td>{ valProducts.stock }</td>
                                                            </td>
                                                            <td className="py-4">
                                                                <td>Rp. { valProducts.price.toLocaleString('id-ID') }</td>
                                                            </td>
                                                        </tr>
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                <hr className="mt-5 mb-5" style={{'border': '1px solid black'}} />
                                <hr className="mt-5 mb-5" style={{'border': '1px solid black'}} />
                                <form autoComplete="off" onSubmit={handleSubmit}>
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
                                                    {inputs.map((selectedVariant, index) => {
                                                        return <tr>
                                                            <td className="py-4">{index + 1}</td>
                                                            <td className="py-2">
                                                                <div className="flex">
                                                                    <div style={{ 'width': '30%' }} >
                                                                        <img className="shadow object-cover rounded border-none h-20" style={{ 'width': '100px !important', 'height': '100px !important' }} src={selectedVariant.variant.image_path} alt={selectedVariant.variant.image_path} />
                                                                    </div>
                                                                    <div style={{ 'width': '70%' }} className="ml-2">
                                                                        <p className="block text-sm font-medium text-gray-700 mb-1" style={{ 'line-height': '1.5em', 'height': '3em', 'overflow': 'hidden', 'text-overflow': 'ellipsis' }}>
                                                                            {selectedVariant.variant.title}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            Stock {selectedVariant.variant.stock}
                                                                        </p>
                                                                        <p className="block text-sm text-gray-700 mb-1">
                                                                            SKU {selectedVariant.variant.sku}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="py-4">
                                                                <td>Rp. { selectedVariant.variant.price.toLocaleString('id-ID') }</td>
                                                            </td>
                                                            <td className="py-4">
                                                                <div>
                                                                    <div className="font-normal leading-normal" style={{ 'color': 'red', "font-size": '10px'}}>
                                                                            { errorInput[index] }
                                                                    </div>
                                                                </div>
                                                                <InputGroups
                                                                    placeholder="Rp. 50.000"
                                                                    type="number"
                                                                    name="potongan"
                                                                    value={ selectedVariant.potongan.toLocaleString('id-ID') }
                                                                    onChange={(event) => handleInputChange(event, index, selectedVariant.variant.price)}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <div>
                                                                    <div className="font-normal leading-normal" style={{ 'color': 'red', "font-size": '10px'}}>
                                                                            { errorInput[index] }
                                                                    </div>
                                                                </div>
                                                                <InputGroups
                                                                    placeholder="50%"
                                                                    type="number"
                                                                    name="diskon"
                                                                    value={ Math.floor(selectedVariant.diskon) }
                                                                    onChange={(event) => handleInputChange(event, index, selectedVariant.variant.price)}
                                                                    required
                                                                />
                                                                {/* <p className="bg-blueGray-600 border-0 mr-3 block z-50 font-normal leading-normal text-sm max-w-xs text-left no-underline break-words rounded-lg">{errorInput[index]}</p> */}
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    name={`quantity_${index}`}
                                                                    placeholder="5"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <InputGroups
                                                                    name={`max_purchase_${index}`}
                                                                    placeholder="10"
                                                                    onChange={handleChangeField}
                                                                    required
                                                                />
                                                            </td>
                                                            <td className="py-4">
                                                                <SelectGroup
                                                                    name={`is_highlight_${index}`}
                                                                    options={optionHighlight}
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
                                        <Button type="submit">Save Draft</Button>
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
