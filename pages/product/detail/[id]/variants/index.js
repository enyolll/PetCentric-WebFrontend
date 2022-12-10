import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router, { useRouter } from "next/router";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";


const HEADER = {
    accept: 'application/json',
    authorization: 'Bearer ' + parseCookies().token,
}


const tableVariants = [
  {name: 'no', text: 'No.'},
  {name: `product_gallery?.image_url`, text: 'Image',  render: item => Images(item)},
  {name: 'attribute1', text: 'variant 1'},
  {name: `attribute2`, text: 'Variant 2'},
  {name: 'sku', text: 'SKU'},
  {name: 'price', text: 'Price'},
  {name: 'stock', text: 'Stock'},
  {name: 'weight', text: 'Weight'},
  {name: 'is_default', text: 'Is Default', render: item => IsDefault(item)},
  {name: 'is_active', text: 'Is Active', render: item => Status(item)},
  {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]

const tableGallery = [
    {name: 'no', text: 'No.'},
    {name: `image_url`, text: 'Image',  render: item => Images(item)},
    {name: 'is_default', text: 'Is Default', render: item => IsDefault(item)},
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]


const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}

export default function ProductDetail() {
    const color = "light"

    const user = useContext(UserContext)
    const router = useRouter()
    const idProduct  = router.query.id

    const [dataState, setDataState] = useState([])
    const [detailProduct, setDetailProduct] = useState([])
    const [variants, setVariants] = useState([])
    const [imageGallery, setImageGallery] = useState([])
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false)
    const [modalCreateVariantIsOpen, setModalCreateVariantIsOpen] = useState(false)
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
                if(res.status === 200){
                    setIsLoading(false)
                    return res.json()
                }else{
                    console.log('not 200')
                }
            })
            .then(res => {
                // const variant1 = typeof res.data.variants !== 'object' ? JSON.parse(res.data.variants)[0] : res.data.variants[0]
                // const variant2 = typeof res.data.variants !== 'object' ? JSON.parse(res.data.variants)[1] : res.data.variants[1]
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

    const handleDeleteVariant = async(idVariant)  => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/variant/${idVariant}`,{
            method: 'DELETE',
            headers: HEADER
        })
            .then(res => {
                if(res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if(res.code === 200){
                    fetchDetailProducts()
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

    const handleDeleteGallery = async(idGallery)  => {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/product/${idProduct}/gallery/${idGallery}`,{
            method: 'DELETE',
            headers: HEADER
        })
            .then(res => {
                if(res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if(res.code === 200){
                    fetchDetailProducts()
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
                                        Detail Product
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">

                            <hr />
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
                                                { detailProduct.title }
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
                                                { detailProduct.partner }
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
                                                { detailProduct.category }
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
                                                { detailProduct.description }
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
                                                { detailProduct.publishedAt === null ? 'Product not yet published' : detailProduct.publishedAt }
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
                                               { detailProduct.statusDesc }
                                            </h6>
                                        </td>
                                    </tr>
                                </table>
                            </div>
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
                                        List Variants
                                    </h3>
                                    <div className="">
                                        {checkPermission(user, 'create color') &&
                                            <Button
                                                onClick={() =>  setModalCreateVariantIsOpen(true)}
                                            >
                                                Create Variants
                                            </Button>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">

                            <hr />
                            <Table
                                columns={tableVariants}
                                rows={variants}
                                setRows={setVariants}
                                onDeleteCallback={checkPermission(user, 'delete product')
                                    ? (itemId) => handleVariantDeleteConfirmation(itemId)
                                    : undefined
                                }
                                // onShowCallback={checkPermission(user, 'edit variants')
                                //     ? (item) =>  router.push(`/product/detail/${item.id}/variants`)//openEditModal(item)
                                //     : undefined
                                // }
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
                                        {checkPermission(user, 'create color') &&
                                            <Button
                                                onClick={() =>  router.push('/product/create')}
                                            >
                                                Create Gallery
                                            </Button>
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">
                            <hr />
                            <Table
                                columns={tableGallery}
                                rows={imageGallery}
                                setRows={setImageGallery}
                                onDeleteCallback={checkPermission(user, 'delete gallery')
                                    ? (itemId) => handleGalleryDeleteConfirmation(itemId)
                                    : undefined
                                }
                            />
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}

function Images(props) {
    return <img
        src={props.product_gallery?.image_url || props.image_url}
        className="shadow object-cover rounded h-16 w-16 border-none"
        alt={props.product_gallery?.image_ur || props.image_url}/>
    ;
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
  </span> ;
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
            'No Default' :
            props.is_default === 1 ?
                'Set Default' :
                ''
    }
  </span> ;
}

function StatusProduct(props) {
    return <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded uppercase last:mr-0 mr-1 ${props === 0 ?
        'text-blueGray-600 bg-blueGray-200' :
        props === 1 ?
            'text-orange-600 bg-orange-200' :
            props ===  2 ?
                'text-emerald-600 bg-emerald-200' :
                props ===  3 ?
                    'text-red-600 bg-red-200' :
                    ''} 
                  `}>{
        props === 0 ?
            'Draft' :
            props === 1 ?
                'Pending' :
                props ===  2 ?
                    'Approved' :
                    props ===  3 ?
                        'Rejected' :
                        ''
    }
  </span> ;
}

ProductDetail.layout = Admin;