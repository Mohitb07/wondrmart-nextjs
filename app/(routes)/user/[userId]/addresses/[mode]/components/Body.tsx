"use client";

import useRegionsCountries from "@/hooks/useRegionsCountries";
import { CreateAddressError } from "@/hooks/useCreateAddress";
import { AddressFormData } from "@/types";
import { isMobileNumberValid, isPinCodeValid } from "@/lib/format";
import {
  Button,
  Checkbox,
  Input,
  Select,
  SelectItem,
  Spinner,
} from "@nextui-org/react";
import { useFormik } from "formik";
import React from "react";
import * as yup from "yup";

type BodyProps = {
  mode: string;
  addressId?: string;
  onSubmit?: (values: AddressFormData) => void;
  default: boolean;
  isProcessing?: boolean;
  isAddressLoading?: boolean;
  pincode: string;
  phone: string;
  full_name: string;
  city: string;
  state: string;
  flat_no: string;
  street: string;
  isErrorCreating?: boolean;
  createError?: CreateAddressError | null;
  resetServerError?: () => void;
};

export const addressValidationSchema = yup.object({
  country: yup.string().required("Country is required"),
  state: yup.string().required("State is required"),
  pinCode: yup
    .string()
    .required("Pincode is required")
    .matches(/^\d{6}$/, "Invalid Pincode"),
  mobile: yup
    .string()
    .required("Mobile number is required")
    .matches(/^\d{10}$/, "Invalid mobile number"),
  name: yup.string().required("Name is required"),
  city: yup.string().required("City is required"),
  apartment: yup.string().required("Apartment is required"),
  area: yup.string().required("Area is required"),
  isDefault: yup.boolean(),
});

