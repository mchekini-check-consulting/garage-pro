import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Mail, Package, Plus, ShoppingCart } from 'lucide-react';
import ClientHeader from '../components/client/ClientHeader';
import { toast } from 'sonner';

export default function ProduitDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['produit', productId],
    queryFn: async () => {
      const products = await base44.entities.Produit.list();
      return products.find(p => p.id === productId);
    },
    enabled: !!productId
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Categorie.list()
  });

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

  if (isLoading || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ClientHeader />
        <div className="flex items-center justify-center min-h-screen">Chargement...</div>
      </div>
    );
  }

  const images = [
    product.photo,
    product.photo_secondaire_1,
    product.photo_secondaire_2,
    product.photo_secondaire_3
  ].filter(Boolean);

  const category = categories.find(c => c.id === product.categorie_id);

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientHeader />

      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to={createPageUrl('Catalogue')} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-5 h-5" />
          <span>Retour au catalogue</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="max-w-md">
            <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
              {images[selectedImage] ? (
                <img 
                  src={images[selectedImage]} 
                  alt={product.nom}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-24 h-24 text-gray-300" />
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-blue-600' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {category && (
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium mb-4">
                {category.nom}
              </span>
            )}
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">{product.nom}</h1>
            {product.reference && (
              <p className="text-gray-500 mb-4">Réf: {product.reference}</p>
            )}
            
            <div className="mb-6">
              <span className="text-4xl font-bold text-blue-600">
                {product.prix_vente?.toFixed(2)} €
              </span>
            </div>

            {product.stock > 0 ? (
              <div className="mb-6">
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  En stock ({product.stock} disponibles)
                </span>
              </div>
            ) : (
              <div className="mb-6">
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  Rupture de stock
                </span>
              </div>
            )}

            <div className="space-y-3 mb-8">
              <Button 
                onClick={() => addToCart(product)}
                disabled={product.stock === 0}
                className="w-full h-12 text-base"
                size="lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Ajouter à la commande
              </Button>
              <Link to={createPageUrl('Panier')}>
                <Button 
                  variant="outline"
                  className="w-full h-12 text-base"
                  size="lg"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Accéder à la commande
                </Button>
              </Link>
              <a href="#contact">
                <Button 
                  variant="outline"
                  className="w-full h-12 text-base"
                  size="lg"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  Nous contacter
                </Button>
              </a>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {product.description || 'Aucune description disponible'}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}