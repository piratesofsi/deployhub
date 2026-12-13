import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";

function DeployHubLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3L20 7.5L12 12L4 7.5L12 3Z"
            stroke="white"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M4 12L12 16.5L20 12"
            stroke="white"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M4 16.5L12 21L20 16.5"
            stroke="white"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <span className="text-xl font-bold tracking-tight text-white">
        Deploy<span className="text-violet-400">Hub</span>
      </span>
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav
      className={`fixed left-1/2 z-50 -translate-x-1/2 transition-all duration-500 ease-in-out
        ${
          scrolled
            ? "top-4 w-[calc(100%-2rem)] max-w-6xl rounded-full border border-white/10 bg-[#111118]/65 shadow-xl shadow-black/20 backdrop-blur-2xl"
            : "top-0 w-full border-b border-white/10 bg-[#0b0b0f]"
        }`}
    >
      <div
        className={`mx-auto flex items-center justify-between px-6 transition-all duration-500 md:px-10
          ${scrolled ? "h-16" : "h-20 max-w-7xl"}`}
      >
        <a href="/">
          <DeployHubLogo />
        </a>

        <div className="hidden items-center gap-10 md:flex">
          <a
            href="#features"
            className="text-[14px] text-gray-400 transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#how-it-works"
            className="text-[14px] text-gray-400 transition hover:text-white"
          >
            How it works
          </a>

          <a
            href="#documentation"
            className="text-[14px] text-gray-400 transition hover:text-white"
          >
            Documentation
          </a>
        </div>

        <a
          href="https://github.com/piratesofsi/deployhub"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:border-violet-500/50 hover:bg-violet-500/10"
        >
          <FaGithub size={19} />
        
          
        </a>
      </div>
    </nav>
  );
}