const Body: React.FC<BodyProps> = ({
  mode,
  onSubmit,
  isProcessing = false,
  isAddressLoading = false,
  state,
  pincode,
  phone,
  full_name,
  city,
  flat_no,
  street,
  default: isDefault,
  isErrorCreating,
  createError,
  resetServerError = () => {},
}) => {
  const regionsCountries = useRegionsCountries();
  const regions =
    regionsCountries.find((c) => c.countryShortCode === "IN")?.regions || [];
  const formik = useFormik({
    initialValues: {
      country: "IN",
      state: state || "",
      pinCode: pincode || "",
      mobile: phone || "",
      name: full_name || "",
      city: city || "",
      apartment: flat_no || "",
      area: street || "",
      isDefault: isDefault || false,
    },
    onSubmit: (values) => {
      onSubmit && onSubmit(values);
    },
    enableReinitialize: true,
    validationSchema: addressValidationSchema,
  });

  const handleSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    formik.handleChange(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.name, e.target.value.length, e.target.value);

    if (e.target.name === "mobile" && e.target.value.length > 10) return;
    if (e.target.name === "pinCode" && e.target.value.length > 6) return;
    if (
      e.target.name === "pinCode" &&
      e.target.value.length > 0 &&
      !isPinCodeValid(e.target.value)
    )
      return;
    if (
      e.target.name === "mobile" &&
      e.target.value.length > 0 &&
      !isMobileNumberValid(e.target.value)
    )
      return;
    if (
      (e.target.name === "mobile" && formik.touched.mobile) ||
      (e.target.name === "pinCode" && formik.touched.pinCode)
    ) {
      formik.setFieldError("mobile", ""); // Clear Formik's field error
      formik.setFieldError("pinCode", ""); // Clear Formik's field error
      resetServerError(); // Reset server error when the user starts editing
    }

    formik.handleChange(e);
  };

  const handleDefaultAddress = (value: boolean) => {
    formik.setFieldValue("isDefault", value);
  };

  if (isAddressLoading)
    return (
      <div className="flex items-center justify-center text-3xl text-center h-[500px]">
        <Spinner label="Loading..." color="primary" />
      </div>
    );

  console.log("c", createError);

  const map = new Map();
  createError?.response &&
    createError?.response.data.errors.forEach((err) => {
      map.set(err.property, err.message);
    });

  const isPinCodeInvalid =
    (map && map.has("pinCode")) ||
    (formik.touched.pinCode && Boolean(formik.errors.pinCode));

  const isMobileInvalid =
    (map && map.has("mobile")) ||
    (formik.touched.mobile && Boolean(formik.errors.mobile));

  return (
    <form
      className="space-y-5 md:space-y-4"
      noValidate
      method="post"
      onSubmit={formik.handleSubmit}
    >
      <Select
        isRequired
        name="country"
        variant="bordered"
        label="Country/Region"
        placeholder="Select a country/region"
        selectedKeys={
          regionsCountries.length > 0 ? [formik.values.country] : []
        }
        // onChange={handleSelectionChange}
        isDisabled
      >
        {regionsCountries.map((country) => (
          <SelectItem
            key={country.countryShortCode}
            value={country.countryName.toLowerCase()}
          >
            {country.countryName}
          </SelectItem>
        ))}
      </Select>
      <Input
        isInvalid={
          // (isError && Boolean(error.response?.data.message.username)) ||
          formik.touched.name && Boolean(formik.errors.name)
        }
        isRequired
        variant="bordered"
        value={formik.values.name}
        defaultValue={full_name}
        type="text"
        name="name"
        label="Full name (First and Last name)"
        placeholder="Enter your full name"
        onChange={handleChange}
        errorMessage={
          // (isError && error.response?.data.message.username) ||
          formik.touched.name && formik.errors.name
        }
      />
      <Input
        isRequired
        isInvalid={isMobileInvalid}
        variant="bordered"
        value={formik.values.mobile}
        name="mobile"
        label="Mobile number"
        placeholder="Enter your phone no."
        onChange={handleChange}
        errorMessage={
          (map && map.has("mobile") && map.get("mobile")) ||
          (formik.touched.mobile && formik.errors.mobile)
        }
      />
      <Input
        isRequired
        isInvalid={isPinCodeInvalid}
        variant="bordered"
        value={formik.values.pinCode}
        type="text"
        name="pinCode"
        label="Pincode"
        placeholder="6 digits PIN code"
        onChange={handleChange}
        errorMessage={
          // (isError && error.response?.data.message.address) ||
          (map && map.has("pinCode") && map.get("pinCode")) ||
          (formik.touched.pinCode && formik.errors.pinCode)
        }
      />
      <Input
        isRequired
        isInvalid={
          // (isError && Boolean(error.response?.data.message.address)) ||
          formik.touched.apartment && Boolean(formik.errors.apartment)
        }
        //   onChange={formik.handleChange}
        variant="bordered"
        value={formik.values.apartment}
        type="text"
        name="apartment"
        label="Flat, House no., Building, Company, Apartment"
        placeholder=" "
        onChange={handleChange}
        errorMessage={
          // (isError && error.response?.data.message.address) ||
          formik.touched.apartment && formik.errors.apartment
        }
      />
      <Input
        isRequired
        isInvalid={
          // (isError && Boolean(error.response?.data.message.address)) ||
          formik.touched.area && Boolean(formik.errors.area)
        }
        //   onChange={formik.handleChange}
        variant="bordered"
        value={formik.values.area}
        type="text"
        name="area"
        label="Area, Street, Sector, Village"
        placeholder=" "
        onChange={handleChange}
        errorMessage={
          // (isError && error.response?.data.message.address) ||
          formik.touched.area && formik.errors.area
        }
      />
      <Input
        isRequired
        isInvalid={
          // (isError && Boolean(error.response?.data.message.address)) ||
          formik.touched.city && Boolean(formik.errors.city)
        }
        variant="bordered"
        value={formik.values.city}
        type="text"
        name="city"
        label="Town/City"
        placeholder=" "
        onChange={handleChange}
        errorMessage={
          // (isError && error.response?.data.message.address) ||
          formik.touched.city && formik.errors.city
        }
      />
      <Select
        isInvalid={
          // (isError && Boolean(error.response?.data.message.address)) ||
          formik.touched.state && Boolean(formik.errors.state)
        }
        errorMessage={
          // (isError && error.response?.data.message.address) ||
          formik.touched.state && formik.errors.state
        }
        isRequired
        variant="bordered"
        label="State"
        name="state"
        placeholder="Choose a state"
        onChange={handleSelectionChange}
        selectedKeys={
          regions.length > 0 && formik.values.state
            ? [formik.values.state]
            : []
        }
      >
        {regions.map((region) => (
          <SelectItem
            key={region.shortCode || region.name}
            value={region.name.toLowerCase()}
          >
            {region.name}
          </SelectItem>
        ))}
      </Select>
      <Checkbox
        isInvalid={
          // (isError && Boolean(error.response?.data.message.address)) ||
          formik.touched.isDefault && Boolean(formik.errors.isDefault)
        }
        name="isDefault"
        isSelected={formik.values.isDefault}
        onValueChange={handleDefaultAddress}
      >
        Make this my default address
      </Checkbox>
      <Button
        isLoading={isProcessing}
        type="submit"
        isDisabled={
          !formik.isValid ||
          formik.values.pinCode === "" ||
          formik.values.mobile === "" ||
          formik.values.name === "" ||
          formik.values.city === "" ||
          formik.values.apartment === "" ||
          formik.values.area === "" ||
          formik.values.state === "" ||
          formik.values.country === "" ||
          isAddressLoading ||
          isProcessing
        }
        className="w-full font-bold"
        color="primary"
        variant="shadow"
      >
        {mode === "create" ? "Add" : "Update"} Address
      </Button>
    </form>
  );
};
export default Body;
