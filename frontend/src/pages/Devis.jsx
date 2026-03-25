import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Plus, Search, Eye, FileText, Trash2, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Devis() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedDevis, setSelectedDevis] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [clientType, setClientType] = useState('existing');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientInfo, setClientInfo] = useState({
    nom: '', prenom: '', adresse: '', telephone: '', email: ''
  });
  const [lignes, setLignes] = useState([]);
  const printRef = useRef();

  const queryClient = useQueryClient();

  const { data: devisList = [], isLoading } = useQuery({
    queryKey: ['devis'],
    queryFn: () => base44.entities.Devis.list('-created_date')
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Devis.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devis'] });
      toast.success('Devis créé avec succès');
      closeDialog();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Devis.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devis'] });
      toast.success('Devis supprimé');
    }
  });

  const generateNumero = () => {
    const date = new Date();
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `DEV-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${num}`;
  };

  const openDialog = () => {
    setClientType('existing');
    setSelectedClientId('');
    setClientInfo({ nom: '', prenom: '', adresse: '', telephone: '', email: '' });
    setLignes([]);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
  };

  const handleClientSelect = (clientId) => {
    setSelectedClientId(clientId);
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setClientInfo({
        nom: client.nom || '',
        prenom: client.prenom || '',
        adresse: client.adresse || '',
        telephone: client.telephone || '',
        email: client.email || ''
      });
    }
  };

  const addLigne = () => {
    setLignes([...lignes, { produit_id: '', produit_nom: '', quantite: 1, prix_unitaire: 0, reduction: 0, total: 0 }]);
  };

  const updateLigne = (index, field, value) => {
    const newLignes = [...lignes];
    newLignes[index][field] = value;

    if (field === 'produit_id') {
      const produit = produits.find(p => p.id === value);
      if (produit) {
        newLignes[index].produit_nom = produit.nom;
        newLignes[index].prix_unitaire = produit.prix_vente || 0;
      }
    }

    // Recalculate total
    const qte = newLignes[index].quantite || 0;
    const prix = newLignes[index].prix_unitaire || 0;
    const red = newLignes[index].reduction || 0;
    newLignes[index].total = (qte * prix) - red;

    setLignes(newLignes);
  };

  const removeLigne = (index) => {
    setLignes(lignes.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const sousTotal = lignes.reduce((sum, l) => sum + (l.quantite * l.prix_unitaire), 0);
    const reductionTotale = lignes.reduce((sum, l) => sum + (l.reduction || 0), 0);
    const totalTTC = sousTotal - reductionTotale;
    return { sousTotal, reductionTotale, totalTTC };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { sousTotal, reductionTotale, totalTTC } = calculateTotals();
    
    const devisData = {
      numero: generateNumero(),
      date: new Date().toISOString().split('T')[0],
      client_id: clientType === 'existing' ? selectedClientId : null,
      client_nom: clientInfo.nom,
      client_prenom: clientInfo.prenom,
      client_adresse: clientInfo.adresse,
      client_telephone: clientInfo.telephone,
      client_email: clientInfo.email,
      lignes: lignes,
      sous_total: sousTotal,
      reduction_totale: reductionTotale,
      total_ttc: totalTTC,
      statut: 'brouillon'
    };

    createMutation.mutate(devisData);
  };

  const openPreview = (devis) => {
    setSelectedDevis(devis);
    setIsPreviewOpen(true);
  };

  const printDevis = () => {
    const printContent = printRef.current;
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write('<html><head><title>Devis ' + selectedDevis?.numero + '</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      body { font-family: Arial, sans-serif; padding: 40px; }
      .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
      .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
      .devis-info { text-align: right; }
      .client-section { margin-bottom: 30px; padding: 20px; background: #f8fafc; border-radius: 8px; }
      table { width: 100%; border-collapse: collapse; margin: 20px 0; }
      th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
      th { background: #f1f5f9; font-weight: 600; }
      .totals { margin-top: 30px; text-align: right; }
      .totals div { margin: 8px 0; }
      .total-ttc { font-size: 20px; font-weight: bold; color: #2563eb; }
    `);
    printWindow.document.write('</style></head><body>');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusColor = (status) => {
    const colors = {
      brouillon: 'bg-gray-100 text-gray-700',
      envoyé: 'bg-blue-100 text-blue-700',
      accepté: 'bg-green-100 text-green-700',
      refusé: 'bg-red-100 text-red-700',
      facturé: 'bg-purple-100 text-purple-700'
    };
    return colors[status] || colors.brouillon;
  };

  const filteredDevis = devisList.filter(d =>
    (d.numero?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (d.client_nom?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const totals = calculateTotals();

  return (
    <AdminLayout title="Devis">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un devis..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={openDialog} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Nouveau devis
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredDevis.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun devis trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N° Devis</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Total TTC</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDevis.map((devis) => (
                    <TableRow key={devis.id}>
                      <TableCell className="font-medium">{devis.numero}</TableCell>
                      <TableCell>
                        {devis.date && format(new Date(devis.date), 'dd/MM/yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>{devis.client_prenom} {devis.client_nom}</TableCell>
                      <TableCell className="font-medium">{devis.total_ttc?.toFixed(2)} €</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(devis.statut)}>
                          {devis.statut || 'brouillon'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openPreview(devis)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(devis.id)}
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

      {/* Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nouveau devis</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Client Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Informations client</h3>
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant={clientType === 'existing' ? 'default' : 'outline'}
                  onClick={() => setClientType('existing')}
                  className={clientType === 'existing' ? 'bg-blue-600' : ''}
                >
                  Client existant
                </Button>
                <Button
                  type="button"
                  variant={clientType === 'new' ? 'default' : 'outline'}
                  onClick={() => setClientType('new')}
                  className={clientType === 'new' ? 'bg-blue-600' : ''}
                >
                  Nouveau client
                </Button>
              </div>

              {clientType === 'existing' ? (
                <Select value={selectedClientId} onValueChange={handleClientSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un client" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.prenom} {client.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Nom</label>
                  <Input
                    value={clientInfo.nom}
                    onChange={(e) => setClientInfo({...clientInfo, nom: e.target.value})}
                    disabled={clientType === 'existing'}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Prénom</label>
                  <Input
                    value={clientInfo.prenom}
                    onChange={(e) => setClientInfo({...clientInfo, prenom: e.target.value})}
                    disabled={clientType === 'existing'}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Téléphone</label>
                  <Input
                    value={clientInfo.telephone}
                    onChange={(e) => setClientInfo({...clientInfo, telephone: e.target.value})}
                    disabled={clientType === 'existing'}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <Input
                    value={clientInfo.email}
                    onChange={(e) => setClientInfo({...clientInfo, email: e.target.value})}
                    disabled={clientType === 'existing'}
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-gray-700">Adresse</label>
                  <Input
                    value={clientInfo.adresse}
                    onChange={(e) => setClientInfo({...clientInfo, adresse: e.target.value})}
                    disabled={clientType === 'existing'}
                  />
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-900">Produits</h3>
                <Button type="button" variant="outline" size="sm" onClick={addLigne}>
                  <Plus className="w-4 h-4 mr-1" />
                  Ajouter
                </Button>
              </div>

              {lignes.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Aucun produit ajouté</p>
              ) : (
                <div className="space-y-3">
                  {lignes.map((ligne, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                      <div className="flex gap-4 items-start">
                        <div className="flex-1">
                          <Select
                            value={ligne.produit_id}
                            onValueChange={(value) => updateLigne(index, 'produit_id', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Sélectionner un produit" />
                            </SelectTrigger>
                            <SelectContent>
                              {produits.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.nom} - {p.prix_vente?.toFixed(2)} €
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeLigne(index)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-3">
                        <div>
                          <label className="text-xs text-gray-500">Quantité</label>
                          <Input
                            type="number"
                            min="1"
                            value={ligne.quantite}
                            onChange={(e) => updateLigne(index, 'quantite', parseInt(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Prix unitaire</label>
                          <Input
                            type="number"
                            step="0.01"
                            value={ligne.prix_unitaire}
                            onChange={(e) => updateLigne(index, 'prix_unitaire', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Réduction (€)</label>
                          <Input
                            type="number"
                            step="0.01"
                            value={ligne.reduction}
                            onChange={(e) => updateLigne(index, 'reduction', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Total</label>
                          <Input value={ligne.total.toFixed(2) + ' €'} disabled />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals */}
              {lignes.length > 0 && (
                <div className="border-t pt-4 space-y-2 text-right">
                  <div className="flex justify-end gap-8">
                    <span className="text-gray-600">Sous-total:</span>
                    <span className="font-medium w-24">{totals.sousTotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-end gap-8">
                    <span className="text-gray-600">Réduction totale:</span>
                    <span className="font-medium w-24 text-red-600">-{totals.reductionTotale.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-end gap-8 text-lg">
                    <span className="font-semibold">Total TTC:</span>
                    <span className="font-bold w-24 text-blue-600">{totals.totalTTC.toFixed(2)} €</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={lignes.length === 0}>
                Créer le devis
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex justify-between items-center">
              <span>Devis {selectedDevis?.numero}</span>
              <Button onClick={printDevis} className="bg-blue-600 hover:bg-blue-700">
                <Printer className="w-4 h-4 mr-2" />
                Imprimer / PDF
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div ref={printRef}>
            {selectedDevis && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-blue-600">AutoPro</h2>
                    <p className="text-gray-500 text-sm">123 Rue de l'Automobile</p>
                    <p className="text-gray-500 text-sm">75000 Paris</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">Devis N° {selectedDevis.numero}</p>
                    <p className="text-gray-500">
                      Date: {selectedDevis.date && format(new Date(selectedDevis.date), 'dd/MM/yyyy', { locale: fr })}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Client</h3>
                  <p>{selectedDevis.client_prenom} {selectedDevis.client_nom}</p>
                  {selectedDevis.client_adresse && <p className="text-gray-600">{selectedDevis.client_adresse}</p>}
                  {selectedDevis.client_telephone && <p className="text-gray-600">Tél: {selectedDevis.client_telephone}</p>}
                  {selectedDevis.client_email && <p className="text-gray-600">Email: {selectedDevis.client_email}</p>}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead className="text-center">Qté</TableHead>
                      <TableHead className="text-right">Prix unit.</TableHead>
                      <TableHead className="text-right">Réduction</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedDevis.lignes?.map((ligne, index) => (
                      <TableRow key={index}>
                        <TableCell>{ligne.produit_nom}</TableCell>
                        <TableCell className="text-center">{ligne.quantite}</TableCell>
                        <TableCell className="text-right">{ligne.prix_unitaire?.toFixed(2)} €</TableCell>
                        <TableCell className="text-right text-red-600">
                          {ligne.reduction > 0 ? `-${ligne.reduction?.toFixed(2)} €` : '-'}
                        </TableCell>
                        <TableCell className="text-right font-medium">{ligne.total?.toFixed(2)} €</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="border-t pt-4 space-y-2 text-right">
                  <div className="flex justify-end gap-8">
                    <span className="text-gray-600">Sous-total:</span>
                    <span className="font-medium w-28">{selectedDevis.sous_total?.toFixed(2)} €</span>
                  </div>
                  {selectedDevis.reduction_totale > 0 && (
                    <div className="flex justify-end gap-8">
                      <span className="text-gray-600">Réduction:</span>
                      <span className="font-medium w-28 text-red-600">-{selectedDevis.reduction_totale?.toFixed(2)} €</span>
                    </div>
                  )}
                  <div className="flex justify-end gap-8 text-xl">
                    <span className="font-semibold">Total TTC:</span>
                    <span className="font-bold w-28 text-blue-600">{selectedDevis.total_ttc?.toFixed(2)} €</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}