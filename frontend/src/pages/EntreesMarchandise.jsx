import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Eye, PackagePlus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function EntreesMarchandise() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    reference: '',
    raison: 'Achat fournisseur',
    commentaire: '',
    produits: []
  });

  const queryClient = useQueryClient();

  const { data: entrees = [], isLoading } = useQuery({
    queryKey: ['entrees_marchandise'],
    queryFn: () => base44.entities.EntreeMarchandise.list('-created_date')
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const entree = await base44.entities.EntreeMarchandise.create(data);
      
      // Update stock and create movements
      for (const ligne of data.produits) {
        const produit = produits.find(p => p.id === ligne.produit_id);
        if (produit) {
          const stockAvant = produit.stock || 0;
          const stockApres = stockAvant + ligne.quantite;
          
          // Update product stock
          await base44.entities.Produit.update(ligne.produit_id, {
            stock: stockApres
          });
          
          // Create stock movement
          await base44.entities.MouvementStock.create({
            date: data.date,
            type: 'entree',
            raison: data.raison,
            produit_id: ligne.produit_id,
            produit_nom: ligne.produit_nom,
            produit_reference: produit.reference,
            quantite: ligne.quantite,
            prix_unitaire: ligne.prix_unitaire,
            reference_document: data.reference,
            document_id: entree.id,
            stock_avant: stockAvant,
            stock_apres: stockApres
          });
        }
      }
      
      return entree;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrees_marchandise'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements_stock'] });
      toast.success('Entrée de marchandise créée avec succès');
      closeDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.EntreeMarchandise.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entrees_marchandise'] });
      toast.success('Entrée supprimée');
    }
  });

  const generateReference = () => {
    const date = new Date();
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ENT-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${num}`;
  };

  const openDialog = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      reference: generateReference(),
      raison: 'Achat fournisseur',
      commentaire: '',
      produits: []
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
  };

  const addProduit = () => {
    setFormData({
      ...formData,
      produits: [...formData.produits, { produit_id: '', produit_nom: '', quantite: 1, prix_unitaire: 0, total: 0 }]
    });
  };

  const updateProduit = (index, field, value) => {
    const newProduits = [...formData.produits];
    newProduits[index][field] = value;

    if (field === 'produit_id') {
      const produit = produits.find(p => p.id === value);
      if (produit) {
        newProduits[index].produit_nom = produit.nom;
        newProduits[index].prix_unitaire = produit.prix_achat || 0;
      }
    }

    const qte = newProduits[index].quantite || 0;
    const prix = newProduits[index].prix_unitaire || 0;
    newProduits[index].total = qte * prix;

    setFormData({ ...formData, produits: newProduits });
  };

  const removeProduit = (index) => {
    setFormData({
      ...formData,
      produits: formData.produits.filter((_, i) => i !== index)
    });
  };

  const calculateTotal = () => {
    return formData.produits.reduce((sum, p) => sum + (p.total || 0), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.produits.length === 0) {
      toast.error('Ajoutez au moins un produit');
      return;
    }
    
    createMutation.mutate({
      ...formData,
      total_montant: calculateTotal()
    });
  };

  const filteredEntrees = entrees.filter(e =>
    (e.reference?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (e.raison?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const getRaisonColor = (raison) => {
    const colors = {
      'Achat fournisseur': 'bg-blue-100 text-blue-700',
      'Retour client': 'bg-green-100 text-green-700',
      'Correction stock': 'bg-orange-100 text-orange-700',
      'Transfert': 'bg-purple-100 text-purple-700',
      'Autre': 'bg-gray-100 text-gray-700'
    };
    return colors[raison] || colors['Autre'];
  };

  return (
    <AdminLayout title="Entrées de marchandise">
      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher une entrée..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={openDialog} className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle entrée
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredEntrees.length === 0 ? (
            <div className="text-center py-12">
              <PackagePlus className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucune entrée trouvée</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntrees.map((entree) => (
                <div key={entree.id} className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-white">
                  <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50" onClick={() => setExpandedId(expandedId === entree.id ? null : entree.id)}>
                    <div className="flex items-center gap-4 flex-1">
                      {expandedId === entree.id ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Date</p>
                          <p className="font-medium">{entree.date && format(new Date(entree.date), 'dd/MM/yyyy', { locale: fr })}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Référence</p>
                          <p className="font-medium text-blue-600">{entree.reference}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Raison</p>
                          <Badge className={getRaisonColor(entree.raison)}>{entree.raison}</Badge>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Montant total</p>
                          <p className="font-semibold">{entree.total_montant?.toFixed(2)} €</p>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteMutation.mutate(entree.id);
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {expandedId === entree.id && (
                    <div className="border-t bg-gray-50 p-4">
                      {entree.commentaire && (
                        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-gray-600"><span className="font-medium">Commentaire:</span> {entree.commentaire}</p>
                        </div>
                      )}
                      <p className="text-sm font-medium text-gray-700 mb-3">Produits ({entree.produits?.length || 0})</p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Produit</TableHead>
                            <TableHead className="text-center">Quantité</TableHead>
                            <TableHead className="text-right">Prix unitaire</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {entree.produits?.map((p, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="font-medium">{p.produit_nom}</TableCell>
                              <TableCell className="text-center">{p.quantite}</TableCell>
                              <TableCell className="text-right">{p.prix_unitaire?.toFixed(2)} €</TableCell>
                              <TableCell className="text-right font-medium">{p.total?.toFixed(2)} €</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nouvelle entrée de marchandise</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Date *</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Référence *</label>
                <Input
                  value={formData.reference}
                  onChange={(e) => setFormData({...formData, reference: e.target.value})}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Raison *</label>
              <Select value={formData.raison} onValueChange={(value) => setFormData({...formData, raison: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Achat fournisseur">Achat fournisseur</SelectItem>
                  <SelectItem value="Retour client">Retour client</SelectItem>
                  <SelectItem value="Correction stock">Correction stock</SelectItem>
                  <SelectItem value="Transfert">Transfert</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Commentaire</label>
              <Textarea
                value={formData.commentaire}
                onChange={(e) => setFormData({...formData, commentaire: e.target.value})}
                className="min-h-[80px]"
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-900">Produits</h3>
                <Button type="button" variant="outline" size="sm" onClick={addProduit}>
                  <Plus className="w-4 h-4 mr-1" />
                  Ajouter
                </Button>
              </div>

              {formData.produits.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Aucun produit ajouté</p>
              ) : (
                <div className="space-y-3">
                  {formData.produits.map((prod, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                      <div className="flex gap-4 items-start">
                        <div className="flex-1">
                          <Select
                            value={prod.produit_id}
                            onValueChange={(value) => updateProduit(index, 'produit_id', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un produit" />
                            </SelectTrigger>
                            <SelectContent>
                              {produits.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.nom} - Stock: {p.stock || 0}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeProduit(index)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs text-gray-500">Quantité</label>
                          <Input
                            type="number"
                            min="1"
                            value={prod.quantite}
                            onChange={(e) => updateProduit(index, 'quantite', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Prix unitaire</label>
                          <Input
                            type="number"
                            step="0.01"
                            value={prod.prix_unitaire}
                            onChange={(e) => updateProduit(index, 'prix_unitaire', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Total</label>
                          <Input value={prod.total.toFixed(2) + ' €'} disabled />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {formData.produits.length > 0 && (
                <div className="border-t pt-4 text-right">
                  <div className="flex justify-end gap-8 text-lg">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-blue-600 w-28">{calculateTotal().toFixed(2)} €</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={formData.produits.length === 0}>
                Créer l'entrée
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}