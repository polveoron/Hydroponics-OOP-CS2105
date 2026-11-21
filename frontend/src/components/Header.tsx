import { Droplets, Plus } from 'lucide-react';
import { HYDRO_THEME } from '../themeConfig';
import { ActiveTab } from '../types/hydro';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenRecordModal: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'properties', label: 'Properties' },
  { id: 'reports', label: 'Reports' },
  { id: 'rates', label: 'Rates' },
];

export function Header({ activeTab, onSelectTab, onOpenRecordModal }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-sky-400/15 bg-[#041024]/85 backdrop-blur-md">
      <div className={`${HYDRO_THEME.layout.container} flex h-16 items-center justify-between gap-8`}>
        {/* brand */}
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-md"
        >
          <Droplets className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="hydro-title-gradient text-xl font-extrabold tracking-tight">
            Hydro-Analysis
          </span>
        </button>

        {/* NAVIGATION */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded ${
                  isActive
                    ? 'text-sky-300'
                    : 'text-[#a5c4e8] hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-sky-300 to-blue-500"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenRecordModal}
            className={HYDRO_THEME.buttons.primary}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Record Reading</span>
          </button>
        </div>
      </div>

      {/* mobile navigation */}
      <nav
        className="flex md:hidden items-center justify-around border-t border-sky-400/10 px-2 py-1.5"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-sky-500/15 text-sky-300'
                  : 'text-[#9ec2eb] hover:text-white'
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
