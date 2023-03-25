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
import swal from "sweetalert";
import FormatDateYMD from "Utils/Date/FormatDateYMD";

const HEADER = {
    accept: "application/json",
    authorization: "Bearer " + parseCookies().token,
};

export default function Shipping() {
    const color = "light";

    const [shipping, setShipping] = useState([]);
    const [countShipping, setCountShipping] = useState('');
    const [partnerData, setPartnerData] = useState([]);
    const [collapse, setCollapse] = useState([]);

    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);


    useEffect(() => {
        fetchPartners();
        fetchExpeditions();
    }, []);

    useEffect(() => {
        const dataShipping = []
        shipping.map((item, index) => {
            if (item.status) {
                dataShipping.push(item)
            }
        });
        console.log(dataShipping.length)
        setCountShipping(dataShipping.length)
    }, [shipping]);

    const fetchPartners = async () => {
        setIsLoading(true);
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`,
            {
                method: "GET",
                headers: HEADER,
            }
        )
            .then((res) => {
                if (res.status === 200) {
                    setIsLoading(false);
                    return res.json();
                } else {
                    console.log("not 200");
                }
            })
            .then((res) => {
                setPartnerData(res.data[0]);
            })
            .catch((err) => console.error(err));
    };

    const fetchExpeditions = async () => {
        setIsLoading(true);
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_ekspedisi`, {
            method: "GET",
            headers: HEADER,
        })
            .then((res) => {
                if (res.status === 200) {
                    setIsLoading(false);
                    return res.json();
                } else {
                    console.log("not 200");
                }
            })
            .then((res) => {
                setShipping(res.data);
            })
            .catch((err) => console.error(err));
    };
    const handleSubmitEdit = async (e) => {
        e.preventDefault();

        setIsLoadingUpdate(true);
        setError("");

        const formData = new FormData();
        formData.append("partner_id", partnerData.id);

        shipping.map((item, index) => {
            if (item.status) {
                formData.append(`ekspedisi[${index}][ekspedisi_id]`, item.id);
                formData.append(`ekspedisi[${index}][code]`, item.code);
            }
        });

        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner_has_ekspedisi/${partnerData.id}`,
            {
                method: "POST",
                body: formData,
                headers: HEADER,
            }
        )
            .then((res) => res.json())
            .then((res) => {
                if (res.code === 200) {
                    fetchExpeditions();
                } else {
                    setError(res.msg);
                    if (res.code === 401) {
                        router.push("/auth/login");
                    }
                }
            })
            .finally(() => {
                setIsLoadingUpdate(false);
            });
    };

    const setCollapseShow = (index) => {
        if (collapse === index) {
            return setCollapse(null);
        }
        setCollapse(index);
    };

    const handleCheck = (id) => {
        const updatedItems = shipping.map(item => {
            if (item.id === id) {
                return {...item, status: !item.status};
            }
            return item;
        });
        setShipping(updatedItems);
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
                                        Shipping Service
                                    </h3>
                                    <div>
                                        <Button
                                            onClick={handleSubmitEdit}
                                            disabled={countShipping < 2 || isLoadingUpdate}
                                        >
                                            Save
                                        </Button>

                                    </div>
                                </div>
                            </div>
                        </div>
                        {!isLoading ? (
                            <div className="relative w-full">
                                <hr/>
                                <div className="grid grid-cols-3 p-8" style={{gap: "30px"}}>
                                    {shipping.map((item, index) => {
                                        return (
                                            <div
                                                style={{ width: '100%', height: collapse === index ? 'auto' : '100px' }}
                                                className={`relative flex flex-col justify-center min-w-0 break-words w-full mb-6 shadow-lg rounded p-5`}
                                            >
                                                <div className="flex justify-between items-center">
                                                    <div className="flex">
                                                        <label key={item.id} className="flex"
                                                               htmlFor={`ckecked_${index}`}>
                                                            <input
                                                                id={`ckecked_${index}`}
                                                                type="checkbox"
                                                                checked={item.status}
                                                                onChange={() => handleCheck(item.id)}
                                                            />
                                                            <img
                                                                className="h-6 mr-3 ml-3 self-center"
                                                                src="https://www.jne.co.id/frontend/images/material/logo.jpg"
                                                                alt=""
                                                            />
                                                            <p className="font-semibold text-lg">
                                                                {item.ekspedisi_name}
                                                            </p>
                                                            <p className="text-md"></p>
                                                        </label>
                                                    </div>
                                                    <div
                                                        className="self-center"
                                                        onClick={() => setCollapseShow(index)}
                                                    >
                                                        {collapse === index ? (
                                                            <i className="fa fa-light fa-angle-up"></i>
                                                        ) : (
                                                            <i className="fa fa-light fa-angle-down"></i>
                                                        )}
                                                    </div>
                                                </div>
                                                {collapse === index ? (
                                                    <div className="mt-3">
                                                        <hr className="mb-3"/>
                                                        {item.ekspedisi_service.length > 0
                                                            ? item.ekspedisi_service.map((subItem) => {
                                                                return <li>{subItem.name}</li>;
                                                            })
                                                            : "Empty data services"}
                                                    </div>
                                                ) : (
                                                    ""
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : <div className="flex justify-center p-5">Loading...</div>}
                    </div>
                </div>
            </div>
        </>
    );
}

Shipping.layout = Admin;
