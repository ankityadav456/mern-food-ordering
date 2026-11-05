import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaWhatsapp,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { showToast } from "../utils/showToast.jsx";
import logo from "../assets/Images/AppLogo.png";

const Footer = () => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      showToast("Please enter your email address", "error");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail)) {
      showToast("Please enter a valid email", "error");
      return;
    }
    showToast("Thank you! ₹150 coupon sent to your inbox.", "success");
    setNewsletterEmail("");
  };

  return (
    <footer
      className={`transition-colors duration-300 ${
        isDark
          ? "bg-[#09090d] text-neutral-300 border-t border-neutral-800"
          : "bg-neutral-50 text-neutral-700 border-t border-neutral-200"
      }`}
    >
      {/* Main 4-Column Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Column 1: Brand & Bio (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src={logo}
                alt="Yumigo Logo"
                className="w-14 h-14 object-contain"
              />
              <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Yumi<span className="text-orange-500">go</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 pr-2">
              Authentic dum biryanis, stone-baked desi pizzas, and kitchen-fresh
              dishes prepared with real whole spices and slow-fire cooking,
              delivered piping hot to your doorstep.
            </p>

            {/* Social Links */}
            <div className="pt-1">
              <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block mb-2.5">
                Follow Us
              </span>
              <div className="flex items-center gap-2">
                {[
                  { icon: FaInstagram, href: "https://instagram.com", label: "Instagram" },
                  { icon: FaFacebookF, href: "https://facebook.com", label: "Facebook" },
                  { icon: FaTwitter, href: "https://twitter.com", label: "Twitter" },
                  { icon: FaYoutube, href: "https://youtube.com", label: "YouTube" },
                  { icon: FaWhatsapp, href: "https://wa.me/919137580969?text=Hi%20Yumigo!", label: "WhatsApp" },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={i}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 dark:text-neutral-400 bg-neutral-200/60 dark:bg-neutral-800/80 hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 dark:hover:text-white transition-colors duration-200"
                    >
                      <Icon size={13} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2: Explore Menu (2.5 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              Menu Picks
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { name: "Royal Dum Biryani", to: "/menu?category=Biryani" },
                { name: "Desi Pizzas", to: "/menu?category=Pizza" },
                { name: "Street Burgers", to: "/menu?category=Burger" },
                { name: "Indo-Chinese", to: "/menu?category=Chinese" },
                { name: "Tandoori Chicken", to: "/menu?category=Chicken" },
                { name: "All Dishes", to: "/menu" },
              ].map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.to}
                    className="text-neutral-500 dark:text-neutral-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Navigation (2.5 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {[
                { name: "Home", to: "/" },
                { name: "Book a Table", to: "/book-table" },
                { name: "My Wishlist", to: "/wishlist" },
                { name: "Cart & Checkout", to: "/cart" },
                { name: "Track My Order", to: "/dashboard" },
                { name: "My Profile", to: "/profile" },
              ].map((item, idx) => (
                <li key={idx}>
                  <Link
                    to={item.to}
                    className="text-neutral-500 dark:text-neutral-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter & Contact (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
                Get ₹150 Off Your Order
              </h3>
              <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Join our dining club for chef specials, seasonal discounts, and coupon drops.
              </p>
            </div>

            {/* Newsletter Subscription Form */}
            <form onSubmit={handleSubscribe} className="relative">
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full h-9 px-3.5 text-xs rounded-lg border transition-colors focus:outline-none focus:border-orange-500 bg-white dark:bg-neutral-850 border-neutral-300 dark:border-neutral-700/80 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                >
                  Join
                </button>
              </div>
            </form>

            {/* Direct Contact Info */}
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800/80 space-y-2 text-xs text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center gap-2.5">
                <FaPhoneAlt className="text-orange-500 shrink-0 text-[11px]" />
                <a
                  href="tel:+919137580969"
                  className="hover:text-orange-500 transition-colors font-medium"
                >
                  +91 91375 80969
                </a>
                <span className="text-neutral-400 dark:text-neutral-600">• 10 AM – 11 PM</span>
              </div>

              <div className="flex items-center gap-2.5">
                <FaWhatsapp className="text-[#25D366] shrink-0 text-sm" />
                <a
                  href="https://wa.me/919137580969?text=Hi%20Yumigo!%20I%20have%20a%20question%20about%20an%20order."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline flex items-center gap-1.5"
                >
                  <span>Chat on WhatsApp</span>
                  <span className="text-[10px] font-normal text-neutral-400">(Instant support)</span>
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <FaEnvelope className="text-orange-500 shrink-0 text-[11px]" />
                <a
                  href="mailto:support@yumigo.com"
                  className="hover:text-orange-500 transition-colors"
                >
                  support@yumigo.com
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="text-orange-500 shrink-0 mt-0.5 text-[11px]" />
                <span>123 Food Street, Bandra West, Mumbai, India</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Legal */}
      <div className="border-t border-neutral-200 dark:border-neutral-800/80 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <div>
            © {new Date().getFullYear()} Yumigo. All rights reserved.
          </div>

          <div className="flex items-center gap-5">
            <span className="hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer">
              Terms of Service
            </span>
            <span className="hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <a
              href="mailto:support@yumigo.com"
              className="hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
