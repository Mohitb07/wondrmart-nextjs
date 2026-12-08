import React from "react";
import { TbTruckDelivery } from "react-icons/tb";
import { FaAward } from "react-icons/fa6";
import { MdOutlineSecurity } from "react-icons/md";
import { IoIosReturnLeft } from "react-icons/io";

const SERVICES = [
  {
    icon: TbTruckDelivery,
    title: "Free Delivery",
    subtitle: "Fast, tracked shipping",
  },
  {
    icon: FaAward,
    title: "Quality Assured",
    subtitle: "100% genuine products",
  },
  {
    icon: MdOutlineSecurity,
    title: "1 Year Warranty",
    subtitle: "Manufacturer coverage",
  },
  {
    icon: IoIosReturnLeft,
    title: "7 Day Return",
    subtitle: "Hassle-free returns",
  },
];

const ProductServices = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {SERVICES.map((service) => {
        const Icon = service.icon;
        return (
          <div
            key={service.title}
            className="flex items-center gap-3 rounded-xl bg-zinc-900/70 border border-zinc-800/90 px-3.5 py-3"
          >
            <div className="w-9 h-9 rounded-lg bg-brand/10 border border-brand/25 flex items-center justify-center flex-shrink-0">
              <Icon className="text-lg text-brand" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {service.title}
              </p>
              <p className="text-[11px] text-zinc-400 truncate">
                {service.subtitle}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductServices;
