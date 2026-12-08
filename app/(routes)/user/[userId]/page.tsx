import { getUserById } from "@/actions/getUser";
import { noindexRobots } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  HiOutlineCalendarDays,
  HiOutlineCheckBadge,
  HiOutlineEnvelope,
  HiOutlineHeart,
  HiOutlineMapPin,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
} from "react-icons/hi2";
import AccountSecurity from "./components/AccountSecurity";
import AccountCTA from "./components/CTA";

export async function generateMetadata({
  params,
}: {
  params: { userId: string };
}): Promise<Metadata> {
  try {
    const user = await getUserById(params.userId);
    return {
      title: user
        ? `${user.username}'s Account | wondrMart`
        : "Your Account | wondrMart",
      description: `Manage orders, addresses, and wishlist for ${
        user?.username ?? "your"
      } wondrMart account.`,
      robots: noindexRobots,
    };
  } catch {
    return {
      title: "Your Account | wondrMart",
      description: "Manage your wondrMart account.",
      robots: noindexRobots,
    };
  }
}

const User = async ({ params }: { params: { userId: string } }) => {
  const { userId } = params;
  const user = await getUserById(userId);

  if (!user) {
    notFound();
  }

  let memberSince = "Member";
  if (user.createdAt) {
    const d = new Date(user.createdAt);
    if (!isNaN(d.getTime())) {
      memberSince = `Member since ${d.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })}`;
    }
  }

  const initial = (user.username?.[0] || user.email?.[0] || "U").toUpperCase();

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Unified Profile Hero Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950 border border-zinc-800/80 backdrop-blur-xl shadow-xl shadow-black/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Avatar */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-brand/60 bg-zinc-800 flex items-center justify-center flex-shrink-0 shadow-lg">
              {user.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl sm:text-3xl font-extrabold text-brand">
                  {initial}
                </span>
              )}
            </div>

            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white truncate">
                  Welcome back, {user.username}
                </h1>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-brand/10 text-brand border border-brand/25">
                  <HiOutlineCheckBadge className="text-sm" />
                  <span>Verified Customer</span>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-zinc-400 flex-wrap">
                {user.email && (
                  <span className="flex items-center gap-1.5 min-w-0">
                    <HiOutlineEnvelope className="text-sm text-zinc-500 flex-shrink-0" />
                    <span className="font-medium text-zinc-200 truncate">
                      {user.email}
                    </span>
                  </span>
                )}
                {user.email && <span className="text-zinc-600">•</span>}
                <span className="flex items-center gap-1.5">
                  <HiOutlineCalendarDays className="text-sm text-zinc-500 flex-shrink-0" />
                  <span>{memberSince}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 text-xs font-semibold text-zinc-300 flex-shrink-0">
            <HiOutlineSparkles className="text-brand text-base" />
            <span>wondrMart Member</span>
          </div>
        </div>
      </div>

      {/* Account Feature Hub (3-Column Navigation Grid) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
            Account Navigation
          </h2>
          <p className="text-xs text-zinc-400">
            Manage your purchases &amp; preferences
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <AccountCTA
            userId={userId}
            navigateTo="orders"
            title="Your Orders"
            subtitle="Track live packages, download PDF invoices, and reorder past purchases."
            tag="Order History"
            icon={<HiOutlineShoppingBag className="text-brand" />}
            gradient="from-brand/15 via-brand/5 to-transparent"
          />

          <AccountCTA
            userId={userId}
            navigateTo="addresses"
            title="Saved Addresses"
            subtitle="Manage delivery locations, billing details, and set default shipping address."
            tag="Shipping"
            icon={<HiOutlineMapPin className="text-amber-400" />}
            gradient="from-amber-500/15 via-amber-500/5 to-transparent"
          />

          <AccountCTA
            userId={userId}
            navigateTo="wishlist"
            title="Your Wishlist"
            subtitle="Explore saved favorites, receive price drop alerts, and quickly add to cart."
            tag="Saved Items"
            icon={<HiOutlineHeart className="text-rose-400" />}
            gradient="from-rose-500/15 via-rose-500/5 to-transparent"
          />
        </div>
      </div>

      {/* Account & Session Security Panel */}
      <AccountSecurity />

      {/* Personalized Recommendations Section
      <div className="pt-4">
        <RecommendedProducts userId={userId} />
      </div> */}
    </div>
  );
};

export default User;
