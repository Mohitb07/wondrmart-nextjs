"use client"; // Error boundaries must be Client Components

import Container from "@/common/Container";
import { Button } from "@nextui-org/react";
import Image from "next/image";
import { useEffect } from "react";
import errorSVG from "@/public/astronaut.svg";
import { FaArrowRotateLeft } from "react-icons/fa6";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <Container styles="py-12 sm:py-16">
      <div className="flex justify-center flex-col items-center gap-unit-2xl">
        <div className="flex items-center justify-center flex-col gap-6">
          <Image
            src={errorSVG}
            width={0}
            height={0}
            className="w-1/2 h-1/2 md:w-[300px] md:h-[300px]"
            alt="Something went wrong"
          />
          <h2 className="text-primary text-sm md:text-xl uppercase">
            Oops! something went wrong
          </h2>
          <Button
            startContent={<FaArrowRotateLeft />}
            onClick={() => reset()}
            variant="bordered"
          >
            Try again
          </Button>
        </div>
      </div>
    </Container>
  );
}
