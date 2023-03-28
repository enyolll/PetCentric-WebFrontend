import {useState, useEffect, useContext} from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, {parseCookies} from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import UserContext from "contexts/UserContext";
import swal from 'sweetalert'
import FormatDateYMD from "Utils/Date/FormatDateYMD";

import {
    Gmaps,
    Marker,
    InfoWindow,
    Circle
} from 'react-gmaps';
import InputGmaps from "components/Input/InputGmaps";

const HEADER = {
    accept: "application/json",
    authorization: "Bearer " + parseCookies().token,
};


const getPartnersData = async (callback) => {
    const cookies = parseCookies()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
        method: 'GET',
        headers: {
            accept: 'application/json',
            authorization: 'Bearer ' + cookies.token,
        }

    })
        .then(res => {
            if (res.status === 200) {
                return res.json()
            } else {
                console.log('not 200')
                if (res.status === 401) {
                    router.push('/auth/login')
                } else {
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
            callback(addedIndex)
        })
}

const checkPermission = (userContext, permissionName) => {
    return (userContext?.roles[0]?.name === 'Super Admin' || userContext?.permissions.map(item => item.name).includes(permissionName))
}


const columnsTable = [
    {name: 'no', text: 'No.'},
    {name: 'partner_name', text: 'Name'},
    {name: 'address', text: 'Address'},
    {name: 'province?.province_name', text: 'Province'},
    {name: 'city?.city_name', text: 'City'},
    {name: 'district?.district_name', text: 'District'},
    {name: 'telp', text: 'Telpon'},
    {
        name: 'services', text: 'Service', render: row => row?.services?.map(service => (
            <li>{service.service_name}</li>
        ))
    },
    {name: 'created_at', text: 'Created At', render: item => FormatDateYMD(item.created_at)},
]
export default function Partner() {
    const color = "light"

    const user = useContext(UserContext);

    const [partners, setPartners] = useState([])
    const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
    const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
    const [coords, setCoords] = useState({
        lat: 0,
        lng: 0
    })

    const [provinceOptions, setProvinceOptions] = useState([])
    const [cityOptions, setCityOptions] = useState([])
    const [districtOptions, setDistrictOptions] = useState([])
    const [serviceOptions, setServiceOptions] = useState([])

    const [dataState, setDataState] = useState({
        partner_name: '',
        address: '',
        telp: '',
        province_id: '',
        postcode: '',
        city_id: '',
        district_id: '',
        service: [],
    });
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        updateServiceData()
        fetchProvinces()
        fetchService()
    }, []);

    useEffect(() => {
        setDataState({
            ...dataState,
            lat: coords.lat,
            lng: coords.lng
        })
    }, [coords]);

    useEffect(() => {
        if (modalCreateIsOpen || modalEditIsOpen)
            setError('')
    }, [modalCreateIsOpen, modalEditIsOpen])

    const fetchService = async () => {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/service`,
            {
                method: "GET",
                headers: HEADER,
            }
        )
            .then((res) => {
                if (res.status === 200) {
                    return res.json();
                } else {
                    console.log("not 200");
                    if (res.status === 401) {
                        router.push("/auth/login");
                    } else {
                        router.push("/500");
                    }
                }
            })
            .catch((err) => console.error(err))
            .then((res) => {

                const services = res.data.map(service => ({
                    label: service.service_name,
                    value: service.id
                }))
                console.log(services)
                setServiceOptions(services)

            });
    };

    const fetchProvinces = async () => {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/province`,
            {
                method: "GET",
                headers: HEADER,
            }
        )
            .then((res) => {
                if (res.status === 200) {
                    return res.json();
                } else {
                    console.log("not 200");
                    if (res.status === 401) {
                        router.push("/auth/login");
                    } else {
                        router.push("/500");
                    }
                }
            })
            .catch((err) => console.error(err))
            .then((res) => {

                const provinces = res.data.map(province => ({
                    label: province.province_name,
                    value: province.id
                }))
                console.log(provinces)
                setProvinceOptions(provinces)

            });
    };

    const fetchCities = async (idProvince) => {
        if(!idProvince) return
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/province/${idProvince}`,
            {
                method: "GET",
                headers: HEADER,
            }
        )
            .then((res) => {
                if (res.status === 200) {
                    return res.json();
                } else {
                    console.log("not 200");
                    if (res.status === 401) {
                        router.push("/auth/login");
                    } else if(res.status === 400){
                        console.log('no cities data', res?.data.msg);
                    } else {
                        router.push("/500");
                    }
                }
            })
            .catch((err) => console.error(err))
            .then((res) => {

                const cities = res?.data?.cities?.map(city => ({
                    label: city.city_name,
                    value: city.id
                }))
                if(!cities) return
                console.log(cities)
                setCityOptions(cities)

            });
    };

    const fetchDistricts = async (idCity) => {
        if(!idCity) return
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/city/${idCity}`,
            {
                method: "GET",
                headers: HEADER,
            }
        )
            .then((res) => {
                if (res.status === 200) {
                    return res.json();
                } else {
                    console.log("not 200");
                    if (res.status === 401) {
                        router.push("/auth/login");
                    } else if(res.status === 400){
                        console.log('no district data', res?.message);
                    } else {
                        router.push("/500");
                    }
                }
            })
            .catch((err) => console.error(err))
            .then((res) => {

                const districts = res?.data?.districts?.map(district => ({
                    label: district.district_name,
                    value: district.id
                }))
                if(!districts) return
                console.log(districts)
                setDistrictOptions(districts)

            });
    };

    const handleSelectCities = (val) => {
        fetchCities(val.value)
        setDataState({
            ...dataState,
            province_id: val.value,
        })
    }

    const handleSelectDistrict = (val) => {
        setDataState({
            ...dataState,
            city_id: val.value
        })
        fetchDistricts(val.value)
    }


    const updateServiceData = () => {
        getPartnersData((data) => {
            setPartners(data)
        });
    }

    const openEditModal = async (partner) => {
        await fetchCities(partner?.province_id || '')
        await fetchDistricts(partner?.city_id || '')

        setDataState({
            id: partner.id,
            partner_name: partner.partner_name,
            address: partner.address,
            telp: partner.telp,
            lat: partner.lat,
            lng: partner.long,
            postcode: partner.postcode,
            province_id: partner.province?.id,
            city_id: partner.city?.id,
            district_id: partner.district?.id,
            service: partner.services?.map(service => service.id),
        })
        setCoords({
            lat: partner.lat,
            lng: partner.long,
        })

        setModalEditIsOpen(true)
    }

    const handleChangeField = e => {
        setDataState({
            ...dataState,
            [e.target.name]: e.target.value
        })
    }

    const handleDragMarker = e => {
        const lng = e.latLng.lng()
        const lat = e.latLng.lat()
        // console.log('marker', lng, lat, dataState)
        // // its not working
        // setDataState({
        //     ...dataState,
        //     mepo_latitude: lat,
        //     mepo_longitude: lng,
        // })
        // // alternative solution
        setCoords({
            lat: lat,
            lng: lng
        })
    }


    const handleSearch = locations => {
        setCoords({
            lat: locations[0].geometry.location.lat(),
            lng: locations[0].geometry.location.lng(),
        })
        setDataState({
            ...dataState,
            lat: coords.lat,
            lng: coords.lng
        })
        console.log(locations[0])
        // console.log(data)
        // console.log(coords)
    }


    const handleSubmitCreate = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        if (!!dataState.lat === false || dataState.lng === false) {
            document?.querySelector('div[type=modal]')?.scrollIntoView({behavior: "smooth"})// window.scroll(0,0)
            setError('The coordinate maps lat and lng is required.')
            setIsLoading(false)
            return false
        }

        const cookies = parseCookies()
        // console.log(cookies)
        var formData = new FormData();
        formData.append("partner_name", dataState.partner_name);
        formData.append("address", dataState.address);
        formData.append("telp", dataState.telp);
        formData.append("postcode", dataState.postcode);
        formData.append("province_id", dataState.province_id);
        formData.append("city_id", dataState.city_id);
        formData.append("district_id", dataState.district_id);
        formData.append("lat", dataState.lat || '');
        formData.append("long", dataState.lng || '');
        dataState.service.forEach((value, index) => {
            formData.append("services[]", value);
        })

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`, {
            method: 'POST',
            body: formData,
            headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + cookies.token,
            }
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    updateServiceData()
                    console.log('success')
                    setModalCreateIsOpen(false)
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


    const handleSubmitEdit = async e => {
        e.preventDefault()

        setIsLoading(true)
        setError('')

        const cookies = parseCookies()
        // console.log(cookies)

        var formData = new FormData();
        formData.append("partner_name", dataState.partner_name);
        // formData.append("address", dataState.address);
        // formData.append("telp", dataState.telp);
        formData.append("lat", dataState.lat || '');
        formData.append("long", dataState.lng || '');
        formData.append("postcode", dataState.postcode);
        formData.append("province_id", dataState.province_id);
        formData.append("city_id", dataState.city_id);
        formData.append("district_id", dataState.district_id);
        dataState.service.forEach((value, index) => {
            formData.append("services[]", value);
        })

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${dataState.id}`, {
            method: 'POST',
            body: formData,
            headers: {
                accept: 'application/json',
                authorization: 'Bearer ' + cookies.token,
            }
        })
            .then(res => res.json())
            .then(res => {
                if (res.code === 200) {
                    updateServiceData()
                    console.log('success')
                    setModalEditIsOpen(false)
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
                        const deletedUser = await handleDelete(id)
                        // console.log(await deletedUser)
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


    const handleDelete = async (id) => {
        const cookies = parseCookies()

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner/${id}`, {
            method: 'DELETE',
            headers: {
                authorization: 'Bearer ' + cookies.token,
            }
        })
            .then(res => {
                console.log(res.status)
                if (res.status !== 200)
                    throw Error
                return res.json()
            })
            .then(res => {
                if (res.code === 200) {
                    updateServiceData()
                    console.log('success')
                } else {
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
                                        Partner Data
                                    </h3>
                                    <div className="">
                                        {checkPermission(user, 'create partner') &&
                                            <Button
                                                onClick={() => setModalCreateIsOpen(true)}
                                            >
                                                Create
                                            </Button>
                                        }
                                        {/* <Link href="/partner/create">
                      <Button>Create</Button>
                    </Link> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full">

                            <hr/>
                            <Table
                                columns={columnsTable}
                                rows={partners}
                                setRows={setPartners}
                                onEditCallback={checkPermission(user, 'edit partner')
                                    ? (item) => openEditModal(item)
                                    : undefined
                                }
                                onDeleteCallback={checkPermission(user, 'delete partner')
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
                title="Create Partner"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
                    <InputGroups
                        name="partner_name"
                        label="Name *"
                        placeholder="Partner Name"
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />
                    <InputGroups
                        name="address"
                        label="Address *"
                        placeholder="Partner Address"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="postcode"
                        label="Postcode *"
                        placeholder="Postcode"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="telp"
                        label="Phone Number *"
                        placeholder="Partner Phone Number"
                        onChange={handleChangeField}
                        required
                    />
                    <InputGmaps
                        label="Location"
                        coords={coords}
                        onPlacesChanged={handleSearch}
                        handleDragMarker={handleDragMarker}
                    />
                    <SelectGroup
                        label="Provinces *"
                        name="province_id"
                        options={provinceOptions}
                        onChange={handleSelectCities}
                    />

                    <SelectGroup
                        label="City *"
                        name="city_id"
                        options={cityOptions}
                        onChange={handleSelectDistrict}
                    />

                    <SelectGroup
                        label="District *"
                        name="district_id"
                        options={districtOptions}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                district_id: option.value,
                            })
                        }}
                    />
                    <SelectGroup
                        isMulti={true}
                        label="Service *"
                        name="service"
                        options={serviceOptions}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                service: option.map(item => item.value)
                            })
                        }}
                    />

                    <Button
                        type="submit"
                        disabled={isLoading}
                    >Submit</Button>

                </form>
            </RegularModal>


            {/* edit modal */}
            <RegularModal
                isOpen={modalEditIsOpen}
                setIsOpen={setModalEditIsOpen}
                title="Edit Partner"
            >
                {/* form */}
                <div className="text-center text-red-500">
                    {error && (<span>{error}</span>)}
                </div>
                <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
                    <InputGroups
                        name="partner_name"
                        label="Name *"
                        defaultValue={dataState.partner_name}
                        placeholder="Partner Name"
                        onChange={handleChangeField}
                        required
                        autoFocus
                    />
                    <InputGroups
                        name="address"
                        label="Address *"
                        defaultValue={dataState.address}
                        placeholder="Partner Address"
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="postcode"
                        label="Postcode *"
                        placeholder="Postcode"
                        defaultValue={dataState.postcode}
                        onChange={handleChangeField}
                        required
                    />

                    <InputGroups
                        name="telp"
                        label="Phone Number *"
                        placeholder="Partner Phone Number"
                        defaultValue={dataState.telp}
                        onChange={handleChangeField}
                        required
                    />
                    <InputGmaps
                        label="Location"
                        coords={coords}
                        onPlacesChanged={handleSearch}
                        handleDragMarker={handleDragMarker}
                    />
                    <SelectGroup
                        label="Province *"
                        name="province_id"
                        options={provinceOptions}
                        defaultValue={provinceOptions.find(province => province.value === dataState?.province_id)}
                        onChange={handleSelectCities}
                    />
                    <SelectGroup
                        label="City *"
                        name="city_id"
                        options={cityOptions}
                        defaultValue={cityOptions?.find(city => city.value === dataState?.city_id)}
                        onChange={handleSelectDistrict}
                    />
                    <SelectGroup
                        label="District *"
                        name="district"
                        options={districtOptions}
                        defaultValue={districtOptions?.find(district => district.value === dataState?.district_id)}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                district_id: option.value
                            })
                        }}
                    />
                    <SelectGroup
                        isMulti={true}
                        label="Service *"
                        name="service"
                        options={serviceOptions}
                        // defaultValue={partner.services.map(item => ({value:item.id, label:item.service_name}))}
                        defaultValue={serviceOptions.filter(option => dataState.service?.includes(option.value))}
                        onChange={option => {
                            setDataState({
                                ...dataState,
                                service: option.map(item => item.value)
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

Partner.layout = Admin;
