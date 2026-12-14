import SignUpBody from "../components/SignUpBody";
import AuthFormLayout from "../components/AuthFormLayout";

export const metadata = {
  title: "Sign Up",
  description: "Create your free wondrMart account and start shopping the best deals online.",
};

export default function SignUp() {
  return (
    <AuthFormLayout title="Create an account" subtitle="Join wondrMart.">
      <SignUpBody />
    </AuthFormLayout>
  );
}
