import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  LayoutDashboard, 
  Users, 
  Truck, 
  Tags, 
  Package, 
  FileText, 
  Receipt,
  Wrench,
  X,
  PackagePlus,
  TrendingUp,
  MessageSquare,
  ShoppingBag
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const menuItems = [
  { icon: LayoutDashboard, label: 'Tableau de bord', page: 'Dashboard' },
  { icon: Users, label: 'Clients', page: 'Clients' },
  { icon: MessageSquare, label: 'Messages', page: 'Messages' },
  { icon: Truck, label: 'Fournisseurs', page: 'Fournisseurs' },
  { icon: Tags, label: 'Catégories', page: 'Categories' },
  { icon: Package, label: 'Produits', page: 'Produits' },
  { icon: FileText, label: 'Devis', page: 'Devis' },
  { icon: Receipt, label: 'Factures', page: 'Factures' },
  { icon: PackagePlus, label: 'Entrées marchandise', page: 'EntreesMarchandise' },
  { icon: TrendingUp, label: 'Mouvements stock', page: 'MouvementsStock' },
  { icon: ShoppingBag, label: 'Commandes', page: 'Commandes' },
];

const themes = {
  blue: {
    gradient: 'from-gray-900 to-gray-800',
    active: 'bg-blue-600 shadow-blue-600/30',
    logo: 'from-blue-500 to-blue-700'
  },
  green: {
    gradient: 'from-emerald-900 to-emerald-800',
    active: 'bg-emerald-600 shadow-emerald-600/30',
    logo: 'from-emerald-500 to-emerald-700'
  },
  purple: {
    gradient: 'from-purple-900 to-purple-800',
    active: 'bg-purple-600 shadow-purple-600/30',
    logo: 'from-purple-500 to-purple-700'
  }
};

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const [currentTheme, setCurrentTheme] = React.useState(() => {
    return localStorage.getItem('sidebar-theme') || 'blue';
  });

  const { data: contacts = [] } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => base44.entities.Contact.list()
  });

  const unreadCount = contacts.filter(m => !m.lu).length;

  const changeTheme = (theme) => {
    setCurrentTheme(theme);
    localStorage.setItem('sidebar-theme', theme);
  };

  const theme = themes[currentTheme];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 h-full w-72 bg-gradient-to-b z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        theme.gradient,
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <Link to={createPageUrl('Home')} className="flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center", theme.logo)}>
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">AutoPro</span>
            </Link>
            <button 
              onClick={onClose}
              className="lg:hidden p-2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = currentPath.includes(item.page);
              return (
                <Link
                  key={item.page}
                  to={createPageUrl(item.page)}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                    isActive 
                      ? `${theme.active} text-white shadow-lg` 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <item.icon className={cn("w-5 h-5", isActive && "text-white")} />
                  <span className="font-medium">{item.label}</span>
                  {item.page === 'Messages' && unreadCount > 0 && (
                    <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Theme Selector */}
          <div className="px-4 py-3 border-t border-gray-700">
            <p className="text-xs text-gray-400 mb-2">Thème</p>
            <div className="flex gap-2">
              <button
                onClick={() => changeTheme('blue')}
                className={cn(
                  "w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 transition-transform hover:scale-110",
                  currentTheme === 'blue' && "ring-2 ring-white ring-offset-2 ring-offset-gray-800"
                )}
                title="Thème Bleu"
              />
              <button
                onClick={() => changeTheme('green')}
                className={cn(
                  "w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 transition-transform hover:scale-110",
                  currentTheme === 'green' && "ring-2 ring-white ring-offset-2 ring-offset-gray-800"
                )}
                title="Thème Vert"
              />
              <button
                onClick={() => changeTheme('purple')}
                className={cn(
                  "w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-purple-700 transition-transform hover:scale-110",
                  currentTheme === 'purple' && "ring-2 ring-white ring-offset-2 ring-offset-gray-800"
                )}
                title="Thème Violet"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-700">
            <Link 
              to={createPageUrl('Home')}
              className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
            >
              ← Retour au site
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}