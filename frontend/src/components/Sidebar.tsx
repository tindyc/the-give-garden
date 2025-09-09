"use client";

import Link from "next/link";
import { GoLaw } from "react-icons/go";
import { FaUserShield } from "react-icons/fa";
import { RiRefund2Line } from "react-icons/ri";
import { MdOutlineContactPhone, MdAdminPanelSettings } from "react-icons/md";

export default function Sidebar() {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col justify-between items-center w-14 bg-black text-white fixed top-0 left-0 h-screen pt-20 pb-8 z-40">
        {/* Policy icons */}
        <div className="flex flex-col gap-6 text-lg">
          {/* Terms & Conditions */}
          <Link
            href="/terms"
            aria-label="Terms & Conditions"
            className="group relative flex justify-center"
          >
            <GoLaw size={22} />
            <span className="absolute left-12 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap transition">
              Terms
            </span>
          </Link>

          {/* Privacy Policy */}
          <Link
            href="/privacy"
            aria-label="Privacy Policy"
            className="group relative flex justify-center"
          >
            <FaUserShield size={20} />
            <span className="absolute left-12 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap transition">
              Privacy
            </span>
          </Link>

          {/* Refund Policy */}
          <Link
            href="/refund"
            aria-label="Refund Policy"
            className="group relative flex justify-center"
          >
            <RiRefund2Line size={20} />
            <span className="absolute left-12 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap transition">
              Refund
            </span>
          </Link>

          {/* Contact */}
          <Link
            href="/contact"
            aria-label="Contact"
            className="group relative flex justify-center"
          >
            <MdOutlineContactPhone size={22} />
            <span className="absolute left-12 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap transition">
              Contact
            </span>
          </Link>
        </div>

        {/* Admin at bottom */}
        <div className="flex flex-col items-center text-xs tracking-widest">
          <Link
            href="/login"
            aria-label="Admin Login"
            className="group relative flex flex-col items-center"
          >
            <MdAdminPanelSettings size={22} />
            <span className="absolute left-12 opacity-0 group-hover:opacity-100 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap transition">
              Admin
            </span>
          </Link>
        </div>
      </aside>

      {/* Mobile Bottom Bar */}
      <aside className="flex md:hidden fixed bottom-0 left-0 right-0 bg-black text-white py-2 px-4 z-40">
        <div className="flex justify-between items-center w-full text-sm">
          {/* Policy icons with labels always visible */}
          <div className="flex gap-6">
            <Link href="/terms" aria-label="Terms & Conditions" className="flex flex-col items-center">
              <GoLaw size={20} />
              <span className="text-[10px] mt-1">Terms</span>
            </Link>
            <Link href="/privacy" aria-label="Privacy Policy" className="flex flex-col items-center">
              <FaUserShield size={18} />
              <span className="text-[10px] mt-1">Privacy</span>
            </Link>
            <Link href="/refund" aria-label="Refund Policy" className="flex flex-col items-center">
              <RiRefund2Line size={20} />
              <span className="text-[10px] mt-1">Refund</span>
            </Link>
            <Link href="/contact" aria-label="Contact" className="flex flex-col items-center">
              <MdOutlineContactPhone size={22} />
              <span className="text-[10px] mt-1">Contact</span>
            </Link>
          </div>

          {/* Admin icon with label */}
          <Link href="/login" aria-label="Admin Login" className="flex flex-col items-center">
            <MdAdminPanelSettings size={20} />
            <span className="text-[10px] mt-1">Admin</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
