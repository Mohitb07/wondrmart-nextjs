import Container from "@/common/Container";
import Checkout from "./components/CheckoutDetail";
import { noindexRobots } from "@/lib/seo";

export const metadata = {
  title: "Checkout",
  description: "Complete your purchase securely on wondrMart.",
  robots: noindexRobots,
};

export default function CheckoutPage() {
  return (
    <Container styles="py-6 sm:py-8">
      <main>
        <Checkout />
      </main>
    </Container>
  );
}
