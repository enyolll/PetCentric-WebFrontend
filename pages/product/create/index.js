import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import swal from 'sweetalert'
import TextareaGroup from "../../../components/Input/TextareaGroup";
import UserContext from "contexts/UserContext";
import CreatableSelect from "react-select/creatable"
import Switch from "react-switch";



const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}

const components = {
    DropdownIndicator: null
}

const createOption = label => ({
    label,
    value: label
})

export async function getServerSideProps(ctx) {
    const cookies = nookies.get(ctx)

    const resVariant = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/variant`, {
        method: 'GET',
        headers: {
            accept: 'application/json',
            authorization: 'Bearer ' + cookies.token,
        },

    })
        .then(res => {
            console.log(res.status)
            return res.json()
        })
        .catch(err => console.error(err))

    const variantsOption = resVariant.data.map(variant => ({
        label: variant.title,
        value: variant.title
    }))

    return {
        props: {
            variantsOptions: variantsOption,
        },
    }
}

export default function AddProduct( {
                                        variantsOptions,
                                        ...props
                                    }) {
    const color = "light"

    const user = useContext(UserContext);

    const [isImgVariant, setImgVariant] = useState(false)
    const [isTableVariant, setTableVariant] = useState(false)
    const [listVariants, setListVariants] = useState([])
    const [imageProduct, setImageProduct] = useState([])
    const [imageList, setImageList] = useState(['img1','img2', 'img3', 'img4', 'img5', 'img6'])
    const [selectedKeyVariantOne, setKeyVariantOne] = useState([])
    const [selectedKeyVariantTwo, setKeyVariantTwo] = useState([])
    const [selectedValueVariantOne, setValueVariantOne] = useState([])
    const [selectedValueVariantTwo, setValueVariantTwo] = useState([])
    const [imageVariant, setImageVariant] = useState([]);
    const [isLoading, setIsLoading] = useState([]);

    const [partnerData, setPartnerData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [dataState, setDataState] = useState([]);

    const [selectData, setSelectData] = useState({
        product_category_id: '',
        condition: '',
        key_variant_one: '',
        key_variant_two: '',
        partner_id: '',
        status_product: '',
        variant1: '',
        variant2: '',
    });

    const [variantCartesian, setVariantCartesian] = useState([]);
    const [variantNonCartesian, setNonVariantCartesian] = useState([]);
    const [showTableCartesian, setShowTableCartesian] = useState(false);
    const [showTableNonCartesian, setShowNonTableCartesian] = useState(false);
    const [inputValueOne, setinputValueOne] = useState("")
    const [inputValueTwo, setInputValueTwo] = useState("")
    const [toggle, setToggle] = useState(false);

    useEffect(() => {
        fetchPartners()
        fetchCategory()
        setValueVariantTwo([])
    }, []);

    // Array Carterius
    useEffect(() => {
        if (listVariants.length === 2){
            const result = productCartesian(selectedValueVariantOne, selectedValueVariantTwo)
            setVariantCartesian(result)
        } else {
            // non cartesian
            const result = nonProductCartesian(selectedValueVariantOne)
            setNonVariantCartesian(result)
        }
    }, [
        listVariants,
        selectedValueVariantOne,
        selectedValueVariantTwo,
        selectedKeyVariantOne,
        selectedKeyVariantTwo,
        imageVariant
    ]);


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

    const fetchCategory = async () => {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product_category`, {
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
                const categories = []
                res.data.map((element, index) => {
                    categories.push({ label: element.name, value: element.id })
                })
                setCategoryData(categories)
            })
            .catch(err => console.error(err))
    }

    const addImageVariant = () => {
        setImgVariant(!isImgVariant)
        setImageVariant([])
        const result = productCartesian(selectedValueVariantOne, selectedValueVariantTwo)
    }

    const addVariants = () => {
        if(listVariants.length < 2){
            setNonVariantCartesian([])
            setVariantCartesian([])
            setKeyVariantTwo([])
            setListVariants(current => [...current, ''])
        }
        setVariantCartesian([])
    }

    const productCartesian = (arrayOne, arrayTwo) => {
        const arrayCartesian = []
        arrayOne.map((element, index) => {
            arrayTwo.map((elemetj, indexj) => {
                arrayCartesian.push({value1: arrayOne[index].value, image: imageVariant[index] ?? '', value2: arrayTwo[indexj].value})
            })
        })
        return arrayCartesian
    }

    const nonProductCartesian = (arrayOne) => {
        const arrayNonCartesian = []
        arrayOne.map((element, index) => {
            arrayNonCartesian.push({value: arrayOne[index].value, image: imageVariant[index] ?? '',})
        })
        return arrayNonCartesian
    }

    const deleteAllVariant = () => {
        setTableVariant(false)
        setImgVariant(false)
        setListVariants([])
        setImageVariant([])
        setKeyVariantOne([])
        setValueVariantOne([])
        setVariantCartesian([])
        setNonVariantCartesian([])
        setShowTableCartesian(false)
        setShowNonTableCartesian(false)
        setKeyVariantTwo([])
        setValueVariantTwo([])
        setVariantCartesian([])
        setNonVariantCartesian([])
        setShowTableCartesian(false)
        setShowNonTableCartesian(false)
        setListVariants([])
    }

    const deleteVariant = (val) => {
        if (listVariants.length === 1) {
            setTableVariant(false)
            setImgVariant(false)
            setListVariants([])
            setImageVariant([])
            setKeyVariantOne([])
            setValueVariantOne([])
            setVariantCartesian([])
            setNonVariantCartesian([])
            setShowTableCartesian(false)
            setShowNonTableCartesian(false)
        } else {
            setKeyVariantTwo([])
            setValueVariantTwo([])
            setVariantCartesian([])
            setNonVariantCartesian([])
            setShowTableCartesian(false)
            setShowNonTableCartesian(true)
            setListVariants(listVariants.slice(0 - val))
        }
    }

    const handleChangeImageProduct = e => {
        const { name, files } = e.target

        setImageProduct({
            ...imageProduct,
            [name] : {
                file: files[0], objectUrl: window.URL.createObjectURL(files[0])
            }
        })
    }

    const handleChangeImageVariants = e => {
        const { name, files } = e.target

        setImageVariant({
            ...imageVariant,
            [name] : {
                file: files[0], objectUrl: window.URL.createObjectURL(files[0])
            }
        })
    }

    const changeSelectedKey = (index) => (e) => {
        if (index === 0) {
            setKeyVariantOne(e)
            console.log(e)
            setShowNonTableCartesian(true)
            setShowTableCartesian(false)
        } else {
            setKeyVariantTwo(e);
            setShowNonTableCartesian(false)
            setShowTableCartesian(true)
        }
    }

    const changeSelectedValue = (index) => (e) => {
        if (index === 0) {
            setValueVariantOne(e);
        } else {
            setValueVariantTwo(e);
        }
    }

    const handleChange = (e) => {
        const {name, value} = e.target
        setDataState({...dataState, [name]: value})
    }

    const handleToggle =  index => e => {
        setToggle(prevToggles => {
            const newToggles = {...prevToggles};
            newToggles[index] = !newToggles[index];
            return newToggles;
        });
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setIsLoading(true)
        var formData = new FormData()

        formData.append("title", dataState.title)
        formData.append("description", dataState.description)
        formData.append("product_category_id", selectData.product_category_id)
        formData.append("status", dataState.status)
        if (selectedKeyVariantOne.length !== 0) {
            formData.append("variants[0]", selectedKeyVariantOne.value === undefined ? '' : selectedKeyVariantOne.value)
        }
        if (selectedKeyVariantTwo.length !== 0) {
            formData.append("variants[1]", selectedKeyVariantTwo.value === undefined ? '' : selectedKeyVariantTwo.value)
        }
        formData.append("detail[0][key]", 'Condition')
        formData.append("detail[0][value]", selectData.condition)
        formData.append("detail[1][key]", 'Minimum Order')
        formData.append("detail[1][value]", dataState.min_order)
        formData.append("partner_id", selectData.partner_id)
        // Separator ==============================================
        if (imageList.length !== 0) {
            imageList.map((value, index) => {
                if (imageProduct[index]?.file) {
                    formData.append(`group_images[${index}][file]`, imageProduct[index]?.file ?? '');
                    formData.append(`group_images[${index}][is_default]`, index === 0 ? 1 : 0);
                }
            })
        } else {
            formData.append(`group_images[0][file]`, '');
        }

        if (showTableCartesian) {
            variantCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][attribute1]`, element.value1);
                formData.append(`group_variants[${index}][attribute2]`, element.value2);
                formData.append(`group_variants[${index}][file]`, element?.image.file ?? '');
            })
        } else {
            variantNonCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][attribute1]`, element.value);
                formData.append(`group_variants[${index}][attribute2]`, '');
                formData.append(`group_variants[${index}][file]`, element?.image.file ?? '');
            })
        }

        if(listVariants.length === 0) {
            formData.append("group_variants[0][sku]", dataState.sku_single)
            formData.append("group_variants[0][price]", dataState.price)
            formData.append("group_variants[0][stock]", dataState.stock_single)
            formData.append("group_variants[0][weight]", dataState.weight_single)
            formData.append("group_variants[0][is_default]", 1)
            formData.append(`group_variants[0][is_active]`, 1)
        }

        if(showTableCartesian) {
            variantCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][sku]`, dataState[`sku_${index}`])
                formData.append(`group_variants[${index}][price]`, dataState[`price_${index}`])
                formData.append(`group_variants[${index}][stock]`, dataState[`stock_${index}`])
                formData.append(`group_variants[${index}][weight]`, dataState[`weight_${index}`])
                formData.append(`group_variants[${index}][is_active]`, toggle[index] ? 1 : 0)
                formData.append(`group_variants[${index}][is_default]`, index === 0 ? 1 : 0)
            })
        } else {
            variantNonCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][sku]`, dataState[`sku_${index}`])
                formData.append(`group_variants[${index}][price]`, dataState[`price_${index}`])
                formData.append(`group_variants[${index}][stock]`, dataState[`stock_${index}`])
                formData.append(`group_variants[${index}][weight]`, dataState[`weight_${index}`])
                formData.append(`group_variants[${index}][is_active]`, toggle[index] ? 1 : 0)
                formData.append(`group_variants[${index}][is_default]`, index === 0 ? 1 : 0)
            })
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product`,{
            method: 'POST',
            body: formData,
            headers: HEADER,
        })
            .then(res => res.json())
            .then(res => {
                if(res.code === 200){
                    swal("Poof! Product data successfully saved!", {
                        icon: "success",
                    });
                    router.push('/product')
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

    const handleKeyDownOne = event => {
        if (!inputValueOne) return
        switch (event.key) {
            case "Enter":
            case "Tab":
                setValueVariantOne(prev => [...prev, createOption(inputValueOne)])
                setinputValueOne("")
                event.preventDefault()
        }
    }

    const handleKeyDownTwo = event => {
        if (!inputValueTwo) return
        switch (event.key) {
            case "Enter":
            case "Tab":
                setValueVariantTwo(prev => [...prev, createOption(inputValueTwo)])
                setInputValueTwo("")
                event.preventDefault()
        }
    }

    const changeStatus = (status) => {
        setDataState({
                ...dataState,
                status: status,
            }
        )
    }

    return (
        <>
            <div className="flex flex-wrap mt-4">
                <form autoComplete="off" onSubmit={handleSubmit} className="w-full mb-12 px-4">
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
                                        Add Product
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <hr/>
                        <div className="relative w-full p-4">
                            <div className="p-4 pb-6 bg-white shadow-md rounded">
                                <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                    Product Photo
                                </h6>
                                <div className="grid grid-cols-6 gap-5 border border-solid rounded-md p-3 mt-2">
                                {
                                    imageList.map((e, indexImgProduct) => {
                                        return <div>
                                            {
                                                imageProduct[indexImgProduct] !== undefined ? <label
                                                        htmlFor={`group_images[${indexImgProduct}][file]`}> <img  src={imageProduct[indexImgProduct] !== undefined ? imageProduct[indexImgProduct].objectUrl : ''} className="shadow w-full object-cover rounded h-30 border-none"/> </label>
                                                    : <label
                                                        htmlFor={`group_images[${indexImgProduct}][file]`}>
                                                        <div
                                                            className="box-content border-dashed border-2 w-full border-sky-500 rounded h-30 grid place-items-center">
                                                            <div className="fa fa-image"></div>
                                                            {indexImgProduct + 1 === 1 ? 'Main Photos' : `Photos ${indexImgProduct+1}`}
                                                        </div>
                                                    </label>
                                            }

                                            <input id={`group_images[${indexImgProduct}][file]`} type="file" name={`${indexImgProduct}`} hidden onChange={handleChangeImageProduct} />

                                            <div className="flex justify-center">
                                                <div>
                                                    <p className="mt-1">{ imageProduct[indexImgProduct] !== undefined &&  indexImgProduct + 1 === 1 ? 'Main Photos' : '' }</p>
                                                </div>
                                            </div>
                                        </div>
                                    })
                                }
                            </div>
                            </div>
                            <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                    Product Information
                                </h6>
                                <div>
                                    <InputGroups
                                        name="title"
                                        label="Product Name *"
                                        placeholder="Example: Royal Canin, Whiskas"
                                        required
                                        onChange={handleChange}
                                    />
                                    <SelectGroup
                                        label="Category *"
                                        name="category_id"
                                        options={categoryData}
                                        onChange={option => {
                                            setSelectData({
                                                ...selectData,
                                                product_category_id: option.value
                                            })
                                        }}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                    Product Detail
                                </h6>
                                <div>
                                    <SelectGroup
                                        label="Condition *"
                                        name="condition"
                                        options={[
                                            {label: "New", value: "new"},
                                            {label: "Secondhand", value: "secondhand"}]}
                                        onChange={option => {
                                            setSelectData({
                                                ...selectData,
                                                condition: option.value
                                            })
                                        }}
                                        required
                                    />
                                    {!(user?.partner?.id) &&
                                        <SelectGroup
                                            label="Partner*"
                                            options={partnerData}
                                            name={`partner_id`}
                                            onChange={option => {
                                                setSelectData({
                                                    ...selectData,
                                                    partner_id: option.value
                                                })
                                            }}
                                            required
                                        />
                                    }
                                    <TextareaGroup
                                        label="Description *"
                                        name="description"
                                        onChange={handleChange}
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
                                </div>
                            </div>
                            <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                <div className="grid grid-cols-2 content-between">
                                    <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                        Product Variant
                                    </h6>
                                    <button
                                        onClick={listVariants.length < 1 ? addVariants : deleteAllVariant}
                                        className="text-blueGray-500 bg-transparent border border-solid border-blueGray-500 hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                        type="button"
                                    >
                                        {
                                            listVariants.length < 1 ? 'Add Variant' : 'Delete Variant'
                                        }
                                    </button>
                                </div>
                                <div>
                                    {listVariants.map((element, index) => {
                                        return <div className="flex mt-3">
                                            <div className="mr-4 w-20">
                                                {/*<SelectGroup*/}
                                                {/*    label={`Type Variant #${index+1}`}*/}
                                                {/*    name={`keyVariant${index+1}`}*/}
                                                {/*    onChange={changeSelectedKey(index)}*/}
                                                {/*    options={*/}
                                                {/*        index === 1 ? selectedKeyVariantOne.value === 'color' ? [*/}
                                                {/*                {label: "Size", value: "size"}*/}
                                                {/*            ] : [*/}
                                                {/*                { label: "Color", value: "color"}*/}
                                                {/*            ] :*/}
                                                {/*            [*/}
                                                {/*                { label: "Color", value: "color"},*/}
                                                {/*                {label: "Size", value: "size"}*/}
                                                {/*            ]*/}
                                                {/*    }*/}
                                                {/*    required*/}
                                                {/*/>*/}
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    {`Type Variant #${index+1}`}
                                                </label>
                                                <CreatableSelect
                                                    className="mb-3"
                                                    components={components}
                                                    // defaultValue={{label: dataDetail.variant1, value: dataDetail.variant1}}
                                                    options={variantsOptions}
                                                    onChange={changeSelectedKey(index)}
                                                    placeholder="Type variant and press enter..."
                                                />
                                            </div>

                                            {
                                                index === 0 ? selectedKeyVariantOne.length !== 0 ?
                                                        selectedKeyVariantOne.value === selectedKeyVariantOne.value ?
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        { selectedKeyVariantOne.value } Variant
                                                                    </label>
                                                                    <CreatableSelect
                                                                        components={components}
                                                                        inputValue={inputValueOne}
                                                                        isClearable
                                                                        isMulti
                                                                        menuIsOpen={false}
                                                                        onChange={newValue => setValueVariantOne(newValue)}
                                                                        onInputChange={newValue => setinputValueOne(newValue)}
                                                                        onKeyDown={handleKeyDownOne}
                                                                        placeholder="Type colors variant and press enter..."
                                                                        value={selectedValueVariantOne}
                                                                    />
                                                                    {/*<SelectGroup*/}
                                                                    {/*    label={`Color Variant`}*/}
                                                                    {/*    onChange={changeSelectedValue(index)}*/}
                                                                    {/*    options={colorOptions}*/}
                                                                    {/*    required*/}
                                                                    {/*    isMulti*/}
                                                                    {/*/>*/}
                                                                    <div className="mt-2">
                                                                        <button
                                                                            disabled={selectedValueVariantOne.length > 0 ? false : true}
                                                                            onClick={addImageVariant}
                                                                            className={`${isImgVariant  && selectedValueVariantOne.length > 0 
                                                                                ?
                                                                                'bg-emerald-500 text-white active:bg-emerald-500 border border-solid border-emerald-500' 
                                                                                :
                                                                                'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 ' ? selectedValueVariantOne.length > 0 
                                                                                    ? 
                                                                                    'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 ' 
                                                                                    :
                                                                                    'text-blueGray-400 bg-transparent border border-solid border-blueGray-400' 
                                                                                    :
                                                                                    ''} 
                                                                                    font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150`}
                                                                            type="button">[{ isImgVariant && selectedValueVariantOne.length > 0 ? 'On' : 'Off' }] Variant photo
                                                                        </button>
                                                                        {
                                                                            isImgVariant && selectedValueVariantOne.length !== 0 ?
                                                                                <div className="grid grid-cols-6 gap-4 border border-solid rounded-md p-3 mt-2">
                                                                                    {
                                                                                        selectedValueVariantOne.map((nameVariant, indexImgProduct) => {
                                                                                            return <div className="mr-3">
                                                                                                {
                                                                                                    imageVariant[indexImgProduct] !== undefined ?
                                                                                                        <label htmlFor={`group_variants[${indexImgProduct}][file]`}>
                                                                                                            <img
                                                                                                                src={imageVariant[indexImgProduct] !== undefined ? imageVariant[indexImgProduct].objectUrl : ''}
                                                                                                                className="shadow w-full object-cover rounded h-24 border-none"
                                                                                                                alt="aaa"/>
                                                                                                        </label>
                                                                                                        : <label
                                                                                                            htmlFor={`group_variants[${indexImgProduct}][file]`}>
                                                                                                            <div
                                                                                                                className="box-content border-dashed border-2 border-sky-500 rounded h-24 grid place-items-center">
                                                                                                                <div className="fa fa-image"></div>
                                                                                                                {nameVariant.label}
                                                                                                            </div>
                                                                                                        </label>
                                                                                                }

                                                                                                <input id={`group_variants[${indexImgProduct}][file]`} type="file" name={`${indexImgProduct}`} hidden onChange={handleChangeImageVariants} />

                                                                                                <div className="flex justify-center">
                                                                                                    <div>
                                                                                                        <p className="mt-1">{imageVariant[indexImgProduct] !== undefined ? nameVariant.label : ''}</p>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        })
                                                                                    }
                                                                                </div>
                                                                                : ''
                                                                        }
                                                                    </div>
                                                                </div>
                                                                <div className="mt-6 flex-none ml-3">
                                                                    <button
                                                                        onClick={() => deleteVariant(index)}
                                                                        className="text-blueGray-500 bg-transparent  hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                                                        type="button"
                                                                    >
                                                                        <i className="fa fa-trash "/>
                                                                    </button>
                                                                </div>
                                                            </div> :
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        { selectedKeyVariantOne.value } Variant
                                                                    </label>
                                                                    {/*<label className="block text-sm font-medium text-gray-700 mb-1">*/}
                                                                    {/*    Size Variant*/}
                                                                    {/*</label>*/}
                                                                    <CreatableSelect
                                                                        components={components}
                                                                        inputValue={inputValueOne}
                                                                        isClearable
                                                                        isMulti
                                                                        menuIsOpen={false}
                                                                        onChange={newValue => setValueVariantOne(newValue)}
                                                                        onInputChange={newValue => setinputValueOne(newValue)}
                                                                        onKeyDown={handleKeyDownOne}
                                                                        placeholder="Type size variant and press enter..."
                                                                        value={selectedValueVariantOne}
                                                                    />
                                                                    {/*<SelectGroup*/}
                                                                    {/*    label={`Size Variant`}*/}
                                                                    {/*    onChange={changeSelectedValue(index)}*/}
                                                                    {/*    options={sizeOptions}*/}
                                                                    {/*    required*/}
                                                                    {/*    isMulti*/}
                                                                    {/*/>*/}
                                                                    <div className="mt-2">
                                                                        <button
                                                                            disabled={selectedValueVariantOne.length > 0 ? false : true}
                                                                            onClick={addImageVariant}
                                                                            className={`${isImgVariant  && selectedValueVariantOne.length > 0
                                                                                ?
                                                                                'bg-emerald-500 text-white active:bg-emerald-500 border border-solid border-emerald-500'
                                                                                :
                                                                                'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 ' ? selectedValueVariantOne.length > 0
                                                                                        ?
                                                                                        'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 '
                                                                                        :
                                                                                        'text-blueGray-400 bg-transparent border border-solid border-blueGray-400'
                                                                                    :
                                                                                    ''} 
                                                                                    font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150`}
                                                                            type="button">[{ isImgVariant && selectedValueVariantOne.length > 0 ? 'On' : 'Off' }]
                                                                            Variant photo
                                                                        </button>
                                                                        {
                                                                            isImgVariant && selectedValueVariantOne.length !== 0 ?
                                                                                <div className="grid grid-cols-6 gap-4 border border-solid rounded-md p-3 mt-2">
                                                                                    {
                                                                                        selectedValueVariantOne.map((nameVariant, indexImgProduct) => {
                                                                                            return <div className="mr-3">
                                                                                                {
                                                                                                    imageVariant[indexImgProduct] !== undefined ?
                                                                                                        <label htmlFor={`group_variants[${indexImgProduct}][file]`}>
                                                                                                            <img
                                                                                                                src={imageVariant[indexImgProduct] !== undefined ? imageVariant[indexImgProduct].objectUrl : ''}
                                                                                                                className="shadow w-full object-cover rounded h-24 border-none" alt="aaa"/>
                                                                                                        </label>
                                                                                                        : <label
                                                                                                            htmlFor={`group_variants[${indexImgProduct}][file]`}>
                                                                                                            <div
                                                                                                                className="box-content border-dashed border-2 border-sky-500 rounded h-24 grid place-items-center">
                                                                                                                <div className="fa fa-image"></div>
                                                                                                                {nameVariant.label}
                                                                                                            </div>
                                                                                                        </label>
                                                                                                }

                                                                                                <input id={`group_variants[${indexImgProduct}][file]`} type="file" name={`${indexImgProduct}`} hidden onChange={handleChangeImageVariants} />

                                                                                                <div className="flex justify-center">
                                                                                                    <div>
                                                                                                        <p className="mt-1">{imageVariant[indexImgProduct] !== undefined ? nameVariant.label : ''}</p>
                                                                                                    </div>
                                                                                                </div>
                                                                                            </div>
                                                                                        })
                                                                                    }
                                                                                </div>
                                                                                : ''
                                                                        }
                                                                    </div>
                                                                </div>
                                                                <div className="mt-6 flex-none ml-3">
                                                                    <button
                                                                        onClick={() => deleteVariant(index)}
                                                                        className="text-blueGray-500 bg-transparent  hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                                                        type="button"
                                                                    >
                                                                        <i className="fa fa-trash "/>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        : ''
                                                    :
                                                    selectedKeyVariantTwo.length !== 0 ?
                                                        selectedKeyVariantTwo.value === selectedValueVariantTwo.value ?
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        { selectedKeyVariantTwo.value } Variant
                                                                    </label>
                                                                    <CreatableSelect
                                                                        components={components}
                                                                        inputValue={inputValueTwo}
                                                                        isClearable
                                                                        isMulti
                                                                        menuIsOpen={false}
                                                                        onChange={newValue => setValueVariantTwo(newValue)}
                                                                        onInputChange={newValue => setInputValueTwo(newValue)}
                                                                        onKeyDown={handleKeyDownTwo}
                                                                        placeholder="Type colors variant and press enter..."
                                                                        value={selectedValueVariantTwo}
                                                                    />
                                                                    {/*<SelectGroup*/}
                                                                    {/*    label={`Color Variant`}*/}
                                                                    {/*    onChange={changeSelectedValue(index)}*/}
                                                                    {/*    options={colorOptions}*/}
                                                                    {/*    required*/}
                                                                    {/*    isMulti*/}
                                                                    {/*/>*/}
                                                                </div>
                                                                <div className="mt-6 flex-none ml-3">
                                                                    <button
                                                                        onClick={() => deleteVariant(index)}
                                                                        className="text-blueGray-500 bg-transparent  hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" type="button">
                                                                        <i className="fa fa-trash "/>
                                                                    </button>
                                                                </div>
                                                            </div> :
                                                            //aaa
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        { selectedKeyVariantTwo.value } Variant
                                                                    </label>
                                                                    <CreatableSelect
                                                                        components={components}
                                                                        inputValue={inputValueTwo}
                                                                        isClearable
                                                                        isMulti
                                                                        menuIsOpen={false}
                                                                        onChange={newValue => setValueVariantTwo(newValue)}
                                                                        onInputChange={newValue => setInputValueTwo(newValue)}
                                                                        onKeyDown={handleKeyDownTwo}
                                                                        placeholder="Type size variant and press enter..."
                                                                        value={selectedValueVariantTwo}
                                                                    />
                                                                    {/*<SelectGroup*/}
                                                                    {/*    label={`Size Variant`}*/}
                                                                    {/*    onChange={changeSelectedValue(index)}*/}
                                                                    {/*    options={sizeOptions}*/}
                                                                    {/*    required*/}
                                                                    {/*    isMulti*/}
                                                                    {/*/>*/}
                                                                </div>
                                                                <div className="mt-6 flex-none ml-3">
                                                                    <button
                                                                        onClick={() => deleteVariant(index)}
                                                                        className="text-blueGray-500 bg-transparent  hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                                                                        type="button"
                                                                    >
                                                                        <i className="fa fa-trash "/>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        : ''
                                            }
                                        </div>
                                    })}
                                    {
                                        listVariants.length > 0 ?
                                            <div hidden={listVariants.length === 2}>
                                                <hr className="mt-3"/>
                                                <button
                                                    onClick={selectedValueVariantOne.length > 0 ? addVariants : ''}
                                                    disabled={selectedValueVariantOne.length > 0 ? false : true}
                                                    className={selectedValueVariantOne.length > 0 ? 'text-blueGray-500 mt-4 bg-transparent border border-solid border-blueGray-500 hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150' : 'text-blueGray-400 mt-2 bg-transparent border border-solid border-blueGray-400 hover:bg-blueGray-400 hover:text-white active:bg-blueGray-400 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150'}
                                                    type="button"
                                                >
                                                    Add Variant Product
                                                </button>
                                            </div>
                                            : ''
                                    }
                                </div>




                                { showTableNonCartesian ?
                                    <div >
                                        <hr className="mt-4"/>
                                        <h6 className="text-xl font-normal leading-normal mt-3 mb-2 text-blueGray-800">
                                            Table Variant
                                        </h6>
                                        <div>
                                            <div className="relative rounded-xl overflow-auto">
                                                <div className="shadow-sm overflow-hidden my-8">
                                                    <table className="border-collapse table-auto w-full text-sm">
                                                        <thead>
                                                        <tr className="text-left mb-3">
                                                            <th>No</th>
                                                            {
                                                                isImgVariant ?
                                                                    <th>Image</th>
                                                                    :
                                                                    ''
                                                            }
                                                            <th>{selectedKeyVariantOne.label}</th>
                                                            <th>Price *</th>
                                                            <th>Stock *</th>
                                                            <th>SKU *</th>
                                                            <th>Weight (gram)*</th>
                                                            <th>Status *</th>
                                                        </tr>
                                                        </thead>
                                                        <tbody>
                                                        {variantNonCartesian.map((valNonCartesian, indexTableNonCartesian) => {
                                                            return <tr>
                                                                <td>{indexTableNonCartesian  + 1}</td>
                                                                {
                                                                    isImgVariant ?
                                                                    <td>
                                                                        <div>
                                                                            {
                                                                                valNonCartesian.image !== '' ?
                                                                                    <img  src={valNonCartesian.image.objectUrl} style={{width: "50px", height: "50px"}}  className="shadow object-cover rounded border-none" alt="aaa"/>
                                                                                    : <label>
                                                                                        <div className="box-content border-dashed border-2 border-sky-500 rounded grid place-items-center" style={{width: "50px", height: "50px"}} >
                                                                                            <i className="fa fa-image"></i>
                                                                                        </div>
                                                                                    </label>
                                                                            }
                                                                        </div>
                                                                    </td>
                                                                    : ''
                                                                }
                                                                <td>{valNonCartesian.value}</td>
                                                                <td>
                                                                    <InputGroups
                                                                        name={`price_${indexTableNonCartesian}`}
                                                                        onChange={handleChange}
                                                                        defaultValue={0}
                                                                        placeholder="Rp. 64.000"
                                                                        required
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <InputGroups
                                                                        name={`stock_${indexTableNonCartesian}`}
                                                                        placeholder="Stock"
                                                                        onChange={handleChange}
                                                                        required
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <InputGroups
                                                                        name={`sku_${indexTableNonCartesian}`}
                                                                        placeholder="SKU"
                                                                        onChange={handleChange}
                                                                        required
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <InputGroups
                                                                        name={`weight_${indexTableNonCartesian}`}
                                                                        placeholder="Weight"
                                                                        onChange={handleChange}
                                                                        required
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <Switch
                                                                        onChange={handleToggle(indexTableNonCartesian)}
                                                                        checked={toggle[indexTableNonCartesian]}
                                                                        className="react-switch"
                                                                        boxShadow="0px 1px 5px rgba(0, 0, 0, 0.6)"
                                                                        activeBoxShadow="0px 0px 1px 10px rgba(0, 0, 0, 0.2)"
                                                                        height={20}
                                                                        width={48}
                                                                        id="material-switch"
                                                                        onColor="#B0ED78"
                                                                        onHandleColor="#5CC623"
                                                                        handleDiameter={30}
                                                                        uncheckedIcon={false}
                                                                        checkedIcon={false}
                                                                    />
                                                                </td>
                                                            </tr>

                                                        })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                            <div className="mt-16">
                                                <InputGroups
                                                    label="Min Order *"
                                                    name="min_order"
                                                    defaultValue={1}
                                                    onChange={handleChange}
                                                    placeholder="Min Order"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    : ''
                                }
                                {
                                    showTableCartesian ?
                                        <div >
                                            <hr className="mt-4"/>
                                            <h6 className="text-xl font-normal leading-normal mt-3 mb-2 text-blueGray-800">
                                                Table Variant
                                            </h6>
                                            <div>
                                                <div className="relative rounded-xl overflow-auto">
                                                    <div className="shadow-sm overflow-hidden my-8">
                                                        <table className="border-collapse table-auto w-full text-sm">
                                                            <thead>
                                                            <tr className="text-left">
                                                                <th>No</th>
                                                                {
                                                                    isImgVariant ?
                                                                        <th>Image</th>
                                                                        :
                                                                        ''
                                                                }
                                                                <th>{selectedKeyVariantOne.label}</th>
                                                                <th>{selectedKeyVariantTwo.label}</th>
                                                                <th>Price *</th>
                                                                <th>Stock *</th>
                                                                <th>SKU *</th>
                                                                <th>Weight (gram)*</th>
                                                                <th>Status *</th>
                                                            </tr>
                                                            </thead>
                                                            <tbody>
                                                            {variantCartesian.map((valCartesian, indexTableCartesian) => {
                                                                return <tr>
                                                                    <td>{indexTableCartesian  + 1}</td>
                                                                    {
                                                                        isImgVariant ?
                                                                            <td>
                                                                                <div>
                                                                                    {
                                                                                        valCartesian.image !== '' ?
                                                                                            <img  src={valCartesian.image.objectUrl} style={{width: "50px", height: "50px"}}  className="shadow object-cover rounded border-none" alt="aaa"/>
                                                                                            : <label>
                                                                                                <div className="box-content border-dashed border-2 border-sky-500 rounded grid place-items-center" style={{width: "50px", height: "50px"}} >
                                                                                                    <i className="fa fa-image"></i>
                                                                                                </div>
                                                                                            </label>
                                                                                    }
                                                                                </div>
                                                                            </td>
                                                                            : ''
                                                                    }
                                                                    <td>{valCartesian.value1}</td>
                                                                    <td>{valCartesian.value2}</td>
                                                                    <td>
                                                                        <InputGroups
                                                                            name={`price_${indexTableCartesian}`}
                                                                            onChange={handleChange}
                                                                            placeholder="Rp. 64.000"
                                                                            defaultValue={0}
                                                                            required
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <InputGroups
                                                                            name={`stock_${indexTableCartesian}`}
                                                                            placeholder="Stock"
                                                                            onChange={handleChange}
                                                                            required
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <InputGroups
                                                                            name={`sku_${indexTableCartesian}`}
                                                                            placeholder="SKU"
                                                                            onChange={handleChange}
                                                                            required
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <InputGroups
                                                                            name={`weight_${indexTableCartesian}`}
                                                                            placeholder="Weight"
                                                                            onChange={handleChange}
                                                                            required
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <Switch
                                                                            onChange={handleToggle(indexTableCartesian)}
                                                                            checked={toggle[indexTableCartesian]}
                                                                            className="react-switch"
                                                                            boxShadow="0px 1px 5px rgba(0, 0, 0, 0.6)"
                                                                            activeBoxShadow="0px 0px 1px 10px rgba(0, 0, 0, 0.2)"
                                                                            height={20}
                                                                            width={48}
                                                                            id="material-switch"
                                                                            onColor="#B0ED78"
                                                                            onHandleColor="#5CC623"
                                                                            handleDiameter={30}
                                                                            uncheckedIcon={false}
                                                                            checkedIcon={false}
                                                                        />
                                                                    </td>
                                                                </tr>

                                                            })}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                                <div className="mt-16">
                                                    <InputGroups
                                                        label="Min Order *"
                                                        name="min_order"
                                                        onChange={handleChange}
                                                        defaultValue={1}
                                                        placeholder="Min Order"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        :
                                        ''
                                }
                            </div>
                            {
                                listVariants.length === 0  ? <div>
                                    <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                        <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                            Product Price
                                        </h6>
                                        <div>
                                            <InputGroups
                                                label="Min Order *"
                                                name="min_order"
                                                onChange={handleChange}
                                                defaultValue={1}
                                                placeholder="Min Order"
                                                required
                                            />
                                            <InputGroups
                                                name="price"
                                                label="Price *"
                                                onChange={handleChange}
                                                placeholder="Rp. 64.000"
                                                defaultValue={0}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                        <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                            Manage Product
                                        </h6>
                                        <div>
                                            <div hidden>
                                                <InputGroups
                                                    hidden
                                                    name="is_default_single"
                                                    defaultValue={0}
                                                    onChange={handleChange}
                                                    disabled={true}
                                                    required
                                                />
                                            </div>
                                            <InputGroups
                                                name="weight_single"
                                                label="Weight (gram)*"
                                                placeholder="Weight..."
                                                type="number"
                                                onChange={handleChange}
                                                required
                                            />
                                            <InputGroups
                                                name="stock_single"
                                                label="Stock *"
                                                placeholder="Stock..."
                                                type="number"
                                                onChange={handleChange}
                                                required
                                            />
                                            <InputGroups
                                                name="sku_single"
                                                onChange={handleChange}
                                                label="SKU *"
                                                placeholder="Stock Keeping Unit"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div> : ''
                            }
                            <hr className="my-6"/>
                            {/*<Button type="submit" disabled={isLoading}>*/}
                            {/*    Save Product*/}
                            {/*</Button>*/}

                            <div className="grid grid-cols-2 gap-4">
                                <Button type="submit" disabled={isLoading} onClick={() => changeStatus(0)}>
                                    Save as Draft
                                </Button>
                                <Button type="submit" disabled={isLoading} onClick={() => changeStatus(1)}>
                                    Save Request Approval
                                </Button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}


AddProduct.layout = Admin;
