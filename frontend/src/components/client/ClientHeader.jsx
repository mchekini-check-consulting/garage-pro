import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Wrench, ShoppingCart, Menu, X, ChevronDown, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ClientHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Categorie.list()
  });

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.reduce((sum, item) => sum + item.quantite, 0));
    };
    
    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);
    return () => window.removeEventListener('cartUpdated', updateCartCount);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">AutoPro</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to={createPageUrl('Home')} className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
              Accueil
            </Link>
            
            {/* Catalogue Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-gray-600 hover:text-blue-600 transition-colors font-medium">
                Catalogue
                <ChevronDown className="w-4 h-4" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
                <div className="p-2">
                  <Link
                    to={createPageUrl('Catalogue')}
                    className="block px-4 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors font-medium"
                  >
                    Tous les produits
                  </Link>
                  <div className="border-t border-gray-100 my-2"></div>
                  {categories.map(cat => (
                    <Link
                      key={cat.id}
                      to={`${createPageUrl('Catalogue')}?categorie=${cat.id}`}
                      className="block px-4 py-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                    >
                      {cat.nom}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <a href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
              Contact
            </a>

            <Link to={createPageUrl('Panier')}>
              <Button variant="outline" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-blue-600 text-white px-2 min-w-[20px] h-5">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>

            <Link to={createPageUrl('Dashboard')}>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700">
                <Shield className="w-4 h-4 mr-2" />
                Admin
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <Link to={createPageUrl('Panier')}>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-blue-600 text-white px-1.5 min-w-[18px] h-4 text-xs">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4">
          <div className="flex flex-col gap-3">
            <Link to={createPageUrl('Home')} className="py-2 text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Accueil
            </Link>
            <button
              onClick={() => setCatalogueOpen(!catalogueOpen)}
              className="flex items-center justify-between py-2 text-gray-600"
            >
              Catalogue
              <ChevronDown className={`w-4 h-4 transition-transform ${catalogueOpen ? 'rotate-180' : ''}`} />
            </button>
            {catalogueOpen && (
              <div className="pl-4 space-y-2">
                <Link
                  to={createPageUrl('Catalogue')}
                  className="block py-2 text-gray-600"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Tous les produits
                </Link>
                {categories.map(cat => (
                  <Link
                    key={cat.id}
                    to={createPageUrl('Catalogue') + `?categorie=${cat.id}`}
                    className="block py-2 text-gray-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {cat.nom}
                  </Link>
                ))}
              </div>
            )}
            <a href="#contact" className="py-2 text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </a>
            <Link to={createPageUrl('Dashboard')} onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700">
                <Shield className="w-4 h-4 mr-2" />
                Administration
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}