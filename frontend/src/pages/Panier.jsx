import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Trash2, ShoppingCart, Plus, Minus } from 'lucide-react';
import ClientHeader from '../components/client/ClientHeader';
import { toast } from 'sonner';

export default function Panier() {
  const [cart, setCart] = useState([]);
  const [showOrderDialog, setShowOrderDialog] = useState(false);
  const [orderForm, setOrderForm] = useState({
    client_nom: '',
    client_prenom: '',
    client_adresse: '',
    client_telephone: '',
    client_email: '',
    notes: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
    window.addEventListener('cartUpdated', loadCart);
    return () => window.removeEventListener('cartUpdated', loadCart);
  }, []);

  const loadCart = () => {
    const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(cartData);
  };

  const updateQuantity = (index, delta) => {
    const newCart = [...cart];
    newCart[index].quantite += delta;
    if (newCart[index].quantite <= 0) {
      newCart.splice(index, 1);
    }
    localStorage.setItem('cart', JSON.stringify(newCart));
    setCart(newCart);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const removeItem = (index) => {
    const newCart = cart.filter((_, i) => i !== index);
    localStorage.setItem('cart', JSON.stringify(newCart));
    setCart(newCart);
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success('Produit retiré');
  };

  const total = cart.reduce((sum, item) => sum + (item.produit_prix * item.quantite), 0);

  const createOrderMutation = useMutation({
    mutationFn: async (orderData) => {
      const numero = `CMD-${Date.now()}`;
      return base44.entities.Commande.create({
        ...orderData,
        numero,
        date: new Date().toISOString().split('T')[0],
        statut: 'en_attente'
      });
    },
    onSuccess: () => {
      toast.success('Commande envoyée avec succès!');
      localStorage.removeItem('cart');
      window.dispatchEvent(new Event('cartUpdated'));
      setShowOrderDialog(false);
      navigate(createPageUrl('Home'));
    }
  });

  const handleOrder = () => {
    if (!orderForm.client_nom || !orderForm.client_prenom || !orderForm.client_telephone) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    if (cart.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    createOrderMutation.mutate({
      produits: cart,
      total: total,
      ...orderForm
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ClientHeader />

      <div className="pt-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to={createPageUrl('Catalogue')} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-5 h-5" />
          <span>Continuer mes achats</span>
        </Link>

        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <ShoppingCart className="w-8 h-8" />
          Ma Commande
        </h1>

        {cart.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Votre panier est vide</p>
              <Link to={createPageUrl('Catalogue')}>
                <Button>Découvrir nos produits</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Produits ({cart.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cart.map((item, index) => (
                    <div key={index} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        {item.produit_photo ? (
                          <img src={item.produit_photo} alt={item.produit_nom} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingCart className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{item.produit_nom}</h3>
                        <p className="text-blue-600 font-bold">{item.produit_prix?.toFixed(2)} €</p>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(index, -1)}
                            className="h-8 w-8"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="w-8 text-center font-medium">{item.quantite}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => updateQuantity(index, 1)}
                            className="h-8 w-8"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xl font-semibold">Total</span>
                  <span className="text-3xl font-bold text-blue-600">{total.toFixed(2)} €</span>
                </div>
                <Button 
                  onClick={() => setShowOrderDialog(true)}
                  className="w-full h-12 text-lg"
                >
                  Passer la commande
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Order Dialog */}
      <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Finaliser la commande</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Nom *</label>
                <Input
                  value={orderForm.client_nom}
                  onChange={(e) => setOrderForm({...orderForm, client_nom: e.target.value})}
                  placeholder="Nom"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Prénom *</label>
                <Input
                  value={orderForm.client_prenom}
                  onChange={(e) => setOrderForm({...orderForm, client_prenom: e.target.value})}
                  placeholder="Prénom"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Adresse</label>
              <Input
                value={orderForm.client_adresse}
                onChange={(e) => setOrderForm({...orderForm, client_adresse: e.target.value})}
                placeholder="Adresse complète"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Téléphone *</label>
              <Input
                value={orderForm.client_telephone}
                onChange={(e) => setOrderForm({...orderForm, client_telephone: e.target.value})}
                placeholder="Numéro de téléphone"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <Input
                type="email"
                value={orderForm.client_email}
                onChange={(e) => setOrderForm({...orderForm, client_email: e.target.value})}
                placeholder="votre@email.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Notes</label>
              <Textarea
                value={orderForm.notes}
                onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                placeholder="Informations complémentaires..."
                rows={3}
              />
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-blue-900 mb-1">Total de la commande</p>
              <p className="text-2xl font-bold text-blue-600">
                {total.toFixed(2)} €
              </p>
              <p className="text-xs text-gray-600 mt-1">{cart.length} produit(s)</p>
            </div>
            <Button onClick={handleOrder} className="w-full" disabled={createOrderMutation.isPending}>
              {createOrderMutation.isPending ? 'Envoi...' : 'Confirmer la commande'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}