import { noindexRobots } from "@/lib/seo";
import WishlistManager from "./WishlistManager";

export const metadata = {
  title: "Your Wishlist",
  description: "View and manage your saved wishlist items on wondrMart.",
  robots: noindexRobots,
};

export default function WishlistPage() {
  return <WishlistManager />;
}
