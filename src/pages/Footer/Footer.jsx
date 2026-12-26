import { usePortfolio } from "@/data/PortfolioContext";
import { safeUrl } from "@/data/portfolio";
import React from "react";
import { FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaLink } from "react-icons/fa";

const icons = { github: FaGithub, linkedin: FaLinkedin, instagram: FaInstagram, twitter: FaTwitter, x: FaTwitter };

export default function Footer() {
  const { profiles: [profile], social_links } = usePortfolio();
  return (
    <footer className="bg-gray-900 text-gray-300 py-6 text-center mt-0">
      <div className="flex justify-center gap-6 mb-3 text-xl">
        {social_links.map(link => {
          const Icon = icons[link.platform.toLowerCase()] || FaLink;
          const url = safeUrl(link.url);
          return url && <a key={link.id} href={url} aria-label={link.platform} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><Icon /></a>;
        })}
      </div>
      <p className="text-sm text-gray-500">
        &copy; {new Date().getFullYear()} {profile.footer_name}. All rights reserved.
      </p>
    </footer>
  );
}
