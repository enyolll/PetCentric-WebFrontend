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

    const [isVariant, setVariant] = useState(false)
    const [listVariants, setListVariants] = useState(['var1', 'var2'])
console.log("halloo")
    const addVariants = (val) => {
        setListVariants(current => [...current, val])
    }

    const deleteVariant = (val) => {
        setListVariants(listVariants.slice(0 - val))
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
                                    <button hidden={isVariant} onClick={() => setVariant(true)} className="text-blueGray-500 bg-transparent border border-solid border-blueGray-500 hover:bg-blueGray-500 hover:text-white active:bg-blueGray-600 font-bold uppercase text-xs px-4 py-2 rounded outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" type="button">
                                        Add Variant
                                    </button>
                                </div>
                                <div hidden={!isVariant}>
                                    {listVariants.map((element, index) => {
                                       return <div className="grid grid-cols-3 gap-4">
                                           <SelectGroup
                                               className="mr-4"
                                               label={`Type Variant #${index+1}`}
                                               name={`keyVariant${index+1}`}
                                               required
                                           />
                                           <div className="mr-4">
                                               <InputGroups
                                                   placeholder="Add variant colors"
                                                   label={`Value Variant #${index+1}`}
                                                   name={`valVariant${index+1}`}
                                                   required
                                                   autoFocus
                                               />
                                           </div>
                                           <div className="mr-4 mt-5">
                                               {
                                                   index === 0 || index === 1 ? <Button disabled>Delete</Button> :  <Button onClick={() => deleteVariant(index)}>Delete</Button>
                                               }
                                           </div>
                                       </div>
                                    })}
                                    <Button onClick={addVariants}>Add</Button>
                                    {/*<div className="grid grid-cols-3 gap-4">*/}
                                    {/*    <SelectGroup*/}
                                    {/*        className="mr-4"*/}
                                    {/*        label="Type Variant #1"*/}
                                    {/*        name="variant1"*/}
                                    {/*        required*/}
                                    {/*    />*/}
                                    {/*    <div className="mr-4">*/}
                                    {/*        <InputGroups*/}
                                    {/*            label="Value Variant #1"*/}
                                    {/*            name="value_variant1"*/}
                                    {/*            placeholder="Add variant colors"*/}
                                    {/*            required*/}
                                    {/*            autoFocus*/}
                                    {/*        />*/}
                                    {/*    </div>*/}
                                    {/*    <div className="mr-4 mt-5">*/}
                                    {/*        <Button*/}
                                    {/*            disabled*/}
                                    {/*        >*/}
                                    {/*            Add*/}
                                    {/*        </Button>*/}
                                    {/*    </div>*/}
                                    {/*</div>*/}
                                    {/*<div className="grid grid-cols-3 gap-4">*/}
                                    {/*    <SelectGroup*/}
                                    {/*        className="mr-4"*/}
                                    {/*        label="Type Variant #2"*/}
                                    {/*        name="variant2"*/}
                                    {/*        required*/}
                                    {/*    />*/}
                                    {/*    <div className="mr-4">*/}
                                    {/*        <InputGroups*/}
                                    {/*            label="Value Variant #2"*/}
                                    {/*            name="value_variant2"*/}
                                    {/*            placeholder="Add variant colors"*/}
                                    {/*            required*/}
                                    {/*            autoFocus*/}
                                    {/*        />*/}
                                    {/*    </div>*/}
                                    {/*    <div className="mr-4 mt-5">*/}
                                    {/*        <Button*/}
                                    {/*            disabled*/}
                                    {/*        >*/}
                                    {/*            Add*/}
                                    {/*        </Button>*/}
                                    {/*    </div>*/}
                                    {/*</div>*/}
                                    {/*<div className="grid grid-cols-3 gap-4">*/}
                                    {/*    <SelectGroup*/}
                                    {/*        className="mr-4"*/}
                                    {/*        label="Type Variant #1"*/}
                                    {/*        name="variant1"*/}
                                    {/*        required*/}
                                    {/*    />*/}
                                    {/*    <div className="mr-4">*/}
                                    {/*        <InputGroups*/}
                                    {/*            label="Value Variant #1"*/}
                                    {/*            name="value_variant1"*/}
                                    {/*            placeholder="Add variant colors"*/}
                                    {/*            required*/}
                                    {/*            autoFocus*/}
                                    {/*        />*/}
                                    {/*    </div>*/}
                                    {/*    <div className="mr-4 mt-5">*/}
                                    {/*        <Button*/}
                                    {/*        >*/}
                                    {/*            Add*/}
                                    {/*        </Button>*/}
                                    {/*    </div>*/}
                                    {/*</div>*/}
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
