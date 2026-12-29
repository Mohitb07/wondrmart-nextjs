import Navbar from "@/common/Navbar";
import Footer from "@/common/Footer";
import ShoppingAssistant from "@/common/ShoppingAssistant";

export default function RoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <ShoppingAssistant />
    </>
  );
}

