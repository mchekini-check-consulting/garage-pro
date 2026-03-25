import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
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
import { Plus, Search, Pencil, Trash2, Package, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

export default function Produits() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduit, setEditingProduit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    code_produit: '',
    reference: '',
    description: '',
    categorie_id: '',
    prix_achat: '',
    prix_vente: '',
    stock: '',
    photo: '',
    photo_secondaire_1: '',
    photo_secondaire_2: '',
    photo_secondaire_3: ''
  });

  const queryClient = useQueryClient();

  const { data: produits = [], isLoading } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Categorie.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Produit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      toast.success('Produit créé avec succès');
      closeDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Produit.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      toast.success('Produit modifié avec succès');
      closeDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Produit.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      toast.success('Produit supprimé');
    }
  });

  const openDialog = (produit = null) => {
    if (produit) {
      setEditingProduit(produit);
      setFormData({
        nom: produit.nom || '',
        code_produit: produit.code_produit || '',
        reference: produit.reference || '',
        description: produit.description || '',
        categorie_id: produit.categorie_id || '',
        prix_achat: produit.prix_achat?.toString() || '',
        prix_vente: produit.prix_vente?.toString() || '',
        stock: produit.stock?.toString() || '',
        photo: produit.photo || '',
        photo_secondaire_1: produit.photo_secondaire_1 || '',
        photo_secondaire_2: produit.photo_secondaire_2 || '',
        photo_secondaire_3: produit.photo_secondaire_3 || ''
      });
    } else {
      setEditingProduit(null);
      setFormData({
        nom: '', code_produit: '', reference: '', description: '',
        categorie_id: '', prix_achat: '', prix_vente: '', stock: '', photo: '',
        photo_secondaire_1: '', photo_secondaire_2: '', photo_secondaire_3: ''
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingProduit(null);
  };

  const handleImageUpload = async (e, field = 'photo') => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFormData({...formData, [field]: file_url});
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      prix_achat: formData.prix_achat ? parseFloat(formData.prix_achat) : null,
      prix_vente: formData.prix_vente ? parseFloat(formData.prix_vente) : null,
      stock: formData.stock ? parseInt(formData.stock) : 0
    };
    
    if (editingProduit) {
      updateMutation.mutate({ id: editingProduit.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getCategoryName = (id) => {
    const cat = categories.find(c => c.id === id);
    return cat?.nom || '-';
  };

  const filteredProduits = produits.filter(p =>
    (p.nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (p.code_produit?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (p.reference?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Produits">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Nouveau produit
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredProduits.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun produit trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Photo</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead className="hidden md:table-cell">Code</TableHead>
                    <TableHead className="hidden md:table-cell">Catégorie</TableHead>
                    <TableHead>Prix vente</TableHead>
                    <TableHead className="hidden lg:table-cell">Stock</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProduits.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        {p.photo ? (
                          <img src={p.photo} alt={p.nom} className="w-12 h-12 object-cover rounded-lg" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{p.nom}</TableCell>
                      <TableCell className="hidden md:table-cell">{p.code_produit}</TableCell>
                      <TableCell className="hidden md:table-cell">{getCategoryName(p.categorie_id)}</TableCell>
                      <TableCell>{p.prix_vente?.toFixed(2)} €</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          (p.stock || 0) < 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {p.stock || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openDialog(p)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(p.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduit ? 'Modifier le produit' : 'Nouveau produit'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo Upload */}
            <div>
              <label className="text-sm font-medium text-gray-700">Photo principale</label>
              <div className="mt-2 flex items-center gap-4">
                {formData.photo ? (
                  <img src={formData.photo} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                ) : (
                  <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <label className="cursor-pointer">
                  <div className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition-colors">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Chargement...' : 'Changer'}
                  </div>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'photo')} className="hidden" />
                </label>
              </div>
            </div>

            {/* Photos secondaires */}
            <div>
              <label className="text-sm font-medium text-gray-700">Photos secondaires (max 3)</label>
              <div className="mt-2 grid grid-cols-3 gap-4">
                {[1, 2, 3].map((num) => {
                  const fieldName = `photo_secondaire_${num}`;
                  return (
                    <div key={num}>
                      {formData[fieldName] ? (
                        <div className="relative">
                          <img src={formData[fieldName]} alt={`Preview ${num}`} className="w-full aspect-square object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => setFormData({...formData, [fieldName]: ''})}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer block">
                          <div className="w-full aspect-square bg-gray-100 rounded-lg flex flex-col items-center justify-center hover:bg-gray-200 transition-colors">
                            <Upload className="w-6 h-6 text-gray-400 mb-1" />
                            <span className="text-xs text-gray-500">Photo {num}</span>
                          </div>
                          <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, fieldName)} className="hidden" />
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Nom *</label>
              <Input
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Code produit</label>
                <Input
                  value={formData.code_produit}
                  onChange={(e) => setFormData({...formData, code_produit: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Référence</label>
                <Input
                  value={formData.reference}
                  onChange={(e) => setFormData({...formData, reference: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Catégorie</label>
              <Select
                value={formData.categorie_id}
                onValueChange={(value) => setFormData({...formData, categorie_id: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="min-h-[80px]"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Prix d'achat (€)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.prix_achat}
                  onChange={(e) => setFormData({...formData, prix_achat: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Prix de vente (€) *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.prix_vente}
                  onChange={(e) => setFormData({...formData, prix_vente: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Stock</label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({...formData, stock: e.target.value})}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingProduit ? 'Modifier' : 'Créer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}