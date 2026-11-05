import React from "react";
import { FaWhatsapp } from "react-icons/fa";

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || "919137580969";

const WhatsAppContact = ({ phoneNumber = WHATSAPP_NUMBER }) => {
  const cleanNumber = phoneNumber.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
    "Hi Yumigo! I have a question about food ordering / table reservation."
  )}`;

  return (
    <aside
      aria-label="WhatsApp Contact"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 select-none pointer-events-auto"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative flex items-center cursor-pointer"
      >
        {/* Floating Tooltip to the left — displays ONLY on hover, button does NOT expand */}
        <div
          role="tooltip"
          className="absolute right-full mr-3 hidden sm:flex items-center px-3.5 py-1.5 rounded-xl bg-neutral-900/95 dark:bg-neutral-800/95 backdrop-blur-md text-white text-xs font-semibold shadow-xl border border-white/10 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none whitespace-nowrap"
        >
          <span>Chat on WhatsApp</span>
          {/* Subtle triangle arrow pointing to the button */}
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-neutral-900/95 dark:bg-neutral-800/95 rotate-45 border-r border-t border-white/10" />
        </div>

        {/* Stable, Perfect Circular WhatsApp Button — Never expands */}
        <div className="w-13 h-13 sm:w-14 sm:h-14 aspect-square rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shrink-0 shadow-lg hover:shadow-xl hover:shadow-emerald-500/25 hover:scale-105 active:scale-95 transition-all duration-200">
          <FaWhatsapp className="text-2xl sm:text-[28px] text-white drop-shadow-xs" />
        </div>
      </a>
    </aside>
  );
};

export default WhatsAppContact;
