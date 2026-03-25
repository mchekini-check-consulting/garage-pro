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
import { Plus, Search, Eye, Receipt, Trash2, Printer, ArrowRight } from 'lucide-react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Factures() {
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);
  const [isNewFactureDialogOpen, setIsNewFactureDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFacture, setSelectedFacture] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDevisId, setSelectedDevisId] = useState('');
  const [clientType, setClientType] = useState('existing');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientInfo, setClientInfo] = useState({
    nom: '', prenom: '', adresse: '', telephone: '', email: ''
  });
  const [lignes, setLignes] = useState([]);
  const printRef = useRef();

  const queryClient = useQueryClient();

  const { data: factures = [], isLoading } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list('-created_date')
  });

  const { data: devisList = [] } = useQuery({
    queryKey: ['devis'],
    queryFn: () => base44.entities.Devis.list()
  });

  // Only show devis that haven't been converted yet
  const availableDevis = devisList.filter(d => d.statut !== 'facturé');

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      // Create facture
      const facture = await base44.entities.Facture.create(data);
      // Update devis status
      if (data.devis_id) {
        await base44.entities.Devis.update(data.devis_id, { statut: 'facturé' });
      }
      
      // Create stock movements for each product
      for (const ligne of data.lignes) {
        const produit = produits.find(p => p.id === ligne.produit_id);
        if (produit) {
          const stockAvant = produit.stock || 0;
          const stockApres = Math.max(0, stockAvant - ligne.quantite);
          
          // Update product stock
          await base44.entities.Produit.update(ligne.produit_id, {
            stock: stockApres
          });
          
          // Create stock movement
          await base44.entities.MouvementStock.create({
            date: data.date,
            type: 'sortie',
            raison: 'Vente - Facture',
            produit_id: ligne.produit_id,
            produit_nom: ligne.produit_nom,
            produit_reference: produit.reference,
            quantite: ligne.quantite,
            prix_unitaire: ligne.prix_unitaire,
            reference_document: data.numero,
            document_id: facture.id,
            stock_avant: stockAvant,
            stock_apres: stockApres
          });
        }
      }
      
      return facture;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      queryClient.invalidateQueries({ queryKey: ['devis'] });
      queryClient.invalidateQueries({ queryKey: ['produits'] });
      queryClient.invalidateQueries({ queryKey: ['mouvements_stock'] });
      toast.success('Facture créée avec succès');
      closeDialog();
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Facture.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      toast.success('Facture mise à jour');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Facture.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factures'] });
      toast.success('Facture supprimée');
    }
  });

  const generateNumero = () => {
    const date = new Date();
    const num = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `FAC-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${num}`;
  };

  const openConvertDialog = () => {
    setSelectedDevisId('');
    setIsConvertDialogOpen(true);
  };

  const openNewFactureDialog = () => {
    setClientType('existing');
    setSelectedClientId('');
    setClientInfo({ nom: '', prenom: '', adresse: '', telephone: '', email: '' });
    setLignes([]);
    setIsNewFactureDialogOpen(true);
  };

  const closeDialog = () => {
    setIsConvertDialogOpen(false);
    setIsNewFactureDialogOpen(false);
    setSelectedDevisId('');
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

  const handleSubmitNewFacture = (e) => {
    e.preventDefault();
    const { sousTotal, reductionTotale, totalTTC } = calculateTotals();
    
    const factureData = {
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
      statut: 'en_attente'
    };

    createMutation.mutate(factureData);
  };

  const handleConvert = () => {
    const devis = devisList.find(d => d.id === selectedDevisId);
    if (!devis) return;

    const factureData = {
      numero: generateNumero(),
      date: new Date().toISOString().split('T')[0],
      devis_id: devis.id,
      client_id: devis.client_id,
      client_nom: devis.client_nom,
      client_prenom: devis.client_prenom,
      client_adresse: devis.client_adresse,
      client_telephone: devis.client_telephone,
      client_email: devis.client_email,
      lignes: devis.lignes,
      sous_total: devis.sous_total,
      reduction_totale: devis.reduction_totale,
      total_ttc: devis.total_ttc,
      statut: 'en_attente'
    };

    createMutation.mutate(factureData);
  };

  const openPreview = (facture) => {
    setSelectedFacture(facture);
    setIsPreviewOpen(true);
  };

  const printFacture = () => {
    const printContent = printRef.current;
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write('<html><head><title>Facture ' + selectedFacture?.numero + '</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
      body { font-family: Arial, sans-serif; padding: 40px; }
      .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
      .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
      .facture-info { text-align: right; }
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

  const markAsPaid = (facture) => {
    updateMutation.mutate({
      id: facture.id,
      data: { 
        statut: 'payée',
        date_paiement: new Date().toISOString().split('T')[0]
      }
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      en_attente: 'bg-yellow-100 text-yellow-700',
      payée: 'bg-green-100 text-green-700',
      annulée: 'bg-red-100 text-red-700'
    };
    return colors[status] || colors.en_attente;
  };

  const getStatusLabel = (status) => {
    const labels = {
      en_attente: 'En attente',
      payée: 'Payée',
      annulée: 'Annulée'
    };
    return labels[status] || 'En attente';
  };

  const filteredFactures = factures.filter(f =>
    (f.numero?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (f.client_nom?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Factures">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher une facture..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvelle facture
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={openNewFactureDialog}>
                  <Receipt className="w-4 h-4 mr-2" />
                  Facture vierge
                </DropdownMenuItem>
                <DropdownMenuItem onClick={openConvertDialog}>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Depuis un devis
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredFactures.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucune facture trouvée</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N° Facture</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Total TTC</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFactures.map((facture) => (
                    <TableRow key={facture.id}>
                      <TableCell className="font-medium">{facture.numero}</TableCell>
                      <TableCell>
                        {facture.date && format(new Date(facture.date), 'dd/MM/yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>{facture.client_prenom} {facture.client_nom}</TableCell>
                      <TableCell className="font-medium">{facture.total_ttc?.toFixed(2)} €</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(facture.statut)}>
                          {getStatusLabel(facture.statut)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {facture.statut === 'en_attente' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => markAsPaid(facture)}
                              className="text-green-600 border-green-200 hover:bg-green-50"
                            >
                              Marquer payée
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => openPreview(facture)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(facture.id)}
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

      {/* New Facture Dialog */}
      <Dialog open={isNewFactureDialogOpen} onOpenChange={setIsNewFactureDialogOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nouvelle facture</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitNewFacture} className="space-y-6">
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
                    <span className="font-medium w-24">{calculateTotals().sousTotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-end gap-8">
                    <span className="text-gray-600">Réduction totale:</span>
                    <span className="font-medium w-24 text-red-600">-{calculateTotals().reductionTotale.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-end gap-8 text-lg">
                    <span className="font-semibold">Total TTC:</span>
                    <span className="font-bold w-24 text-blue-600">{calculateTotals().totalTTC.toFixed(2)} €</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={lignes.length === 0}>
                Créer la facture
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Convert Dialog */}
      <Dialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Convertir un devis en facture</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Sélectionnez un devis à convertir en facture. Les informations du devis seront copiées dans la facture.
            </p>
            
            <Select value={selectedDevisId} onValueChange={setSelectedDevisId}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un devis" />
              </SelectTrigger>
              <SelectContent>
                {availableDevis.length === 0 ? (
                  <SelectItem value="none" disabled>Aucun devis disponible</SelectItem>
                ) : (
                  availableDevis.map((devis) => (
                    <SelectItem key={devis.id} value={devis.id}>
                      {devis.numero} - {devis.client_prenom} {devis.client_nom} ({devis.total_ttc?.toFixed(2)} €)
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeDialog}>
                Annuler
              </Button>
              <Button 
                onClick={handleConvert} 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!selectedDevisId}
              >
                <ArrowRight className="w-4 h-4 mr-2" />
                Convertir
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex justify-between items-center">
              <span>Facture {selectedFacture?.numero}</span>
              <Button onClick={printFacture} className="bg-blue-600 hover:bg-blue-700">
                <Printer className="w-4 h-4 mr-2" />
                Imprimer / PDF
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div ref={printRef}>
            {selectedFacture && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold text-blue-600">AutoPro</h2>
                    <p className="text-gray-500 text-sm">123 Rue de l'Automobile</p>
                    <p className="text-gray-500 text-sm">75000 Paris</p>
                    <p className="text-gray-500 text-sm">SIRET: 123 456 789 00000</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">FACTURE</p>
                    <p className="font-medium">N° {selectedFacture.numero}</p>
                    <p className="text-gray-500">
                      Date: {selectedFacture.date && format(new Date(selectedFacture.date), 'dd/MM/yyyy', { locale: fr })}
                    </p>
                    <Badge className={`mt-2 ${getStatusColor(selectedFacture.statut)}`}>
                      {getStatusLabel(selectedFacture.statut)}
                    </Badge>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Client</h3>
                  <p className="font-medium">{selectedFacture.client_prenom} {selectedFacture.client_nom}</p>
                  {selectedFacture.client_adresse && <p className="text-gray-600">{selectedFacture.client_adresse}</p>}
                  {selectedFacture.client_telephone && <p className="text-gray-600">Tél: {selectedFacture.client_telephone}</p>}
                  {selectedFacture.client_email && <p className="text-gray-600">Email: {selectedFacture.client_email}</p>}
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Désignation</TableHead>
                      <TableHead className="text-center">Qté</TableHead>
                      <TableHead className="text-right">Prix unit. HT</TableHead>
                      <TableHead className="text-right">Remise</TableHead>
                      <TableHead className="text-right">Total HT</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedFacture.lignes?.map((ligne, index) => (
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
                    <span className="text-gray-600">Sous-total HT:</span>
                    <span className="font-medium w-28">{selectedFacture.sous_total?.toFixed(2)} €</span>
                  </div>
                  {selectedFacture.reduction_totale > 0 && (
                    <div className="flex justify-end gap-8">
                      <span className="text-gray-600">Remise:</span>
                      <span className="font-medium w-28 text-red-600">-{selectedFacture.reduction_totale?.toFixed(2)} €</span>
                    </div>
                  )}
                  <div className="flex justify-end gap-8 text-xl border-t pt-2">
                    <span className="font-semibold">Total TTC:</span>
                    <span className="font-bold w-28 text-blue-600">{selectedFacture.total_ttc?.toFixed(2)} €</span>
                  </div>
                </div>

                {selectedFacture.statut === 'payée' && selectedFacture.date_paiement && (
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <p className="text-green-700 font-medium">
                      Facture payée le {format(new Date(selectedFacture.date_paiement), 'dd/MM/yyyy', { locale: fr })}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}