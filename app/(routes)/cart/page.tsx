import Container from "@/common/Container";
import CartDetail from "./components/CartDetail";
import { noindexRobots } from "@/lib/seo";

export const metadata = {
  title: "Your Shopping Cart",
  description: "Review and manage the items in your wondrMart shopping cart.",
  robots: noindexRobots,
};

const Cart = () => {
  return (
    <Container styles="py-6 md:py-10">
      <main>
        <CartDetail />
      </main>
    </Container>
  );
};
export default Cart;
