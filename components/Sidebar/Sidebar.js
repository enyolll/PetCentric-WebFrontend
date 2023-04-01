import React, {useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/router";

// import NotificationDropdown from "components/Dropdowns/NotificationDropdown.js";
import UserDropdown from "components/Dropdowns/UserDropdown.js";
import MenuItem from "./MenuItem";
import UserContext from "contexts/UserContext";
import Image from "next/image";

const checkPermission = (userContext, permissionName) => {
    return (
        userContext?.roles[0]?.name === "Super Admin" ||
        userContext?.permissions.map((item) => item.name).includes(permissionName)
    );
};

// const menu = [
//   {text : 'Dashboard', url : '/', permission : null,},
//   {
//     text : 'User Management', url : '#userManagement', permission : null,
//     child : [
//       {text : 'User', url : '/user', permission : 'read user'},
//       {text : 'Role', url : '/role', permission : 'read role'},
//       {text : 'Privilege', url : '/privilege', permission : 'read privilege'},
//       {text : 'Customer', url : '/customer', permission : 'read Customer'},
//     ]
//   },
//   {
//     text : 'Partner', url : '#partner', permission : null,
//     child : [
//       {text : 'Partner', url : '/partner', permission : 'read partner'},
//       {text : 'Treatment', url : '/treatment', permission : 'read treatment'},
//       {text : 'Groomer', url : '/groomer', permission : 'read groomer'},
//       {text : 'Doctor', url : '/doctor', permission : 'read doctor'},
//       {text : 'Schedule', url : '/schedule', permission : 'read schedule'},
//     ]
//   },
//   {
//     text : 'Master', url : '#master', permission : null,
//     child : [
//       {text : 'City', url : '/city', permission : 'read city'},
//       {text : 'Pet Category', url : '/pet-category', permission : 'read pet category'},
//       {text : 'Service', url : '/service', permission : 'read service'},
//       {text : 'Treatment category', url : '/treatment-category', permission : 'read treatment category'},
//       {text : 'Membership', url : '/membership', permission : 'read memberships'},
//       {text : 'Breed', url : '/breed', permission : 'read breed'},
//       {text : 'Health Status', url : '/health-status', permission : 'read breed'},
//     ]
//   },
//   {
//     text : 'Transaction', url : '#transaction', permission : null,
//     child : [
//       {text : 'Booking', url : '/booking', permission : 'read booking'},
//       {text : 'History', url : '/transaction', permission : 'read history transaction'},
//       {text : 'Membership', url : '/transaction-membership', permission : 'transaction memberships'},
//     ]
//   },

// ]

export default function Sidebar() {
    const [collapseShow, setCollapseShow] = React.useState("hidden");
    const router = useRouter();
    const user = React.useContext(UserContext);
    console.log("user", user);
    const userPermissions = user?.permissions.map((item) => item.name);
    const [isMenuOpen, setIsMenuOpen] = React.useState({
        partner: false,
        master: false,
        menu: false,
        service: false,
        shipment: false,
        marketplaceManagement: false,
        petInformation: false,
        transaction: false,
        userManagement: false,
    });

    useEffect(() => {
        // window.location.hash = keys(isMenuOpen.find(item => item === true))[0]
        if (
            ["/user", "/operator", "/role", "/privilege", "/customer"].includes(
                window.location.pathname
            )
        ) {
            setIsMenuOpen({...isMenuOpen, userManagement: true});
        }
        if (["/product", "/product/create"].includes(window.location.pathname)) {
            setIsMenuOpen({...isMenuOpen, marketplaceManagement: true});
        }
        if (
            ["/partner", "/treatment", "/groomer", "/doctor", "/schedule"].includes(
                window.location.pathname
            )
        ) {
            setIsMenuOpen({...isMenuOpen, partner: true});
        }
        if (
            ["/service", "/membership", "treatment-category"].includes(
                window.location.pathname
            )
        ) {
            setIsMenuOpen({...isMenuOpen, master: true});
        }
        if (
            ["/city", "/district", "/expedition"].includes(window.location.pathname)
        ) {
            setIsMenuOpen({...isMenuOpen, menu: true});
        }
        if (["/marketing/promo"].includes(window.location.pathname)) {
            setIsMenuOpen({...isMenuOpen, marketing: true});
        }
        if (
            [
                "/pet-category",
                "/breed",
                "/color",
                "hair-type",
                "health-status",
            ].includes(window.location.pathname)
        ) {
            setIsMenuOpen({...isMenuOpen, petInformation: true});
        }
        if (
            ["/booking", "/transaction", "/transaction-membership"].includes(
                window.location.pathname
            )
        ) {
            setIsMenuOpen({...isMenuOpen, transaction: true});
        }
    }, []);

    // const [userPermissions, setUserPermissions] = React.useState([]);

    // React.useEffect(() => {
    //   setUserPermissions(user?.permissions?.map(item => item.name))
    //   console.log('userPermissions', userPermissions)
    // }, []);
    return (
        <>
            <nav
                className="md:left-0 md:block md:fixed md:top-0 md:bottom-0 md:overflow-y-auto md:flex-row md:flex-nowrap md:overflow-hidden shadow-xl bg-white flex flex-wrap items-center justify-between relative md:w-72 z-10 py-4 px-6">
                <div
                    className="md:flex-col md:items-stretch md:min-h-full md:flex-nowrap px-0 flex flex-wrap items-center justify-between w-full mx-auto">
                    {/* Toggler */}
                    <button
                        className="cursor-pointer text-black opacity-50 md:hidden px-3 py-1 text-xl leading-none bg-transparent rounded border border-solid border-transparent"
                        type="button"
                        onClick={() => setCollapseShow("bg-white m-2 py-3 px-6")}
                    >
                        <i className="fas fa-bars"/>
                    </button>
                    {/* Brand */}
                    <Link href="/">
                        {/* <a
              href="#pablo"
              className="md:block text-left md:pb-2 text-blueGray-600 mr-0 inline-block whitespace-nowrap text-sm uppercase font-bold p-4 px-0"
            >
              PET CENTRIC
            </a> */}
                        <div
                            className="relative md:w-full h-full"
                            style={{height: "30px"}}
                        >
                            <Image
                                src="/img/logo.png"
                                // width="100%"
                                // height="100%"
                                layout="fill"
                                objectFit="contain"
                            />
                        </div>
                    </Link>

                    <hr className="my-4 md:min-w-full"/>
                    {/* User */}
                    <ul className="md:hidden items-center flex flex-wrap list-none">
                        <li className="inline-block relative">
                            {/* <NotificationDropdown /> */}
                        </li>
                        <li className="inline-block relative">
                            <UserDropdown/>
                        </li>
                    </ul>
                    {/* Collapse */}
                    <div
                        className={
                            "md:flex md:flex-col md:items-stretch md:opacity-100 md:relative md:mt-4 md:shadow-none shadow absolute top-0 left-0 right-0 z-40 overflow-y-auto overflow-x-hidden h-auto items-center flex-1 rounded " +
                            collapseShow
                        }
                    >
                        {/* Collapse header */}
                        <div
                            className="md:min-w-full md:hidden block pb-4 mb-4 border-b border-solid border-blueGray-200">
                            <div className="flex flex-wrap">
                                <div className="w-6/12">
                                    <Link href="/">
                                        {/* <a
                      href="#pablo"
                      className="md:block text-left md:pb-2 text-blueGray-600 mr-0 inline-block whitespace-nowrap text-sm uppercase font-bold p-4 px-0"
                    >
                      PET CENTRIC
                    </a> */}
                                        <div
                                            className="relative md:w-full h-full"
                                            style={{height: "30px"}}
                                        >
                                            <Image
                                                src="/img/logo.png"
                                                // width="100%"
                                                // height="100%"
                                                layout="fill"
                                                objectFit="contain"
                                            />
                                        </div>
                                    </Link>
                                </div>
                                <div className="w-6/12 flex justify-end">
                                    <button
                                        type="button"
                                        className="cursor-pointer text-black opacity-50 md:hidden px-3 py-1 text-xl leading-none bg-transparent rounded border border-solid border-transparent"
                                        onClick={() => setCollapseShow("hidden")}
                                    >
                                        <i className="fas fa-times"/>
                                    </button>
                                </div>
                            </div>
                        </div>
                        {/* Form */}
                        {/* <form className="mt-6 mb-4 md:hidden">
              <div className="mb-3 pt-0">
                <input
                  type="text"
                  placeholder="Search"
                  className="border-0 px-3 py-2 h-12 border border-solid  border-blueGray-500 placeholder-blueGray-300 text-blueGray-600 bg-white rounded text-base leading-snug shadow-none outline-none focus:outline-none w-full font-normal"
                />
              </div>
            </form> */}

                        {/* Divider */}
                        {/* <hr className="my-4 md:min-w-full" /> */}
                        {/* Heading */}
                        {/* <h6 className="md:min-w-full text-blueGray-500 text-xs uppercase font-bold block pt-1 pb-4 no-underline">
              Admin Layout Pages
            </h6> */}
                        {/* Navigation */}

                        <ul className="md:flex-col md:min-w-full flex flex-col list-none">
                            <MenuItem name="Dashboard" icon="grip" pathname="/"/>
                            {checkPermission(user, "read booking") && (
                                <MenuItem name="Booking" icon="book-bookmark" pathname="/booking"/>
                            )}
                            {/* {checkPermission(user, "read order") && ( */}
                            <MenuItem name="Order" icon="cart-arrow-down" pathname="/order"/>
                            {/* )} */}
                            {checkPermission(user, "read point") && (
                                <MenuItem name="Point" pathname="/point"/>
                            )}
                            {checkPermission(user, "read memberships") && (
                                <MenuItem name="Membership Transaction" pathname="/transaction-membership"/>
                            )}
                            {(
                              checkPermission(user, "read user") ||
                              checkPermission(user, "read user") ||
                              checkPermission(user, "read role") ||
                              checkPermission(user, "read privilege") 
                            ) && (
                                <li className="items-center">
                                    <div
                                        className="inline-flex justify-between w-full cursor-pointer"
                                        onClick={() => {
                                            setIsMenuOpen({
                                                ...isMenuOpen,
                                                userManagement: !isMenuOpen.userManagement,
                                            });
                                            window.location.hash = "userManagement";
                                        }}>
                                        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">
                                        <i className="fa fa-users-gear mr-2"></i>
                                            User Management
                                        </span>
                                        {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                        <div className='mt-3'>
                                            {
                                                !isMenuOpen.userManagement && "hidden" ?
                                                    <i className="fa fa-chevron-up"></i>
                                                    :
                                                    <i className="fa fa-chevron-down"></i>
                                            }
                                        </div>
                                    </div>
                                    <ul
                                        className={`${
                                            !isMenuOpen.userManagement && "hidden"
                                        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                    >
                                        {checkPermission(user, "read user") && (
                                            <MenuItem name="Admin" pathname="/user"/>
                                        )}
                                        {checkPermission(user, "read user") && (
                                            <MenuItem name="Operator" pathname="/operator"/>
                                        )}
                                        {checkPermission(user, "read role") && (
                                            <MenuItem name="Role" pathname="/role"/>
                                        )}
                                        {checkPermission(user, "read privilege") && (
                                            <MenuItem name="Privilege" pathname="/privilege"/>
                                        )}
                                    </ul>
                                </li>
                              )
                            }
                            {checkPermission(user, "read customer") && (
                                <MenuItem name="Customer" pathname="/customer"/>
                            )}
                            {(
                                checkPermission(user, "read partner") ||
                                checkPermission(user, "read schedule") ||
                                checkPermission(user, "read groomer") ||
                                checkPermission(user, "read doctor") 
                              ) && (
                                <li className="items-center">
                                    <div
                                        className="inline-flex justify-between w-full cursor-pointer"
                                        onClick={() => {
                                            setIsMenuOpen({
                                                ...isMenuOpen,
                                                partner: !isMenuOpen.partner,
                                            });
                                            window.location.hash = "partner";
                                        }}>
                                        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">
                                            <i className="fa fa-shop mr-2"></i>
                                            Partner
                                        </span>
                                        {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                        <div className='mt-3'>
                                            {
                                                !isMenuOpen.partner && "hidden" ?
                                                    <i className="fa fa-chevron-up"></i>
                                                    :
                                                    <i className="fa fa-chevron-down"></i>
                                            }
                                        </div>
                                    </div>
                                    <ul
                                        className={`${
                                            !isMenuOpen.partner && "hidden"
                                        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                    >
                                        {checkPermission(user, "read partner") && (
                                            <MenuItem name="Partner Information" icon="store" pathname="/partner"/>
                                        )}
                                        {checkPermission(user, "read schedule") && (
                                            <MenuItem name="Schedule" icon="calendar-days" pathname="/schedule"/>
                                        )}
                                        {checkPermission(user, "read groomer") && (
                                            <MenuItem name="Groomer" pathname="/groomer"/>
                                        )}
                                        {checkPermission(user, "read doctor") && (
                                            <MenuItem name="Doctor" icon="user-nurse" pathname="/doctor"/>
                                        )}

                                    </ul>
                                </li>
                              )
                            }
                            {(
                              checkPermission(user, "create product") ||
                              checkPermission(user, "read product") // ||
                              // checkPermission(user, "Product Category") ||
                              // checkPermission(user, "Sub Category") ||
                              // checkPermission(user, "variant") 
                            ) && (
                              <li className="items-center">
                                  <div
                                      className="inline-flex justify-between w-full cursor-pointer"
                                      onClick={() => {
                                          setIsMenuOpen({
                                              ...isMenuOpen,
                                              marketplaceManagement: !isMenuOpen.marketplaceManagement,
                                          });
                                          window.location.hash = "marketplaceManagement";
                                      }}>
                                      <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">
                                          <i className="fa fa-box mr-2"></i>
                                          Product
                                      </span>
                                      {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                      <div className='mt-3'>
                                          {
                                              !isMenuOpen.marketplaceManagement && "hidden" ?
                                                  <i className="fa fa-chevron-up"></i>
                                                  :
                                                  <i className="fa fa-chevron-down"></i>
                                          }
                                      </div>
                                  </div>
                                  <ul
                                      className={`${
                                          !isMenuOpen.marketplaceManagement && "hidden"
                                      } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                  >
                                      {checkPermission(user, "create product") && (
                                          <MenuItem name="Add Product" icon="boxes-packing" pathname="/product/create"/>
                                      )}
                                      {checkPermission(user, "read product") && (
                                          <MenuItem name="List Product" icon="boxes-stacked" pathname="/product"/>
                                      )}
                                      {/* {checkPermission(user, "Product Category") && ( */}
                                      <MenuItem name="Product Category" pathname="/product-category"/>
                                      {/* )} */}
                                      {/* {checkPermission(user, "Sub Category") && ( */}
                                      <MenuItem name="Sub Category" pathname="/product-sub-category"/>
                                      {/* {checkPermission(user, "variant") && ( */}
                                      <MenuItem name="Variant" pathname="/variant"/>
                                      {/* )} */}
                                  </ul>
                              </li>
                            )}
                            {(
                              checkPermission(user, "read service") // ||
                              // checkPermission(user, "read treatment") ||
                              // checkPermission(user, "read treatment category") 
                            ) && (
                              <li className="items-center">
                                  <div
                                      className="inline-flex justify-between w-full cursor-pointer"
                                      onClick={() => {
                                          setIsMenuOpen({
                                              ...isMenuOpen,
                                              service: !isMenuOpen.service,
                                          });
                                          window.location.hash = "service";
                                      }}>
                                      <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">Service</span>
                                      {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                      <div className='mt-3'>
                                          {
                                              !isMenuOpen.service && "hidden" ?
                                                  <i className="fa fa-chevron-up"></i>
                                                  :
                                                  <i className="fa fa-chevron-down"></i>
                                          }
                                      </div>
                                  </div>
                                  <ul
                                      className={`${
                                          !isMenuOpen.service && "hidden"
                                      } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                  >
                                      {checkPermission(user, "read service") && (
                                          <MenuItem name="Service Type" pathname="/service"/>
                                      )}
                                      {/* {checkPermission(user, "read treatment") && ( */}
                                          <MenuItem name="Treatment" icon="hospital" pathname="/treatment"/>
                                      {/* )} */}
                                      {/* {checkPermission(user, "read treatment category") && ( */}
                                          <MenuItem
                                              name="Treatment Category"
                                              pathname="/treatment-category"
                                          />
                                      {/* )} */}
                                  </ul>
                              </li>
                            )}

                            {checkPermission(user, "transaction memberships") && (
                                <MenuItem
                                    name="Membership Type"
                                    pathname="/membership"
                                />
                            )}

                            {(
                              checkPermission(user, "read pet category") ||
                              checkPermission(user, "read breed") ||
                              // checkPermission(user, "read color") ||
                              // checkPermission(user, "read hair type") ||
                              checkPermission(user, "read health status") 
                            ) && (
                              <li className="items-center">
                                  <div
                                      className="inline-flex justify-between w-full cursor-pointer"
                                      onClick={() => {
                                          setIsMenuOpen({
                                              ...isMenuOpen,
                                              petInformation: !isMenuOpen.petInformation,
                                          });
                                          window.location.hash = "petInformation";
                                      }}>
                                      <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">
                                          <i className="fa fa-paw mr-2"></i>
                                          Pet Information
                                      </span>
                                      {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                      <div className='mt-3'>
                                          {
                                              !isMenuOpen.petInformation && "hidden" ?
                                                  <i className="fa fa-chevron-up"></i>
                                                  :
                                                  <i className="fa fa-chevron-down"></i>
                                          }
                                      </div>
                                  </div>
                                  <ul
                                      className={`${
                                          !isMenuOpen.petInformation && "hidden"
                                      } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                  >
                                      {checkPermission(user, "read pet category") && (
                                          <MenuItem name="Pet Category" pathname="/pet-category"/>
                                      )}
                                      {checkPermission(user, "read breed") && (
                                          <MenuItem name="Breed" pathname="/breed"/>
                                      )}
                                      {/* {checkPermission(user, "read color") && ( */}
                                          <MenuItem name="Color" pathname="/color"/>
                                      {/* )} */}
                                      {/* {checkPermission(user, "read hair type") && ( */}
                                          <MenuItem name="Hair Type" pathname="/hair-type"/>
                                      {/* )} */}
                                      {checkPermission(user, "read health status") && (
                                          <MenuItem name="Health Status" icon="heart-pulse" pathname="/health-status"/>
                                      )}
                                  </ul>
                              </li>
                            )}

                            {(
                              checkPermission(user, "read expedition") ||
                              checkPermission(user, "read district") ||
                              checkPermission(user, "read city") 
                            ) && (
                              <li className="items-center">
                                  <div
                                      className="inline-flex justify-between w-full cursor-pointer"
                                      onClick={() => {
                                          setIsMenuOpen({
                                              ...isMenuOpen,
                                              shipment: !isMenuOpen.shipment,
                                          });
                                          window.location.hash = "shipment";
                                      }}>
                                      <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">
                                          <i className="fa fa-truck-fast mr-2"></i>
                                          Shipment
                                      </span>
                                      {/* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> */}
                                      <div className='mt-3'>
                                          {
                                              !isMenuOpen.shipment && "hidden" ?
                                                  <i className="fa fa-chevron-up"></i>
                                                  :
                                                  <i className="fa fa-chevron-down"></i>
                                          }
                                      </div>
                                  </div>
                                  <ul
                                      className={`${
                                          !isMenuOpen.shipment && "hidden"
                                      } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}
                                  >
                                      {/*disini*/}
                                      {
                                          user?.partner_id !== null ?
                                              <MenuItem name="Shipping" icon="cart-flatbed" pathname="/shipping"/>
                                              : ''
                                      }
                                      {checkPermission(user, "read expedition") && (
                                          <MenuItem name="Expedition" icon="truck" pathname="/expedition"/>
                                      )}
                                      {checkPermission(user, "read district") && (
                                          <MenuItem name="District" pathname="/district"/>
                                      )}
                                      {checkPermission(user, "read city") && (
                                          <MenuItem name="City" icon="city" pathname="/city"/>
                                      )}
                                  </ul>
                              </li>
                            )}



                            {/* {checkPermission(user, "read promo") && ( */}
                                <MenuItem name="Promotion" icon="percent" pathname="/marketing/promo"/>
                            {/* )} */}
                            {checkPermission(user, "read history transaction") && (
                                <MenuItem name="Transaction History" icon="receipt" pathname="/transaction"/>
                            )}
                            {checkPermission(user, "read news") && (
                                <MenuItem name="Newsletter" icon="book" pathname="/news"/>
                            )}
                            {/*aku*/}

                            {/*<li className="items-center">*/}
                            {/*    <div*/}
                            {/*        className="inline-flex justify-between w-full cursor-pointer"*/}
                            {/*        onClick={() => {*/}
                            {/*            setIsMenuOpen({...isMenuOpen, menu: !isMenuOpen.menu});*/}
                            {/*            window.location.hash = "menu";*/}
                            {/*        }}>*/}
                            {/*        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">Menu</span>*/}
                            {/*        /!* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> *!/*/}
                            {/*        <svg*/}
                            {/*            sidebar-toggle-item=""*/}
                            {/*            className="w-6 h-6 my-auto"*/}
                            {/*            fill="currentColor"*/}
                            {/*            viewBox="0 0 20 20"*/}
                            {/*            xmlns="http://www.w3.org/2000/svg"*/}
                            {/*        >*/}
                            {/*            <path*/}
                            {/*                fill-rule="evenodd"*/}
                            {/*                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"*/}
                            {/*                clip-rule="evenodd"*/}
                            {/*            />*/}
                            {/*        </svg>*/}
                            {/*    </div>*/}
                            {/*    <ul*/}
                            {/*        className={`${*/}
                            {/*            !isMenuOpen.menu && "hidden"*/}
                            {/*        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}*/}
                            {/*    >*/}
                            {/*        */}
                            {/*    </ul>*/}
                            {/*</li>*/}

                            {/*<li className="items-center">*/}
                            {/*    <div*/}
                            {/*        className="inline-flex justify-between w-full cursor-pointer"*/}
                            {/*        onClick={() => {*/}
                            {/*            setIsMenuOpen({*/}
                            {/*                ...isMenuOpen,*/}
                            {/*                marketing: !isMenuOpen.marketing,*/}
                            {/*            });*/}
                            {/*            window.location.hash = "marketing";*/}
                            {/*        }}>*/}
                            {/*        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">Marketing</span>*/}
                            {/*        /!* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> *!/*/}
                            {/*        <svg*/}
                            {/*            sidebar-toggle-item=""*/}
                            {/*            className="w-6 h-6 my-auto"*/}
                            {/*            fill="currentColor"*/}
                            {/*            viewBox="0 0 20 20"*/}
                            {/*            xmlns="http://www.w3.org/2000/svg"*/}
                            {/*        >*/}
                            {/*            <path*/}
                            {/*                fill-rule="evenodd"*/}
                            {/*                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"*/}
                            {/*                clip-rule="evenodd"*/}
                            {/*            />*/}
                            {/*        </svg>*/}
                            {/*    </div>*/}
                            {/*    <ul*/}
                            {/*        className={`${*/}
                            {/*            !isMenuOpen.marketing && "hidden"*/}
                            {/*        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}*/}
                            {/*    >*/}
                            {/*       */}
                            {/*    </ul>*/}
                            {/*</li>*/}

                            {/*<li className="items-center">*/}
                            {/*    <div*/}
                            {/*        className="inline-flex justify-between w-full cursor-pointer"*/}
                            {/*        onClick={() => {*/}
                            {/*            setIsMenuOpen({*/}
                            {/*                ...isMenuOpen,*/}
                            {/*                master: !isMenuOpen.master,*/}
                            {/*            });*/}
                            {/*            window.location.hash = "master";*/}
                            {/*        }}>*/}
                            {/*        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">Master</span>*/}
                            {/*        /!* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> *!/*/}
                            {/*        <svg*/}
                            {/*            sidebar-toggle-item=""*/}
                            {/*            className="w-6 h-6 my-auto"*/}
                            {/*            fill="currentColor"*/}
                            {/*            viewBox="0 0 20 20"*/}
                            {/*            xmlns="http://www.w3.org/2000/svg"*/}
                            {/*        >*/}
                            {/*            <path*/}
                            {/*                fill-rule="evenodd"*/}
                            {/*                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"*/}
                            {/*                clip-rule="evenodd"*/}
                            {/*            />*/}
                            {/*        </svg>*/}
                            {/*    </div>*/}
                            {/*    <ul*/}
                            {/*        className={`${*/}
                            {/*            !isMenuOpen.master && "hidden"*/}
                            {/*        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}*/}
                            {/*    >*/}
                            {/*        {checkPermission(user, "read treatment") && (*/}
                            {/*            <MenuItem name="Treatment" pathname="/treatment"/>*/}
                            {/*        )}*/}
                            {/*        {checkPermission(user, "read treatment category") && (*/}
                            {/*            <MenuItem*/}
                            {/*                name="Treatment Category"*/}
                            {/*                pathname="/treatment-category"*/}
                            {/*            />*/}
                            {/*        )}*/}
                            {/*        {checkPermission(user, "read product category") && (*/}
                            {/*            <MenuItem*/}
                            {/*                name="Product Category"*/}
                            {/*                pathname="/product-category"*/}
                            {/*            />*/}
                            {/*        )}*/}
                            {/*    </ul>*/}
                            {/*</li>*/}


                            {/*<li className="items-center">*/}
                            {/*    <div*/}
                            {/*        className="inline-flex justify-between w-full cursor-pointer"*/}
                            {/*        onClick={() => {*/}
                            {/*            setIsMenuOpen({*/}
                            {/*                ...isMenuOpen,*/}
                            {/*                transaction: !isMenuOpen.transaction,*/}
                            {/*            });*/}
                            {/*            window.location.hash = "transaction";*/}
                            {/*        }}>*/}
                            {/*        <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">Transaction</span>*/}
                            {/*        /!* <span className="text-xs uppercase py-3 font-bold block text-blueGray-700 ">^</span> *!/*/}
                            {/*        <svg*/}
                            {/*            sidebar-toggle-item=""*/}
                            {/*            className="w-6 h-6 my-auto"*/}
                            {/*            fill="currentColor"*/}
                            {/*            viewBox="0 0 20 20"*/}
                            {/*            xmlns="http://www.w3.org/2000/svg"*/}
                            {/*        >*/}
                            {/*            <path*/}
                            {/*                fill-rule="evenodd"*/}
                            {/*                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"*/}
                            {/*                clip-rule="evenodd"*/}
                            {/*            />*/}
                            {/*        </svg>*/}
                            {/*    </div>*/}
                            {/*    <ul*/}
                            {/*        className={`${*/}
                            {/*            !isMenuOpen.transaction && "hidden"*/}
                            {/*        } ml-2 md:flex-col md:min-w-full flex flex-col list-none`}*/}
                            {/*    >*/}


                            {/*        */}

                            {/*    </ul>*/}
                            {/*</li>*/}



                            {/*
              {checkPermission(user, 'read user') &&
                <MenuItem name="User" pathname="/user"/>
              }

              {checkPermission(user, 'read role') &&
                <MenuItem name="Role" pathname="/role"/>
              }

              {checkPermission(user, 'read privilege') &&
                <MenuItem name="Privilege" pathname="/privilege"/>
              }

              {checkPermission(user, 'read city') &&
                <MenuItem name="City" pathname="/city"/>
              }

              {checkPermission(user, 'read pet category') &&
                <MenuItem name="Pet Category" pathname="/pet-category"/>
              }

              {checkPermission(user, 'read service') &&
                <MenuItem name="Service" pathname="/service"/>
              }

              {checkPermission(user, 'read treatment category') &&
                <MenuItem name="Treatment Category" pathname="/treatment-category"/>
              }

              {checkPermission(user, 'read partner') &&
                <MenuItem name="Partner" pathname="/partner"/>
              }

              {checkPermission(user, 'read schedule') &&
                <MenuItem name="Schedule" pathname="/schedule"/>
              }

              {checkPermission(user, 'read memberships') &&
                <MenuItem name="Membership" pathname="/membership"/>
              }

              {checkPermission(user, 'read health status') &&
                <MenuItem name="Health Status" pathname="/health-status"/>
              }

              {checkPermission(user, 'read doctor') &&
                <MenuItem name="Doctor" pathname="/doctor"/>
              }

              {checkPermission(user, 'read breed') &&
                <MenuItem name="Breed" pathname="/breed"/>
              }

              {checkPermission(user, 'read groomer') &&
                <MenuItem name="Groomer" pathname="/groomer"/>
              }

              {checkPermission(user, 'read news') &&
                <MenuItem name="News" pathname="/news"/>
              }

              {checkPermission(user, 'read customer') &&
                <MenuItem name="Customer" pathname="/customer"/>
              }

              {checkPermission(user, 'read booking') &&
              <MenuItem name="Booking" pathname="/booking"/>
              }

              {checkPermission(user, 'read history transaction') &&
                <MenuItem name="History Transaction" pathname="/transaction"/>
              }

              {checkPermission(user, 'read membership') &&
                <MenuItem name="Transaction Membership" pathname="/transaction-membership"/>
              }               */}

                            {/* <li className="items-center">
                <Link href="/admin/settings">
                  <a
                    href="#pablo"
                    className={
                      "text-xs uppercase py-3 font-bold block " +
                      (router.pathname.indexOf("/admin/settings") !== -1
                        ? "text-lightBlue-500 hover:text-lightBlue-600"
                        : "text-blueGray-700 hover:text-blueGray-500")
                    }
                  >
                    <i
                      className={
                        "fas fa-tools mr-2 text-sm " +
                        (router.pathname.indexOf("/admin/settings") !== -1
                          ? "opacity-75"
                          : "text-blueGray-300")
                      }
                    ></i>{" "}
                    Settings
                  </a>
                </Link>
              </li>

              <li className="items-center">
                <Link href="/admin/tables">
                  <a
                    href="#pablo"
                    className={
                      "text-xs uppercase py-3 font-bold block " +
                      (router.pathname.indexOf("/admin/tables") !== -1
                        ? "text-lightBlue-500 hover:text-lightBlue-600"
                        : "text-blueGray-700 hover:text-blueGray-500")
                    }
                  >
                    <i
                      className={
                        "fas fa-table mr-2 text-sm " +
                        (router.pathname.indexOf("/admin/tables") !== -1
                          ? "opacity-75"
                          : "text-blueGray-300")
                      }
                    ></i>{" "}
                    Tables
                  </a>
                </Link>
              </li>

              <li className="items-center">
                <Link href="/admin/maps">
                  <a
                    href="#pablo"
                    className={
                      "text-xs uppercase py-3 font-bold block " +
                      (router.pathname.indexOf("/admin/maps") !== -1
                        ? "text-lightBlue-500 hover:text-lightBlue-600"
                        : "text-blueGray-700 hover:text-blueGray-500")
                    }
                  >
                    <i
                      className={
                        "fas fa-map-marked mr-2 text-sm " +
                        (router.pathname.indexOf("/admin/maps") !== -1
                          ? "opacity-75"
                          : "text-blueGray-300")
                      }
                    ></i>{" "}
                    Maps
                  </a>
                </Link>
              </li> */}
                        </ul>

                        {/* <hr className="my-4 md:min-w-full" />
            <h6 className="md:min-w-full text-blueGray-500 text-xs uppercase font-bold block pt-1 pb-4 no-underline">
              Auth Layout Pages
            </h6>

            <ul className="md:flex-col md:min-w-full flex flex-col list-none md:mb-4">
              <li className="items-center">
                <Link href="/auth/login">
                  <a
                    href="#pablo"
                    className="text-blueGray-700 hover:text-blueGray-500 text-xs uppercase py-3 font-bold block"
                  >
                    <i className="fas fa-fingerprint text-blueGray-400 mr-2 text-sm"></i>{" "}
                    Login
                  </a>
                </Link>
              </li>

              <li className="items-center">
                <Link href="/auth/register">
                  <a
                    href="#pablo"
                    className="text-blueGray-700 hover:text-blueGray-500 text-xs uppercase py-3 font-bold block"
                  >
                    <i className="fas fa-clipboard-list text-blueGray-300 mr-2 text-sm"></i>{" "}
                    Register
                  </a>
                </Link>
              </li>
            </ul>

            <hr className="my-4 md:min-w-full" />
            <h6 className="md:min-w-full text-blueGray-500 text-xs uppercase font-bold block pt-1 pb-4 no-underline">
              No Layout Pages
            </h6>

            <ul className="md:flex-col md:min-w-full flex flex-col list-none md:mb-4">
              <li className="items-center">
                <Link href="/landing">
                  <a
                    href="#pablo"
                    className="text-blueGray-700 hover:text-blueGray-500 text-xs uppercase py-3 font-bold block"
                  >
                    <i className="fas fa-newspaper text-blueGray-400 mr-2 text-sm"></i>{" "}
                    Landing Page
                  </a>
                </Link>
              </li>

              <li className="items-center">
                <Link href="/profile">
                  <a
                    href="#pablo"
                    className="text-blueGray-700 hover:text-blueGray-500 text-xs uppercase py-3 font-bold block"
                  >
                    <i className="fas fa-user-circle text-blueGray-400 mr-2 text-sm"></i>{" "}
                    Profile Page
                  </a>
                </Link>
              </li>
            </ul>

            <hr className="my-4 md:min-w-full" />
            <h6 className="md:min-w-full text-blueGray-500 text-xs uppercase font-bold block pt-1 pb-4 no-underline">
              Documentation
            </h6>
            <ul className="md:flex-col md:min-w-full flex flex-col list-none md:mb-4">
              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/nextjs/colors/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fas fa-paint-brush mr-2 text-blueGray-300 text-base"></i>
                  Styles
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/nextjs/alerts/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-css3-alt mr-2 text-blueGray-300 text-base"></i>
                  CSS Components
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/angular/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-angular mr-2 text-blueGray-300 text-base"></i>
                  Angular
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/js/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-js-square mr-2 text-blueGray-300 text-base"></i>
                  Javascript
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/nextjs/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-react mr-2 text-blueGray-300 text-base"></i>
                  NextJS
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/react/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-react mr-2 text-blueGray-300 text-base"></i>
                  React
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/svelte/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fas fa-link mr-2 text-blueGray-300 text-base"></i>
                  Svelte
                </a>
              </li>

              <li className="inline-flex">
                <a
                  href="https://www.creative-tim.com/learning-lab/tailwind/vue/overview/notus"
                  target="_blank"
                  className="text-blueGray-700 hover:text-blueGray-500 text-sm block mb-4 no-underline font-semibold"
                >
                  <i className="fab fa-vuejs mr-2 text-blueGray-300 text-base"></i>
                  VueJS
                </a>
              </li>
            </ul> */}
                    </div>
                </div>
            </nav>
        </>
    );
}
