"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="w-full flex justify-between items-center px-6 py-4 bg-white fixed top-0 left-0 right-0 border-b border-gray-200 z-50">
      {/* Logo - always goes home */}
      <Link
        href="/"
        className="text-xl sm:text-2xl font-black tracking-tight text-black hover:underline"
      >
        TheGiveGarden
      </Link>

      {/* Links */}
      <div className="flex gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-black">
        {/* About us goes to home then scrolls */}
        <Link href="/#about_us" className="hover:underline">
          About us
        </Link>

        {/* Donate goes to home then scrolls */}
        <Link href="/#donate" className="hover:underline">
          Donate
        </Link>

        {/* Blog stays separate page */}
        <Link href="/blog" className="hover:underline">
          Blog
        </Link>
      </div>
    </nav>
  );
}
