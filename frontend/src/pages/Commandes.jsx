import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminLayout from '../components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Eye, Package, Clock, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import moment from 'moment';

export default function Commandes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const queryClient = useQueryClient();

  const { data: commandes = [], isLoading } = useQuery({
    queryKey: ['commandes'],
    queryFn: () => base44.entities.Commande.list('-created_date')
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Commande.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commandes'] });
      toast.success('Commande mise à jour');
    }
  });

  const deleteOrderMutation = useMutation({
    mutationFn: (id) => base44.entities.Commande.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commandes'] });
      toast.success('Commande supprimée');
    }
  });

  const filteredCommandes = commandes.filter(c => {
    const matchesSearch = 
      c.numero?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.client_nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.client_prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.produit_nom?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || c.statut === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: commandes.length,
    en_attente: commandes.filter(c => c.statut === 'en_attente').length,
    traitée: commandes.filter(c => c.statut === 'traitée').length,
    annulée: commandes.filter(c => c.statut === 'annulée').length
  };

  const getStatusBadge = (statut) => {
    const config = {
      en_attente: { label: 'En attente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      traitée: { label: 'Traitée', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      annulée: { label: 'Annulée', color: 'bg-red-100 text-red-800', icon: XCircle }
    };
    const s = config[statut] || config.en_attente;
    const Icon = s.icon;
    return (
      <Badge className={s.color}>
        <Icon className="w-3 h-3 mr-1" />
        {s.label}
      </Badge>
    );
  };

  return (
    <AdminLayout title="Commandes">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Package className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">En attente</p>
                <p className="text-2xl font-bold">{stats.en_attente}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Traitées</p>
                <p className="text-2xl font-bold">{stats.traitée}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Annulées</p>
                <p className="text-2xl font-bold">{stats.annulée}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Liste des commandes
            </CardTitle>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                  <SelectItem value="traitée">Traitée</SelectItem>
                  <SelectItem value="annulée">Annulée</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : filteredCommandes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Aucune commande trouvée</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead className="text-right">Montant</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCommandes.map(commande => (
                    <TableRow key={commande.id}>
                      <TableCell className="font-medium">{commande.numero}</TableCell>
                      <TableCell>{moment(commande.date || commande.created_date).format('DD/MM/YYYY')}</TableCell>
                      <TableCell>
                        {commande.client_prenom} {commande.client_nom}
                      </TableCell>
                      <TableCell>
                        {commande.produits?.length > 0 ? (
                          <div>
                            {commande.produits[0].produit_nom}
                            {commande.produits.length > 1 && (
                              <span className="text-gray-500"> +{commande.produits.length - 1} autre(s)</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {(commande.total || 0).toFixed(2)} €
                      </TableCell>
                      <TableCell>{getStatusBadge(commande.statut)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSelectedOrder(commande)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (confirm('Supprimer cette commande ?')) {
                                deleteOrderMutation.mutate(commande.id);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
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

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails de la commande {selectedOrder?.numero}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Status */}
              <div>
                <label className="text-sm font-medium mb-2 block">Statut</label>
                <Select 
                  value={selectedOrder.statut} 
                  onValueChange={(value) => {
                    updateOrderMutation.mutate({ 
                      id: selectedOrder.id, 
                      data: { statut: value } 
                    });
                    setSelectedOrder({ ...selectedOrder, statut: value });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en_attente">En attente</SelectItem>
                    <SelectItem value="traitée">Traitée</SelectItem>
                    <SelectItem value="annulée">Annulée</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Products Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">Produits commandés</h4>
                {selectedOrder.produits && selectedOrder.produits.length > 0 ? (
                  <div className="space-y-3">
                    {selectedOrder.produits.map((prod, idx) => (
                      <div key={idx} className="flex justify-between items-center pb-2 border-b border-gray-200 last:border-0">
                        <div>
                          <p className="font-medium">{prod.produit_nom}</p>
                          <p className="text-sm text-gray-600">
                            {prod.produit_prix?.toFixed(2)} € × {prod.quantite}
                          </p>
                        </div>
                        <p className="font-bold text-blue-600">
                          {(prod.produit_prix * prod.quantite).toFixed(2)} €
                        </p>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-lg font-semibold">Total</span>
                      <span className="text-2xl font-bold text-blue-600">
                        {(selectedOrder.total || 0).toFixed(2)} €
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">Aucun produit</p>
                )}
              </div>

              {/* Client Info */}
              <div>
                <h4 className="font-semibold mb-3">Informations client</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm text-gray-500">Nom complet:</span>
                    <p className="font-medium">{selectedOrder.client_prenom} {selectedOrder.client_nom}</p>
                  </div>
                  {selectedOrder.client_adresse && (
                    <div>
                      <span className="text-sm text-gray-500">Adresse:</span>
                      <p className="font-medium">{selectedOrder.client_adresse}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-sm text-gray-500">Téléphone:</span>
                    <p className="font-medium">{selectedOrder.client_telephone}</p>
                  </div>
                  {selectedOrder.client_email && (
                    <div>
                      <span className="text-sm text-gray-500">Email:</span>
                      <p className="font-medium">{selectedOrder.client_email}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div>
                  <h4 className="font-semibold mb-2">Notes</h4>
                  <p className="text-gray-700 whitespace-pre-line">{selectedOrder.notes}</p>
                </div>
              )}

              {/* Date */}
              <div className="text-sm text-gray-500">
                Commandé le {moment(selectedOrder.date || selectedOrder.created_date).format('DD/MM/YYYY à HH:mm')}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}