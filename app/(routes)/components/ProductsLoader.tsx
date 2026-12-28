"use client";

import { Spinner } from "@nextui-org/react";

export default function ProductsLoader() {
  return (
    <div className="flex justify-center items-center h-[360px]">
      <Spinner label="Loading..." color="primary" />
    </div>
  );
}
