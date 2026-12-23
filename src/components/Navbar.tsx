import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onBookTrial?: () => void;
}

export const NAV_ITEMS = [
  { id: 'home', label: 'Overview' },
  { id: 'timings', label: 'Timings' },
  { id: 'pricing', label: 'Membership' },
  { id: 'trainers', label: 'Trainers' },
  { id: 'macro-calculator', label: 'Macros' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Location' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onBookTrial }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#E5E1D8] text-[#14161A]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center cursor-pointer shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 rounded-md"
          >
            <BrandLogo />
          </button>

          <div className="hidden lg:flex items-center justify-end gap-3 min-w-0 flex-1">
            <nav
              aria-label="Primary Navigation"
              className="flex items-center justify-end gap-0.5 flex-nowrap overflow-x-auto no-scrollbar"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-2.5 py-1.5 rounded-lg text-[13px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lime-600 ${
                      isActive
                        ? 'bg-[#14161A] text-[#D4F018] font-semibold'
                        : 'text-slate-700 hover:text-[#14161A] hover:bg-[#EAE7DD]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onBookTrial) {
                  onBookTrial();
                } else {
                  handleNavClick('home');
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-[13px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
            >
              Book trial
            </button>
          </div>

          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onBookTrial) {
                  onBookTrial();
                } else {
                  handleNavClick('home');
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150"
            >
              Book trial
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle Menu"
              className="p-2 rounded-lg border border-[#E5E1D8] bg-[#FCFBF8] text-slate-800 hover:bg-[#EFECE4] cursor-pointer transition-colors duration-150"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F7F6F2] border-t border-[#E5E1D8] px-4 py-3 space-y-1 shadow-md">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left h-9 px-3 rounded-lg text-sm flex items-center justify-between transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#14161A] text-[#D4F018] font-semibold'
                    : 'text-slate-700 hover:text-[#14161A] hover:bg-[#EAE7DD]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
