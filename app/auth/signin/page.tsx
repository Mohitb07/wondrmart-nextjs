import SignInBody from "../components/SignInBody";
import AuthFormLayout from "../components/AuthFormLayout";

export const metadata = {
  title: "Sign In",
  description: "Sign in to your wondrMart account to access your orders, wishlist, and personalised deals.",
};

export default function SignIn() {
  return (
    <AuthFormLayout title="Sign in" subtitle="Welcome back to your account.">
      <SignInBody />
    </AuthFormLayout>
  );
}
