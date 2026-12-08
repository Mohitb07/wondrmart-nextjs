"use client";

import { cloudinaryImage } from "@/services/cloudinary";
import { formatPrice } from "@/lib/format";
import { AdvancedImage } from "@cloudinary/react";
import { Button, Card, CardBody, CardHeader, Divider } from "@nextui-org/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { FaChevronRight } from "react-icons/fa6";

type OrderCardProps = {
  orderId?: string;
  isOrderDetail?: boolean;
  orderDate: string;
  orderAmount: string;
  productImage: string;
  productName: string;
  username: string;
  productId: string;
};

const OrderCard: React.FC<OrderCardProps> = ({
  orderId = "",
  isOrderDetail = false,
  orderDate,
  orderAmount,
  username,
  productImage,
  productName,
  productId,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  let orderPlacedOn = "N/A";
  if (orderDate) {
    const d = new Date(orderDate);
    if (!isNaN(d.getTime())) {
      orderPlacedOn = d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
  }

  const totalAmount = formatPrice(Number(orderAmount) || 0);
  const productShowCaseImage = productImage
    ? cloudinaryImage({
        imageUrl: productImage,
        height: 100,
        width: 100,
      })
    : null;

  const handleNavigate = () => {
    router.push(`${pathname}/${orderId}`);
  };

  return (
    <Card
      className="shadow-2xl shadow-gray-900 w-full border border-gray-800 md:py-0"
      isBlurred
    >
      <CardHeader className="block">
        <div className="flex items-center justify-between w-full text-slate-400">
          <div className="flex items-center justify-between md:justify-center w-full md:w-auto text-xs gap-10 text-left">
            <div>
              <h1 className="uppercase">Order Placed</h1>
              <h1>{orderPlacedOn}</h1>
            </div>
            <div>
              <h1 className="uppercase">Total</h1>
              <h1>{totalAmount}</h1>
            </div>
            {!isOrderDetail && (
              <div>
                <h1 className="uppercase">Ship To</h1>
                <h1>{username || "Customer"}</h1>
              </div>
            )}
          </div>
          <div className="text-left text-xs hidden md:block">
            <h1 className="uppercase">Order #{orderId}</h1>
          </div>
        </div>
      </CardHeader>
      <Divider className="my-1" />
      <CardBody className="p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex justify-center min-w-[125px] bg-white rounded-md overflow-hidden min-h-[100px]">
              {productShowCaseImage ? (
                <AdvancedImage cldImg={productShowCaseImage} />
              ) : (
                <div className="w-[100px] h-[100px] bg-slate-800 flex items-center justify-center text-xs text-slate-400">
                  No Image
                </div>
              )}
            </div>
            <div className="ml-4 text-left max-w-[70ch]">
              {isOrderDetail ? (
                <p className="text-sm md:text-base font-bold line-clamp-2">
                  {productName}
                </p>
              ) : (
                <Link href={`${pathname}/${orderId}`}>
                  <p className="text-sm md:text-base font-bold line-clamp-2">
                    {productName}
                  </p>
                </Link>
              )}
            </div>
          </div>
          {!isOrderDetail && (
            <div className="md:hidden mr-2">
              <FaChevronRight className="text-slate-400" />
            </div>
          )}
          {!isOrderDetail && (
            <div className="md:block hidden">
              <Button
                as={Link}
                variant="solid"
                color="primary"
                // onClick={handleNavigate}
                href={`${pathname}/${orderId}`}
              >
                Order Detail
              </Button>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
export default OrderCard;
