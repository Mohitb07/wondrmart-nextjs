"use client";

import useRegionsCountries from "@/hooks/useRegionsCountries";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Divider,
} from "@nextui-org/react";

import Link from "next/link";
import React from "react";

type CardProps = {
  removeAddress?: (addressId: string) => void;
  setAddressIdToRemove?: (addressId: string) => void;
  setDefaultAddress?: (addressId: string) => void;
  setAddressIdToDefault?: (addressId: string) => void;
  userId?: string;
  isDefault?: boolean;
  children?: React.ReactNode;
  isHeaderVisible?: boolean;
  isFooterVisible?: boolean;
  className?: string;
  apartment?: string;
  area?: string;
  city?: string;
  state?: string;
  street?: string;
  country?: string;
  mobile?: string;
  addressId?: string;
  pincode?: string;
  isRemoving?: boolean;
  isSettingDefault?: boolean;
};

const StyledCard: React.FC<CardProps> = ({
  userId,
  isDefault = false,
  children,
  isHeaderVisible = true,
  isFooterVisible = true,
  className = "",
  apartment = "",
  area = "",
  city = "",
  state = "",
  street = "",
  country = "",
  mobile = "",
  pincode = "",
  addressId,
  removeAddress = () => {},
  setAddressIdToRemove = () => {},
  setDefaultAddress = () => {},
  setAddressIdToDefault = () => {},
  isRemoving = false,
  isSettingDefault = false,
}) => {
  const regionsCountries = useRegionsCountries();
  const matchedCountry = regionsCountries.find(
    (region) => region.countryShortCode === country
  );
  const matchedState = matchedCountry?.regions.find(
    (reg) => reg.shortCode === state
  );
  const countryName = matchedCountry?.countryName || country;
  const stateName = matchedState?.name || state;

  const onAddressRemove = (addressId: string) => {
    setAddressIdToRemove(addressId);
    removeAddress(addressId);
  };

  const onSetDefaultAddress = (addressId: string) => {
    setAddressIdToDefault(addressId);
    setDefaultAddress(addressId);
  };

  return (
    <Card
      className={`w-full md:min-w-[300px] md:max-w-[380px] h-full border ${
        isDefault ? "border-primary border-2" : "border-transparent"
      } ${className}`}
    >
      {isHeaderVisible && isDefault && (
        <>
          <CardHeader className="flex gap-3 text-xs p-3">
            <p>Default: </p>
            <span>wondrMart</span>
          </CardHeader>
          <Divider />
        </>
      )}
      {children || (
        <CardBody className="p-3 text-sm flex justify-center">
          <div className="flex flex-col">
            <span>{apartment}</span>
            <span>{street}</span>
            <span>{area}</span>
            <span>{city}</span>
            <span>{pincode}</span>
            <span>Ph: {mobile}</span>
            <span>{stateName}</span>
            <span>{countryName}</span>
          </div>
        </CardBody>
      )}
      {isFooterVisible && !children && (
        <CardFooter className="flex text-sm gap-3 px-6">
          <>
            <Button variant="light" size="sm">
              <Link
                href={{
                  pathname: `/user/${userId}/addresses/edit`,
                  query: { id: addressId },
                }}
                // as={`/user/${userId}/addresses/edit`}
              >
                Edit
              </Link>
            </Button>

            <Divider orientation="vertical" />
            <Button
              size="sm"
              variant="light"
              isLoading={isRemoving}
              onClick={() => onAddressRemove(addressId || "")}
            >
              Remove
            </Button>
            {!isDefault && (
              <>
                <Divider orientation="vertical" />
                <Button
                  variant="light"
                  size="sm"
                  className="text-gray-500"
                  isLoading={isSettingDefault}
                  onClick={() => onSetDefaultAddress(addressId || "")}
                >
                  Set as Default
                </Button>
              </>
            )}
          </>
        </CardFooter>
      )}
    </Card>
  );
};
export default StyledCard;
