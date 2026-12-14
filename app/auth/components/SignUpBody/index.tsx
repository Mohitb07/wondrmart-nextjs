"use client";

import { useState } from "react";
import { Button } from "@nextui-org/react";
import NextLink from "next/link";
import { FiAlertCircle, FiArrowRight, FiLock, FiMail, FiUser } from "react-icons/fi";
import useRegister from "@/hooks/useRegister";
import { useFormik } from "formik";
import { SignUpFormData } from "@/types";
import * as yup from "yup";
import AuthField from "../AuthField";

export const registerValidationSchema = yup.object({
  username: yup.string().required("Username is required"),
  email: yup.string().email("Invalid email address").required("Email is required"),
  password: yup.string().required("Password is required").min(8, "Password must be at least 8 characters"),
  confirmPassword: yup.string().required("Confirm your password").oneOf([yup.ref("password")], "Passwords must match"),
});

const fields = [
  { name: "username", label: "Username", placeholder: "Enter your username", autoComplete: "username", icon: FiUser },
  { name: "email", label: "Email address", placeholder: "you@example.com", autoComplete: "email", type: "email", icon: FiMail },
  { name: "password", label: "Password", placeholder: "Enter your password", autoComplete: "new-password", passwordField: true, icon: FiLock },
  { name: "confirmPassword", label: "Confirm password", placeholder: "Re-enter your password", autoComplete: "new-password", passwordField: true, icon: FiLock },
] as const;

export default function SignUpBody() {
  const { mutate, isLoading, error, reset } = useRegister();
  const [editedFields, setEditedFields] = useState<string[]>([]);
  const formik = useFormik<SignUpFormData>({
    initialValues: { username: "", email: "", password: "", confirmPassword: "" },
    validationSchema: registerValidationSchema,
    onSubmit: (values) => {
      setEditedFields([]);
      mutate(values);
    },
  });

  const serverErrors = error?.response?.data?.errors ?? [];
  const generalError = error && (
    serverErrors.find(({ property }) => !fields.some(({ name }) => name === property))?.message ||
    (!serverErrors.length && (error.response?.data?.message || "Couldn't create your account. Try again."))
  );

  return (
    <>
      <form className="grid gap-5" aria-busy={isLoading} noValidate method="post" onSubmit={formik.handleSubmit}>
        {generalError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
            <FiAlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="min-w-0 break-words">{generalError}</p>
          </div>
        )}
        {fields.map(({ icon: Icon, ...field }) => {
          const { name } = field;
          const serverMessage = !editedFields.includes(name) && serverErrors.find(({ property }) => property === name)?.message;
          const message = serverMessage || (formik.touched[name] && formik.errors[name]);

          return (
            <AuthField
              key={name}
              {...field}
              value={formik.values[name]}
              onBlur={formik.handleBlur}
              onChange={(event) => {
                formik.handleChange(event);
                if (generalError && !serverErrors.some(({ property }) => fields.some(({ name }) => name === property))) {
                  reset();
                } else if (serverMessage) {
                  setEditedFields((current) => [...current, name]);
                }
              }}
              isInvalid={!!message}
              errorMessage={message}
              startContent={<Icon aria-hidden="true" className="shrink-0 text-zinc-500" />}
            />
          );
        })}
        <Button
          isLoading={isLoading}
          isDisabled={isLoading}
          type="submit"
          radius="sm"
          className="h-12 w-full bg-brand font-semibold text-zinc-950 hover:bg-brand-light"
          endContent={!isLoading && <FiArrowRight aria-hidden="true" />}
        >
          {isLoading ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-zinc-800 pt-5 text-sm text-zinc-400">
        Already have an account?
        <NextLink href="/auth/signin" className="rounded-sm font-semibold text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          Sign in
        </NextLink>
      </p>
    </>
  );
}
