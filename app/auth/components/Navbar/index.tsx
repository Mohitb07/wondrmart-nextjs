import Image from "next/image";
import Link from "next/link";
import logo from "@/public/logo.png";

export default function AuthNavbar() {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950 text-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <Image src={logo} alt="" width={30} height={30} priority />
          <span>wondr<span className="text-brand">Mart</span></span>
        </Link>
      </div>
    </header>
  );
}
