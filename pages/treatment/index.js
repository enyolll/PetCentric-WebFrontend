import { useState, useEffect, useContext } from "react";
import Admin from "layouts/Admin.js";
import Button from "components/Atoms/Button";
import nookies, { parseCookies } from "nookies";
import router from "next/router";
import RegularModal from "components/Modal/RegularModal";
import InputGroups from "components/Input/InputGroup";
import SelectGroup from "components/Input/SelectGroup";
import Table from "components/Table/Table";
import { textSpanIsEmpty } from "typescript";
import UserContext from "contexts/UserContext";
import swal from "sweetalert";
import FormatDateYMD from "Utils/Date/FormatDateYMD";
import InputNumberFormatGroups from "components/Input/InputNumberFormatGroup";

export async function getServerSideProps(ctx) {
  const cookies = nookies.get(ctx);

  const resCategory = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/treatment_category`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: "Bearer " + cookies.token,
      },
    }
  )
    .then((res) => {
      // console.log(res)
      if (res.status != 200) {
      } else if (res.status == 401) {
        // console.log('unnauthennnn')
        router.push("/auth/login");
      }
      return res.json();
    })
    .catch((err) => console.error(err));

  const treatmentCategoryOptions = resCategory.data.map(
    (treatmentCategory) => ({
      label: treatmentCategory.category,
      value: treatmentCategory.id,
    })
  );

  const resPartner = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/partner`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: "Bearer " + cookies.token,
      },
    }
  )
    .then((res) => {
      console.log(res.status);
      // if(res.status != 200){
      //   console.log('not 200')
      //   if(res.status === 401){
      //     // console.log('unnauthennnn')
      //     router.push('/auth/login')
      //     // return 1
      //   }else{
      //     throw Error
      //   }
      // }
      return res.json();
    })
    .catch((err) => console.error(err));

  console.log(resPartner);

  const partnerOptions = resPartner.data.map((partner) => ({
    label: partner.partner_name,
    value: partner.id,
  }));

  return {
    props: {
      treatmentCategoryOptions: treatmentCategoryOptions,
      partnerOptions: partnerOptions,
    },
  };
}

