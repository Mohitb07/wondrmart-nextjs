"use client";

import { Input, type InputProps } from "@nextui-org/react";
import { useId, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

type AuthFieldProps = Omit<InputProps, "label" | "id"> & {
  label: string;
  passwordField?: boolean;
};

export default function AuthField({ label, passwordField, ...props }: AuthFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="grid min-w-0 gap-2">
      <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium leading-5 text-zinc-200">
        {label}
      </label>
      <Input
        {...props}
        id={id}
        aria-labelledby={`${id}-label`}
        isRequired
        variant="bordered"
        radius="sm"
        classNames={{
          input: "text-base text-white placeholder:text-zinc-500",
          inputWrapper: "h-12 min-h-12 border-zinc-700 bg-zinc-950 data-[hover=true]:border-zinc-500 group-data-[focus=true]:border-brand",
        }}
        type={passwordField ? (visible ? "text" : "password") : props.type}
        endContent={passwordField ? (
          <button
            type="button"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setVisible((current) => !current)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-zinc-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            {visible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        ) : props.endContent}
      />
    </div>
  );
}
