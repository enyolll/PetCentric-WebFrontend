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



const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}

const colorOptions = [
    { label: "Merah", value: "merah"},
    { label: "Biru", value: "biru",},
    { label: "Hijau", value: "hijau"},
];


const sizeOptions = [
    { label: "23", value: "23"},
    { label: "34", value: "34"},
    { label: "45", value: "45" },
];

const optionStatus = [
    { label: "Active", value: '1'},
    { label: "InActive", value: '0'},
];

const components = {
    DropdownIndicator: null
}

const createOption = label => ({
    label,
    value: label
})

export default function AddProduct() {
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
        setToggle({...toggle, [index]: e.value})
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setIsLoading(true)
        var formData = new FormData()

        formData.append("title", dataState.title)
        formData.append("description", dataState.description)
        formData.append("product_category_id", selectData.product_category_id)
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
                formData.append(`group_variants[${index}][file]`, element.image.file);
            })
        } else {
            variantNonCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][attribute1]`, element.value);
                formData.append(`group_variants[${index}][attribute2]`, '');
                formData.append(`group_variants[${index}][file]`, element.image.file);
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
                formData.append(`group_variants[${index}][is_active]`, toggle[index])
                formData.append(`group_variants[${index}][is_default]`, index === 0 ? 1 : 0)
            })
        } else {
            variantNonCartesian.map((element, index) => {
                formData.append(`group_variants[${index}][sku]`, dataState[`sku_${index}`])
                formData.append(`group_variants[${index}][price]`, dataState[`price_${index}`])
                formData.append(`group_variants[${index}][stock]`, dataState[`stock_${index}`])
                formData.append(`group_variants[${index}][weight]`, dataState[`weight_${index}`])
                formData.append(`group_variants[${index}][is_active]`, toggle[index])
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

    const [inputValueOne, setinputValueOne] = useState("")
    const [inputValueTwo, setInputValueTwo] = useState("")
    const [value, setValue] = useState([])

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
                                                <SelectGroup
                                                    label={`Type Variant #${index+1}`}
                                                    name={`keyVariant${index+1}`}
                                                    onChange={changeSelectedKey(index)}
                                                    options={
                                                        index === 1 ? selectedKeyVariantOne.value === 'color' ? [
                                                                {label: "Size", value: "size"}
                                                            ] : [
                                                                { label: "Color", value: "color"}
                                                            ] :
                                                            [
                                                                { label: "Color", value: "color"},
                                                                {label: "Size", value: "size"}
                                                            ]
                                                    }
                                                    required
                                                />
                                            </div>

                                            {
                                                index === 0 ? selectedKeyVariantOne.length !== 0 ?
                                                        selectedKeyVariantOne.value === 'color' ?
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        Color Variant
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
                                                                        Size Variant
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
                                                        selectedKeyVariantTwo.value === 'color' ?
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        Color Variant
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
                                                            <div className="flex flex-auto">
                                                                <div className="flex-auto w-full">
                                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                        Size Variant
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
                                            {variantNonCartesian.map((el, indexRowTable) => {
                                                return <div className="flex justify-between">
                                                    <div className="flex-none">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">No</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">---</p>
                                                        }
                                                        <p>{indexRowTable+1}</p>
                                                    </div>
                                                    {
                                                        isImgVariant ?
                                                            <div>
                                                                {
                                                                    indexRowTable === 0 ?
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Photos</p>
                                                                        :
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">------</p>
                                                                }
                                                                {
                                                                    el.image !== '' ?
                                                                        <img  src={el.image.objectUrl} style={{width: "50px", height: "50px"}}  className="shadow object-cover rounded border-none" alt="aaa"/>
                                                                        : <label>
                                                                            <div className="box-content border-dashed border-2 border-sky-500 rounded grid place-items-center" style={{width: "50px", height: "50px"}} >
                                                                                <i className="fa fa-image"></i>
                                                                            </div>
                                                                        </label>
                                                                }
                                                            </div>
                                                            : ''
                                                    }

                                                    <div className="flex justify-between">
                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Variant 1</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                            }
                                                            <InputGroups
                                                                name={`variant1_${indexRowTable}`}
                                                                defaultValue={el.value}
                                                                disabled={true}
                                                                onChange={handleChange}
                                                                placeholder="Variant 1"
                                                                required
                                                            />
                                                        </div>
                                                    </div>


                                                    <div className="w-24 h-24">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Price</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                        }
                                                        <InputGroups
                                                            name={`price_${indexRowTable}`}
                                                            placeholder="Rp. 64.000"
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Stock</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                        }
                                                        <InputGroups
                                                            name={`stock_${indexRowTable}`}
                                                            placeholder="Stock"
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">SKU</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">---</p>
                                                        }
                                                        <InputGroups
                                                            name={`sku_${indexRowTable}`}
                                                            placeholder="SKU"
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Weight</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">------</p>
                                                        }
                                                        <InputGroups
                                                            name={`weight_${indexRowTable}`}
                                                            placeholder="Weight"
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        {
                                                            indexRowTable === 0 ?
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Status</p>
                                                                :
                                                                <p  className="text-md font-medium leading-normal mt-3 mb-3 text-blueGray-800">------</p>
                                                        }

                                                        <SelectGroup
                                                            options={optionStatus}
                                                            name={`status`}
                                                            onChange={handleToggle(indexRowTable)}
                                                            required
                                                        />

                                                    </div>
                                                </div>
                                            })}
                                            <div className="mt-16">
                                                <InputGroups
                                                    label="Min Order *"
                                                    name="min_order"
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
                                                {variantCartesian.map((el, indexRowTable) => {
                                                    return <div className="flex justify-between">
                                                        <div className="flex-none">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">No</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">---</p>
                                                            }
                                                            <p>{indexRowTable+1}</p>
                                                        </div>
                                                        {
                                                            isImgVariant ?
                                                                <div>
                                                                    {
                                                                        indexRowTable === 0 ?
                                                                            <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Photos</p>
                                                                            :
                                                                            <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">------</p>
                                                                    }
                                                                    {
                                                                        el.image !== '' ?
                                                                            <img  src={el.image.objectUrl} style={{width: "50px", height: "50px"}}  className="shadow object-cover rounded border-none" alt="aaa"/>
                                                                            : <label>
                                                                                <div className="box-content border-dashed border-2 border-sky-500 rounded grid place-items-center" style={{width: "50px", height: "50px"}} >
                                                                                    <i className="fa fa-image"></i>
                                                                                </div>
                                                                            </label>
                                                                    }
                                                                </div>
                                                                : ''
                                                        }

                                                        <div className="flex justify-between">
                                                            <div className="w-24 h-24">
                                                                {
                                                                    indexRowTable === 0 ?
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Variant 1</p>
                                                                        :
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                                }
                                                                <InputGroups
                                                                    name={`variant1_${indexRowTable}`}
                                                                    defaultValue={el.value1}
                                                                    disabled={true}
                                                                    placeholder="Variant 1"
                                                                    required
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="flex justify-between">
                                                            <div className="w-24 h-24">
                                                                {
                                                                    indexRowTable === 0 ?
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Variant 2</p>
                                                                        :
                                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                                }
                                                                <InputGroups
                                                                    name={`variant2_${indexRowTable}`}
                                                                    defaultValue={el.value2}
                                                                    disabled={true}
                                                                    placeholder="Variant 2"
                                                                    required
                                                                />
                                                            </div>
                                                        </div>


                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Price</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                            }
                                                            <InputGroups
                                                                name={`price_${indexRowTable}`}
                                                                onChange={handleChange}
                                                                placeholder="Rp. 64.000"
                                                                required
                                                            />
                                                        </div>
                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Stock</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">-----</p>
                                                            }
                                                            <InputGroups
                                                                name={`stock_${indexRowTable}`}
                                                                placeholder="Stock"
                                                                onChange={handleChange}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">SKU</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">---</p>
                                                            }
                                                            <InputGroups
                                                                name={`sku_${indexRowTable}`}
                                                                placeholder="SKU"
                                                                onChange={handleChange}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Weight</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">------</p>
                                                            }
                                                            <InputGroups
                                                                name={`weight_${indexRowTable}`}
                                                                placeholder="Weight"
                                                                onChange={handleChange}
                                                                required
                                                            />
                                                        </div>
                                                        <div className="w-24 h-24">
                                                            {
                                                                indexRowTable === 0 ?
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Status</p>
                                                                    :
                                                                    <p  className="text-md font-medium leading-normal mt-3 mb-3 text-blueGray-800">------</p>
                                                            }

                                                            <SelectGroup
                                                                options={optionStatus}
                                                                name={`status`}
                                                                onChange={handleToggle(indexRowTable)}
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                })}
                                                <div className="mt-16">
                                                    <InputGroups
                                                        label="Min Order *"
                                                        name="min_order"
                                                        onChange={handleChange}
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
                                                placeholder="Min Order"
                                                required
                                            />
                                            <InputGroups
                                                name="price"
                                                label="Price *"
                                                onChange={handleChange}
                                                placeholder="Rp. 64.000"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                        <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                            Manage Product
                                        </h6>
                                        <div>
                                            {/*<SelectGroup*/}
                                            {/*    label="Status Product *"*/}
                                            {/*    name={`group_variants[0][is_active]`}*/}
                                            {/*    defaultValue={{label: "Active",value: 1}}*/}
                                            {/*    options={[{label: "Nonactive",*/}
                                            {/*        value: 0},{label: "Active",*/}
                                            {/*        value: 1}]}*/}
                                            {/*    onChange={option => {*/}
                                            {/*        setSelectData({*/}
                                            {/*            ...selectData,*/}
                                            {/*            status_product : option.value*/}
                                            {/*        })*/}
                                            {/*    }}*/}
                                            {/*    required*/}
                                            {/*/>*/}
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
                                                label="Weight *"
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
                            <Button type="submit" disabled={isLoading}>
                                Save Product
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}


AddProduct.layout = Admin;
