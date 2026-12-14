import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import { SignInFormData } from "../types";

type Error = AxiosError<
  {
    message?: string;
    errors?: { message: string }[];
  },
  any
>;

function getReturnPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next?.startsWith("/") || next.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(next)) {
    return "/";
  }

  const { origin } = window.location;
  const target = new URL(next, origin);
  if (target.origin !== origin || target.pathname.startsWith("//")) return "/";

  return target.pathname + target.search + target.hash;
}

const useLogin = () => {
  const { login } = useAuth();
  const router = useRouter();

  return useMutation<void, Error, SignInFormData>({
    mutationFn: async (data) => {
      await login(data.email, data.password);
    },
    onSuccess: () => {
      router.replace(getReturnPath());
    },
  });
};

export default useLogin;
