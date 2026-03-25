import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, ShoppingBag, Tag, Plus } from 'lucide-react';
import ClientHeader from '../components/client/ClientHeader';
import { toast } from 'sonner';

export default function Catalogue() {
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const categoryParam = urlParams.get('categorie');
    setSelectedCategory(categoryParam);
  }, [location.search]);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Categorie.list()
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const categoryImages = {
    0: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400',
    1: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=400',
    2: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=400',
    3: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400'
  };

  const fuzzyMatch = (text, search) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    const textLower = text.toLowerCase();
    if (textLower.includes(searchLower)) return true;
    let searchIndex = 0;
    for (let i = 0; i < textLower.length && searchIndex < searchLower.length; i++) {
      if (textLower[i] === searchLower[searchIndex]) searchIndex++;
    }
    return searchIndex === searchLower.length;
  };

  const filteredProducts = produits.filter(p => {
    const categoryMatch = !selectedCategory || p.categorie_id === selectedCategory;
    const searchMatch = fuzzyMatch(p.nom || '', searchTerm);
    return categoryMatch && searchMatch && p.stock > 0;
  });

  const getCategoryName = (catId) => {
    const cat = categories.find(c => c.id === catId);
    return cat?.nom || 'Sans catégorie';
  };

  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find(item => item.produit_id === product.id);
    
    if (existing) {
      existing.quantite += 1;
    } else {
      cart.push({
        produit_id: product.id,
        produit_nom: product.nom,
        produit_prix: product.prix_vente,
        produit_photo: product.photo,
        quantite: 1
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success('Produit ajouté à la commande');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientHeader />

      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>

        {/* Categories */}
        {!selectedCategory && !searchTerm && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
              <Tag className="w-8 h-8 text-blue-600" />
              Nos Catégories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, idx) => {
                const categoryProducts = produits.filter(p => p.categorie_id === cat.id && p.stock > 0);
                return (
                  <Link 
                    key={cat.id} 
                    to={createPageUrl('Catalogue') + `?categorie=${cat.id}`}
                  >
                    <Card className="cursor-pointer hover:shadow-2xl transition-all duration-300 overflow-hidden group h-full">
                      <div className="aspect-[4/3] overflow-hidden">
                        <img 
                          src={categoryImages[idx] || categoryImages[0]}
                          alt={cat.nom}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <CardContent className="p-6">
                        <h3 className="font-bold text-xl mb-2 group-hover:text-blue-600 transition-colors">
                          {cat.nom}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">{cat.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-blue-600">
                            {categoryProducts.length} produits
                          </span>
                          <span className="text-blue-600 group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Products Grid */}
        {(selectedCategory || searchTerm) && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {selectedCategory ? getCategoryName(selectedCategory) : 'Résultats de recherche'}
              </h2>
              {selectedCategory && (
                <Button variant="outline" onClick={() => {
                  setSelectedCategory(null);
                  window.history.pushState({}, '', createPageUrl('Catalogue'));
                }}>
                  Voir toutes les catégories
                </Button>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun produit trouvé</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {filteredProducts.map(product => (
                  <Card key={product.id} className="hover:shadow-xl transition-all duration-300 group">
                    <CardContent className="p-0">
                      <Link to={createPageUrl('ProduitDetail') + `?id=${product.id}`}>
                        <div className="aspect-square bg-gray-100 overflow-hidden">
                          {product.photo ? (
                            <img 
                              src={product.photo} 
                              alt={product.nom}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ShoppingBag className="w-12 h-12 text-gray-300" />
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="p-3">
                        <Link to={createPageUrl('ProduitDetail') + `?id=${product.id}`}>
                          <h3 className="font-semibold text-sm md:text-base mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[40px]">
                            {product.nom}
                          </h3>
                        </Link>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg md:text-xl font-bold text-blue-600">
                            {product.prix_vente?.toFixed(2)} €
                          </span>
                        </div>
                        <Button 
                          onClick={(e) => {
                            e.preventDefault();
                            addToCart(product);
                          }}
                          className="w-full h-9 text-sm"
                          size="sm"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Ajouter
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}