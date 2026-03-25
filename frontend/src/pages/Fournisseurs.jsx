import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Pencil, Trash2, Truck } from 'lucide-react';
import { toast } from 'sonner';

export default function Fournisseurs() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    raison_sociale: '',
    nom_contact: '',
    prenom_contact: '',
    email: '',
    telephone: '',
    localisation: ''
  });

  const queryClient = useQueryClient();

  const { data: fournisseurs = [], isLoading } = useQuery({
    queryKey: ['fournisseurs'],
    queryFn: () => base44.entities.Fournisseur.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Fournisseur.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      toast.success('Fournisseur créé avec succès');
      closeDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Fournisseur.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      toast.success('Fournisseur modifié avec succès');
      closeDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Fournisseur.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fournisseurs'] });
      toast.success('Fournisseur supprimé');
    }
  });

  const openDialog = (fournisseur = null) => {
    if (fournisseur) {
      setEditingFournisseur(fournisseur);
      setFormData({
        raison_sociale: fournisseur.raison_sociale || '',
        nom_contact: fournisseur.nom_contact || '',
        prenom_contact: fournisseur.prenom_contact || '',
        email: fournisseur.email || '',
        telephone: fournisseur.telephone || '',
        localisation: fournisseur.localisation || ''
      });
    } else {
      setEditingFournisseur(null);
      setFormData({ raison_sociale: '', nom_contact: '', prenom_contact: '', email: '', telephone: '', localisation: '' });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingFournisseur(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingFournisseur) {
      updateMutation.mutate({ id: editingFournisseur.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filteredFournisseurs = fournisseurs.filter(f =>
    (f.raison_sociale?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (f.nom_contact?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Fournisseurs">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un fournisseur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => openDialog()} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Nouveau fournisseur
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredFournisseurs.length === 0 ? (
            <div className="text-center py-12">
              <Truck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun fournisseur trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Raison sociale</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="hidden md:table-cell">Téléphone</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead className="hidden lg:table-cell">Localisation</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFournisseurs.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-medium">{f.raison_sociale}</TableCell>
                      <TableCell>{f.prenom_contact} {f.nom_contact}</TableCell>
                      <TableCell className="hidden md:table-cell">{f.telephone}</TableCell>
                      <TableCell className="hidden md:table-cell">{f.email}</TableCell>
                      <TableCell className="hidden lg:table-cell">{f.localisation}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openDialog(f)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(f.id)}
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingFournisseur ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Raison sociale *</label>
              <Input
                value={formData.raison_sociale}
                onChange={(e) => setFormData({...formData, raison_sociale: e.target.value})}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Nom du contact</label>
                <Input
                  value={formData.nom_contact}
                  onChange={(e) => setFormData({...formData, nom_contact: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Prénom du contact</label>
                <Input
                  value={formData.prenom_contact}
                  onChange={(e) => setFormData({...formData, prenom_contact: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Téléphone</label>
              <Input
                value={formData.telephone}
                onChange={(e) => setFormData({...formData, telephone: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Localisation</label>
              <Input
                value={formData.localisation}
                onChange={(e) => setFormData({...formData, localisation: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingFournisseur ? 'Modifier' : 'Créer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}