"use client";

import { Button } from "@nextui-org/react";
import AuthField from "../AuthField";
import NextLink from "next/link";
import { FiAlertCircle, FiArrowRight, FiLock, FiMail } from "react-icons/fi";
import useLogin from "@/hooks/useLogin";
import { SignInFormData } from "@/types";
import { useFormik } from "formik";
import * as yup from "yup";

export const loginValidationSchema = yup.object({
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "Password must be 8 characters long or more"),
});

export default function SignInBody() {
  const { isLoading: isLoggingIn, mutate, isError, error, reset } = useLogin();

  const formik = useFormik<SignInFormData>({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginValidationSchema,
    onSubmit: async (values) => mutate(values),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    formik.handleChange(e);
    if (isError) {
      reset();
    }
  };

  const isUnverified =
    error?.response?.status === 403 ||
    error?.response?.data?.message?.toLowerCase().includes("verify") ||
    error?.response?.data?.errors?.[0]?.message?.toLowerCase().includes("verify");

  const generalErrorMessage =
    !isUnverified && isError
      ? error?.response?.data?.errors?.[0]?.message ||
        error?.response?.data?.message ||
        "Sign in failed. Please check your credentials."
      : null;

  return (
    <>
      <form
        className="grid gap-5"
        aria-busy={isLoggingIn}
        noValidate
        method="post"
        onSubmit={formik.handleSubmit}
      >
        {isError && isUnverified && (
          <div role="alert" className="space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
            <div className="flex items-start gap-2.5">
              <FiAlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 break-words">
                <p className="font-semibold">Verify your email</p>
                <p className="mt-1 text-xs text-amber-100/90">
                  {error?.response?.data?.message ||
                    error?.response?.data?.errors?.[0]?.message ||
                    "Please verify your email address to log in."}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                size="sm"
                color="warning"
                variant="flat"
                as={NextLink}
                href={`/auth/verify-otp?email=${encodeURIComponent(
                  formik.values.email
                )}`}
                radius="sm"
                endContent={<FiArrowRight aria-hidden="true" />}
              >
                Verify email
              </Button>
            </div>
          </div>
        )}

        {generalErrorMessage && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
            <FiAlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="min-w-0 break-words">{generalErrorMessage}</p>
          </div>
        )}

          <AuthField
            label="Email address"
            isInvalid={formik.touched.email && Boolean(formik.errors.email)}
            value={formik.values.email}
            onChange={handleChange}
            onBlur={formik.handleBlur}
            name="email"
            type="email"
            autoComplete="username"
            placeholder="you@example.com"
            startContent={<FiMail aria-hidden="true" className="shrink-0 text-zinc-500" />}
            errorMessage={formik.touched.email && formik.errors.email}
          />
          <AuthField
            label="Password"
            passwordField
            isInvalid={formik.touched.password && Boolean(formik.errors.password)}
            value={formik.values.password}
            onChange={handleChange}
            onBlur={formik.handleBlur}
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            startContent={<FiLock aria-hidden="true" className="shrink-0 text-zinc-500" />}
            errorMessage={formik.touched.password && formik.errors.password}
          />
        <Button
          isLoading={isLoggingIn}
          isDisabled={isLoggingIn}
          type="submit"
          radius="sm"
          className="h-12 w-full bg-brand font-semibold text-zinc-950 hover:bg-brand-light"
          endContent={!isLoggingIn && <FiArrowRight aria-hidden="true" />}
        >
          {isLoggingIn ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-zinc-800 pt-5 text-sm text-zinc-400">
        New to wondrMart?
        <NextLink href="/auth/signup" className="rounded-sm font-semibold text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          Create an account
        </NextLink>
      </p>
    </>
  );
}
