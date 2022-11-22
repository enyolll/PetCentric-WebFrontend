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

    const [isVariantImage, setVariantImage] = useState(false)
    const [listVariants, setListVariants] = useState([])
    const [valueVariant, setValueVariant] = useState({ variant: []})

    const addVariants = () => {
        if(listVariants.length < 2){
            setListVariants(current => [...current, ''])
        }
    }

    const deleteVariant = (val) => {
        if (listVariants.length === 1) {
            setListVariants([])
            setVariantImage(false)
            setValueVariant({
                variant: []
            })
        } else {
            setListVariants(listVariants.slice(0 - val))
        }
    }

    const handleChangeField = e => {
        const val = e.target.value
        let tmp = []
        tmp = val.split(",")
        setValueVariant({
            variant: tmp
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
                                <div>
                                    <InputGroups
                                        name="photo"
                                        label="Main Photo  *"
                                        type="file"
                                        placeholder="News Photo"
                                        required
                                    />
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
                                                   required
                                               />
                                           </div>
                                           <div className="flex-auto w-full">
                                               <InputGroups
                                                   placeholder="Add variant colors"
                                                   label={`Value Variant #${index+1}`}
                                                   name={`valVariant${index+1}`}
                                                   onChange={handleChangeField}
                                                   required
                                                   autoFocus
                                               />
                                               { index === 0 ?
                                                   <div>
                                                       <button disabled={valueVariant.variant.length > 1 ? false : true} onClick={() => setVariantImage(!isVariantImage)} className={`${isVariantImage  && valueVariant.variant.length > 1 ? 'bg-emerald-500 text-white active:bg-emerald-500 border border-solid border-emerald-500' : 'text-blueGray-500 bg-transparent border border-solid border-blueGray-500 ' } font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150`} type="button">[{ isVariantImage && valueVariant.variant.length > 1 ? 'On' : 'Off' }] Variant photo</button>
                                                       {
                                                           isVariantImage && valueVariant.variant.length !== 1 ?
                                                               <div className="grid grid-cols-4 gap-4 border border-solid rounded-md p-3 mt-2">
                                                                   {
                                                                       valueVariant.variant.map((e, i) => {
                                                                           return <div className="mr-3 mb-3">
                                                                               <img hidden src="https://gamefinity.id/wp-content/uploads/2021/07/Mobile-Legends-Miya-1.jpg" alt="..." className="shadow w-full object-cover rounded h-24 border-none" />
                                                                               {/*<div className="box-content shadow rounded h-20 border-none flex justify-center">*/}
                                                                               {/*    <div className="self-center"><i className="fa fa-image"></i></div>*/}
                                                                               {/*</div>*/}
                                                                               <div className="flex justify-between">
                                                                                   <div>
                                                                                       <p className="mt-2">{e}</p>
                                                                                   </div>
                                                                                   <div className="mt-2">
                                                                                       <input type="file" hidden />
                                                                                       <button type="submit"><i className="fa fa-trash"></i></button>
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
                            </div>
                            <div className="p-4 pb-6 bg-white shadow-md rounded mt-6">
                                <h6 className="text-xl font-normal leading-normal mt-0 mb-2 text-blueGray-800">
                                    Product Price
                                </h6>
                                <div>
                                    <InputGroups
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
