import { Menu, Plus, X } from 'lucide-react';
import { MainTab } from '../types/lms';

interface HeaderBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onOpenAddCourse: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS: { id: MainTab; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'sesi', label: 'Pengisian Sesi' },
  { id: 'rekap', label: 'Rekap Nilai' },
  { id: 'profil', label: 'Profil & Data' },
];

export default function HeaderBar({
  activeTab,
  onSelectTab,
  onOpenAddCourse,
  mobileMenuOpen,
  onToggleMobileMenu,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Tutup menu mata kuliah' : 'Buka menu mata kuliah'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('beranda')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#0B4EA2] transition-colors cursor-pointer"
          >
            Tuton LMS
          </button>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
                  active
                    ? 'text-[#0B4EA2] font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0B4EA2]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAddCourse}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Matkul</span>
          </button>
        </div>
      </div>

      {/* Mobile bottom tab row inside header only on <md */}
      <nav
        aria-label="Navigasi mobile"
        className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-1.5 bg-white overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#0B4EA2]/10 text-[#0B4EA2] font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
