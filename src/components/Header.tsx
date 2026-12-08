import { Bookmark, BookOpen, Mic, Sliders } from "lucide-react";

export type ActiveTab = "studio" | "voices" | "design" | "saved";

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onNewStory: () => void;
}

export function Header({ activeTab, onSelectTab, onNewStory }: HeaderProps) {
  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "studio", label: "Story Studio" },
    { id: "voices", label: "Voice Library" },
    { id: "design", label: "Voice Design" },
    { id: "saved", label: "Saved Audio" },
  ];

  return (
    <header className="md:sticky md:top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 pt-[env(safe-area-inset-top)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab("studio");
          }}
          className="font-serif text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded"
        >
          Text to Voice
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded ${
                  isActive ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-blue-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewStory}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            New Story
          </button>
        </div>
      </div>
    </header>
  );
}

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  const items: Array<{ id: ActiveTab; label: string; Icon: typeof BookOpen }> = [
    { id: "studio", label: "Studio", Icon: BookOpen },
    { id: "voices", label: "Voices", Icon: Mic },
    { id: "design", label: "Design", Icon: Sliders },
    { id: "saved", label: "Saved", Icon: Bookmark },
  ];

  return (
    <nav
      aria-label="Mobile thumb navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 items-center h-14">
        {items.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive ? "text-blue-700 font-semibold" : "text-slate-600 font-medium"
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