const getTreatmentsData = async (callback) => {
  const cookies = parseCookies();
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/treatment`,
    {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: "Bearer " + cookies.token,
      },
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
      const addedIndex = res.data.map((item, index) => ({
        ...item,
        no: index + 1,
      }));
      callback(addedIndex);
    });
};

const checkPermission = (userContext, permissionName) => {
  return (
    userContext?.roles[0]?.name === "Super Admin" ||
    userContext?.permissions.map((item) => item.name).includes(permissionName)
  );
};

const columnsTable = [
  { name: "no", text: "No." },
  { name: "treatment_name", text: "Name" },
  { name: "description", text: "Description" },
  { name: "quantity", text: "Quantity" },
  {
    name: "price",
    text: "Price",
    render: (item) =>
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(item.price),
  },
  {
    name: "treatment_category?.category",
    text: "Category",
    render: (item) => item.treatment_category?.category,
  },
  {
    name: "partner?.partner_name",
    text: "Partner",
    render: (item) => item.partner?.partner_name,
  },
  {
    name: "created_at",
    text: "Created At",
    render: (item) => FormatDateYMD(item.created_at),
  },
];
export default function Treatment({
  treatmentCategoryOptions,
  partnerOptions,
}) {
  const color = "light";

  const user = useContext(UserContext);

  const [treatments, setTreatments] = useState([]);
  const [modalCreateIsOpen, setModalCreateIsOpen] = useState(false);
  const [modalEditIsOpen, setModalEditIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [dataState, setDataState] = useState({
    treatment_name: "",
    description: "",
    quantity: 0,
    price: 0,
    treatment_category_id: "",
    partner_id: user?.partner_id || "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateTreatmentData();
  }, []);

  useEffect(() => {
    if (modalCreateIsOpen || modalEditIsOpen) setError("");
  }, [modalCreateIsOpen, modalEditIsOpen]);

  const updateTreatmentData = () => {
    getTreatmentsData((data) => {
      setTreatments(data);
    });
  };

  const openEditModal = (treatment) => {
    setDataState({
      id: treatment.id,
      treatment_name: treatment.treatment_name,
      description: treatment.description,
      quantity: treatment.quantity,
      price: treatment.price,
      treatment_category_id: treatment.treatment_category?.id,
      partner_id: user?.partner_id || treatment.partner_id,
    });
    // console.log(dataState);
    setModalEditIsOpen(true);
    // console.log(dataState)
  };

  const handleChangeField = (e) => {
    setDataState({
      ...dataState,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmitCreate = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    const cookies = parseCookies();
    // console.log(cookies)

    var formData = new FormData();
    formData.append("treatment_name", dataState.treatment_name);
    formData.append("description", dataState.description);
    formData.append("quantity", dataState.quantity);
    formData.append("price", dataState.price);
    formData.append("treatment_category_id", dataState.treatment_category_id);
    formData.append("partner_id", dataState.partner_id);

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/treatment`,
      {
        method: "POST",
        body: formData,
        headers: {
          accept: "application/json",
          authorization: "Bearer " + cookies.token,
        },
      }
    )
      .then((res) => res.json())
      .then((res) => {
        if (res.code === 200) {
          updateTreatmentData();
          console.log("success");
          setModalCreateIsOpen(false);
        } else {
          document
            ?.querySelector("div[type=modal]")
            ?.scrollIntoView({ behavior: "smooth" }); // window.scroll(0,0)
          setError(res.msg);
          if (res.code === 401) {
            router.push("/auth/login");
          }
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    const cookies = parseCookies();
    // console.log(cookies)

    var formData = new FormData();
    formData.append("treatment_name", dataState.treatment_name);
    formData.append("description", dataState.description);
    formData.append("quantity", dataState.quantity);
    formData.append("price", dataState.price);
    formData.append("treatment_category_id", dataState.treatment_category_id);
    formData.append("partner_id", dataState.partner_id);

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/treatment/${dataState.id}`,
      {
        method: "POST",
        body: formData,
        headers: {
          accept: "application/json",
          authorization: "Bearer " + cookies.token,
        },
      }
    )
      .then((res) => res.json())
      .then((res) => {
        if (res.code === 200) {
          updateTreatmentData();
          console.log("success");
          setModalEditIsOpen(false);
        } else {
          document
            ?.querySelector("div[type=modal]")
            ?.scrollIntoView({ behavior: "smooth" }); // window.scroll(0,0)
          setError(res.msg);
          if (res.code === 401) {
            router.push("/auth/login");
          }
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleDeleteConfirmation = (id) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this data!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    }).then(async (willDelete) => {
      if (willDelete) {
        try {
          const deletedUser = await handleDelete(id);
          // console.log(await deletedUser)
          swal("Poof! Your data has been deleted!", {
            icon: "success",
          });
        } catch (error) {
          console.error(error);
          swal("Oops! Something wrong with our server!", {
            icon: "warning",
          });
        }
      } else {
        swal("Your data is safe!");
      }
    });
  };

  const handleDelete = async (id) => {
    const cookies = parseCookies();

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/treatment/${id}`,
      {
        method: "DELETE",
        headers: {
          authorization: "Bearer " + cookies.token,
        },
      }
    )
      .then((res) => {
        console.log(res.status);
        if (res.status !== 200) throw Error;
        return res.json();
      })
      .then((res) => {
        if (res.code === 200) {
          updateTreatmentData();
          console.log("success");
        } else {
          setError(res.msg);
          if (res.code === 401) {
            router.push("/auth/login");
          }
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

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
                    Treatment Data
                  </h3>
                  <div className="">
                    {/* {checkPermission(user, "create treatment") && ( */}
                      <Button onClick={() => setModalCreateIsOpen(true)}>
                        Create
                      </Button>
                    {/* )} */}
                    {/* <Link href="/treatment/create">
                      <Button>Create</Button>
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
            <div className="relative w-full">
              <hr />
              {/* Projects table */}
              <Table
                columns={columnsTable}
                rows={treatments}
                setRows={setTreatments}
                onEditCallback={
                  true //checkPermission(user, "edit treatment")
                    ? (item) => openEditModal(item)
                    : undefined
                }
                onDeleteCallback={
                  true //checkPermission(user, "delete treatment")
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
        title="Create Treatment"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && <span>{error}</span>}
        </div>
        <form autoComplete="off" onSubmit={handleSubmitCreate} className="">
          <InputGroups
            name="treatment_name"
            label="Name *"
            placeholder="Treatment Name"
            onChange={handleChangeField}
            required
            autoFocus
          />
          <InputGroups
            name="description"
            label="Description *"
            placeholder="Treatment Description"
            onChange={handleChangeField}
            required
          />
          <InputGroups
            name="quantity"
            type="number"
            label="Quantity *"
            placeholder="Treatment Quantity"
            onChange={handleChangeField}
            required
          />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            placeholder="Treatment Price"
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={(value) => {
              setDataState({
                ...dataState,
                price: value.floatValue,
              });
            }}
            required
          />
          <SelectGroup
            label="Category *"
            name="treatment_category_id"
            options={treatmentCategoryOptions}
            onChange={(option) => {
              setDataState({
                ...dataState,
                treatment_category_id: option.value,
              });
            }}
          />
          {!user?.partner?.id && (
            <SelectGroup
              label="Partner"
              name="partner_id"
              options={partnerOptions}
              onChange={(option) => {
                setDataState({
                  ...dataState,
                  partner_id: option.value,
                });
              }}
            />
          )}

          <Button type="submit" disabled={isLoading}>
            Submit
          </Button>
        </form>
      </RegularModal>

      {/* edit modal */}
      <RegularModal
        isOpen={modalEditIsOpen}
        setIsOpen={setModalEditIsOpen}
        title="Edit Treatment"
      >
        {/* form */}
        <div className="text-center text-red-500">
          {error && <span>{error}</span>}
        </div>
        <form autoComplete="off" onSubmit={handleSubmitEdit} className="">
          <InputGroups
            name="treatment_name"
            label="Name *"
            placeholder="Treatment Name"
            onChange={handleChangeField}
            defaultValue={dataState.treatment_name}
            required
            autoFocus
          />
          <InputGroups
            name="description"
            label="Description *"
            placeholder="Treatment Description"
            onChange={handleChangeField}
            defaultValue={dataState.description}
            required
          />
          <InputGroups
            name="quantity"
            type="number"
            label="Quantity *"
            placeholder="Treatment Quantity"
            defaultValue={dataState.quantity}
            onChange={handleChangeField}
            required
          />
          <InputNumberFormatGroups
            label="Price *"
            name="price"
            thousandSeparator={true}
            prefix="Rp. "
            defaultValue={dataState.price}
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
            onValueChange={(value) => {
              setDataState({
                ...dataState,
                price: value.floatValue,
              });
            }}
            required
          />
          <SelectGroup
            label="Category *"
            name="treatment_category_id"
            options={treatmentCategoryOptions}
            defaultValue={treatmentCategoryOptions.find(
              (petCategory) =>
                petCategory.value === dataState.treatment_category_id
            )}
            onChange={(option) => {
              setDataState({
                ...dataState,
                treatment_category_id: option.value,
              });
            }}
          />
          {!user?.partner?.id && (
            <SelectGroup
              label="Partner"
              name="partner_id"
              options={partnerOptions}
              defaultValue={partnerOptions.find(
                (partner) => partner.value === dataState.partner_id
              )}
              onChange={(option) => {
                setDataState({
                  ...dataState,
                  partner_id: option.value,
                });
              }}
            />
          )}

          <Button type="submit" disabled={isLoading}>
            Submit
          </Button>
        </form>
      </RegularModal>
    </>
  );
}

Treatment.layout = Admin;
