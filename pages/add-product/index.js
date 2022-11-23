import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import swal from 'sweetalert'
import TextareaGroup from "../../components/Input/TextareaGroup";

export default function AddProduct() {
    const color = "light"

    const [isImgVariant, setImgVariant] = useState(false)
    const [isTableVariant, setTableVariant] = useState(false)
    const [listVariants, setListVariants] = useState([])
    const [imageProduct, setImageProduct] = useState([])
    const [imageList, setImageList] = useState(['img1','img2', 'img3', 'img4', 'img5', 'img6'])
    const [valueVariant, setValueVariant] = useState({variant: []})
    const [listTableVariant, setListTableVariant] = useState([{image: '', color: 'Red', size: '12', price: '12', stock: '12', sku: 'AC123', weight: '13', status: 1}, {image: '', color: 'Red', size: '12', price: '12', stock: '12', sku: 'AC123', weight: '13', status: 1}])
    const [imageVariant, setImageVariant] = useState([]);
    const [ImagePreview, setImagePreview] = useState();

    const addImageVariant = () => {
        setImgVariant(!isImgVariant)
        setImageVariant([])
    }

    const addVariants = () => {
        if(listVariants.length < 2){
            setListVariants(current => [...current, ''])
        }
        setTableVariant(true)
    }

    const deleteVariant = (val) => {
        if (listVariants.length === 1) {
            setListVariants([])
            setImgVariant(false)
            setImageVariant([])
            setTableVariant(false)
            setValueVariant({
                variant: []
            })
        } else {
            setListVariants(listVariants.slice(0 - val))
        }
    }

    const handleValueVariant = e => {
        const name = e.target.name
        const val = e.target.value
        let tmp = []
        tmp = val.split(",")
        setValueVariant({
            variant: tmp
        })
    }

    const handleChangeImageProduct = e => {
        const name = e.target.name
        const val = e.target.value
        const files = e.target.files[0]
        setImageProduct({
            ...imageProduct,
            [name] : {
                file: files, objectUrl: window.URL.createObjectURL(files)
            }
        })
    }

    const handleChangeField = e => {
        const name = e.target.name
        const val = e.target.value
        const files = e.target.files[0]

        setImageVariant({
            ...imageVariant,
                [name] : {
                    file: files, objectUrl: window.URL.createObjectURL(files)
                }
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
                                <div className="grid grid-cols-6 gap-4 border border-solid rounded-md p-3 mt-2">
                                    {
                                        imageList.map((e, indexImgProduct) => {
                                            return <div className="mr-3">
                                                {
                                                    imageProduct[indexImgProduct] !== undefined ? <label
                                                            htmlFor={`preview-image-product_${indexImgProduct}`}> <img  src={imageProduct[indexImgProduct] !== undefined ? imageProduct[indexImgProduct].objectUrl : ''} className="shadow w-full object-cover rounded h-30 border-none" alt="aaa"/> </label>
                                                        : <label
                                                            htmlFor={`preview-image-product_${indexImgProduct}`}>
                                                            <div
                                                                className="box-content border-dashed border-2 border-sky-500 rounded h-30 grid place-items-center">
                                                                <div className="fa fa-image"></div>
                                                                {indexImgProduct + 1 === 1 ? 'Main Photos' : `Photos ${indexImgProduct+1}`}
                                                            </div>
                                                        </label>
                                                }

                                                <input id={`preview-image-product_${indexImgProduct}`} type="file" name={`${indexImgProduct}`} hidden onChange={handleChangeImageProduct} />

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
                                        autoFocus
                                    />
                                    <SelectGroup
                                        label="Category *"
                                        name="category_id"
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
                                        required
                                    />
                                    <TextareaGroup
                                        label="Description *"
                                        name="description"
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
                                    <button onClick={addVariants} className="text-blueGray-500 bg-transparent border border-solid border-blueGray-500 hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" type="button">
                                        Add Variant
                                    </button>
                                </div>
                                <div>
                                    {listVariants.map((element, index) => {
                                       return <div className="flex mt-3">
                                           <div className="mr-4 flex-auto w-52">
                                               <SelectGroup
                                                   label={`Type Variant #${index+1}`}
                                                   name={`keyVariant${index+1}`}
                                                   onChange={(option) => {
                                                       setImageVariant({
                                                           ...imageVariant,
                                                           type_variant : option.value,
                                                       })
                                                   }}
                                                   options={[{label: "Warna",
                                                       value: "Warna"},{label: "Ukuran",
                                                       value: "Ukuran"}]}
                                                   required
                                               />
                                           </div>
                                           <div className="flex-auto w-full">
                                               <InputGroups
                                                   placeholder="Add variant"
                                                   label={`Value Variant #${index+1}`}
                                                   name={`valVariant${index+1}`}
                                                   onChange={handleValueVariant}
                                                   required
                                                   autoFocus
                                               />
                                               { index === 0 ?
                                                   <div>
                                                       <button disabled={valueVariant.variant.length > 1 ? false : true} onClick={addImageVariant} className={`${isImgVariant  && valueVariant.variant.length > 1 ? 'bg-emerald-500 text-white active:bg-emerald-500 border border-solid border-emerald-500' : 'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 ' } font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150`} type="button">[{ isImgVariant && valueVariant.variant.length > 1 ? 'On' : 'Off' }] Variant photo</button>
                                                       {
                                                           isImgVariant && valueVariant.variant.length !== 1 ?
                                                               <div className="grid grid-cols-6 gap-4 border border-solid rounded-md p-3 mt-2">
                                                                   {
                                                                       valueVariant.variant.map((nameVariant, indexImgProduct) => {
                                                                           return <div className="mr-3">
                                                                               {
                                                                                   imageVariant[indexImgProduct] !== undefined ? <label
                                                                                           htmlFor={`preview-image_${indexImgProduct}`}> <img  src={imageVariant[indexImgProduct] !== undefined ? imageVariant[indexImgProduct].objectUrl : ''} className="shadow w-full object-cover rounded h-24 border-none" alt="aaa"/> </label>
                                                                                       : <label
                                                                                       htmlFor={`preview-image_${indexImgProduct}`}>
                                                                                       <div
                                                                                           className="box-content border-dashed border-2 border-sky-500 rounded h-24 grid place-items-center">
                                                                                               <div className="fa fa-image"></div>
                                                                                               {nameVariant}
                                                                                       </div>
                                                                                   </label>
                                                                               }

                                                                               <input id={`preview-image_${indexImgProduct}`} type="file" name={`${indexImgProduct}`} hidden onChange={handleChangeField} />

                                                                               <div className="flex justify-center">
                                                                                   <div>
                                                                                       <p className="mt-1">{imageVariant[indexImgProduct] !== undefined ? nameVariant : ''}</p>
                                                                                   </div>
                                                                               </div>
                                                                           </div>
                                                                       })
                                                                   }
                                                               </div>
                                                            : ''
                                                       }
                                                   </div>
                                                   : ''
                                               }
                                           </div>
                                           <div className="mt-6 flex-none ml-3">
                                               <button onClick={() => deleteVariant(index)} className="text-blueGray-500 bg-transparent  hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" type="button"><i className="fa fa-trash "></i></button>
                                           </div>
                                       </div>
                                    })}
                                </div>

                                {isTableVariant  ?
                                    <div >
                                        <hr className="mt-4"/>
                                        <h6 className="text-xl font-normal leading-normal mt-3 mb-2 text-blueGray-800">
                                            Tabel Variant
                                        </h6>
                                        <div>
                                            {listTableVariant.map((el, index) => {
                                                return <div className="flex justify-between">
                                                    <div className="flex-none">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">No</p>
                                                        <p>{index+1}</p>
                                                    </div>
                                                    <div>
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Gambar</p>
                                                        <img style={{width: "50px", height: "50px"}} src="https://gamefinity.id/wp-content/uploads/2021/07/Mobile-Legends-Miya-1.jpg" alt="..." className="shadow object-cover rounded border-none" />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Warna</p>
                                                        <p>{el.color}</p>
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Ukuran</p>
                                                        <p>{el.size}</p>
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Price</p>
                                                        <InputGroups
                                                            name="price"
                                                            placeholder="Rp. 64.000"
                                                            required
                                                            autoFocus
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Stock</p>
                                                        <InputGroups
                                                            name="stock"
                                                            placeholder="Stock"
                                                            required
                                                            autoFocus
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">SKU</p>
                                                        <InputGroups
                                                            name="sku"
                                                            placeholder="SKU"
                                                            required
                                                            autoFocus
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800">Weight</p>
                                                        <InputGroups
                                                            name="weight"
                                                            placeholder="Weight"
                                                            required
                                                            autoFocus
                                                        />
                                                    </div>
                                                    <div className="w-24 h-24">
                                                        <p  className="text-md font-medium leading-normal mt-3 mb-2 text-blueGray-800 mb-3">Status</p>
                                                        <SelectGroup
                                                            name={`status_product`}
                                                            defaultValue={{label: "Active",value: 1}}
                                                            options={[{label: "Nonactive",
                                                                value: 0},{label: "Active",
                                                                value: 1}]}
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            })}
                                            <div className="mt-16">
                                                <InputGroups
                                                    label="Min Order *"
                                                    name="min_order"
                                                    defaultValue={1}
                                                    placeholder="Doctor Name"
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    : ''}
                            </div>
                            {
                                !isTableVariant  ? <div>
                                    <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                        <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                            Product Price
                                        </h6>
                                        <div>
                                            <InputGroups
                                                label="Min Order *"
                                                name="min_order"
                                                defaultValue={1}
                                                placeholder="Doctor Name"
                                                required
                                                autoFocus
                                            />
                                            <InputGroups
                                                name="price"
                                                label="Price *"
                                                placeholder="Rp. 64.000"
                                                required
                                                autoFocus
                                            />
                                        </div>
                                    </div>
                                    <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                        <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                            Manage Product
                                        </h6>
                                        <div>
                                            <SelectGroup
                                                name={`status_product`}
                                                defaultValue={{label: "Active",value: 1}}
                                                options={[{label: "Nonactive",
                                                    value: 0},{label: "Active",
                                                    value: 1}]}
                                                required
                                            />
                                            <InputGroups
                                                name="weight"
                                                label="Weight *"
                                                placeholder="Weight..."
                                                type="number"
                                                required
                                                autoFocus
                                            />
                                            <InputGroups
                                                name="stock"
                                                label="Stock *"
                                                placeholder="Stock..."
                                                type="number"
                                                required
                                                autoFocus
                                            />
                                            <InputGroups
                                                name="sku"
                                                label="SKU *"
                                                placeholder="Stock Keeping Unit"
                                                required
                                                autoFocus
                                            />
                                        </div>
                                    </div>
                                </div> : ''
                            }
                            <hr className="my-6"/>
                            <Button>
                                Save Product
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

AddProduct.layout = Admin;
