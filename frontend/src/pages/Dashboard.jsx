import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Package, 
  FileText, 
  Receipt, 
  TrendingUp,
  Euro,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  DollarSign
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list()
  });

  const { data: produits = [] } = useQuery({
    queryKey: ['produits'],
    queryFn: () => base44.entities.Produit.list()
  });

  const { data: devis = [] } = useQuery({
    queryKey: ['devis'],
    queryFn: () => base44.entities.Devis.list()
  });

  const { data: factures = [] } = useQuery({
    queryKey: ['factures'],
    queryFn: () => base44.entities.Facture.list()
  });

  const { data: mouvements = [] } = useQuery({
    queryKey: ['mouvements_stock'],
    queryFn: () => base44.entities.MouvementStock.list('-created_date', 10)
  });

  // Données fictives pour le graphique CA mensuel
  const revenueData = [
    { mois: 'Août', ca: 8500 },
    { mois: 'Sept', ca: 12300 },
    { mois: 'Oct', ca: 9800 },
    { mois: 'Nov', ca: 15600 },
    { mois: 'Déc', ca: 18900 },
    { mois: 'Jan', ca: 14200 }
  ];

  const totalFactures = factures.reduce((sum, f) => sum + (f.total_ttc || 0), 0);
  const facturesPayees = factures.filter(f => f.statut === 'payée');
  const totalPaye = facturesPayees.reduce((sum, f) => sum + (f.total_ttc || 0), 0);
  const facturesEnAttente = factures.filter(f => f.statut === 'en_attente').length;
  const produitsStockBas = produits.filter(p => (p.stock || 0) < 5);
  
  const totalEntrees = mouvements.filter(m => m.type === 'entree').reduce((sum, m) => sum + (m.quantite || 0), 0);
  const totalSorties = mouvements.filter(m => m.type === 'sortie').reduce((sum, m) => sum + (m.quantite || 0), 0);

  const stats = [
    { 
      icon: Users, 
      label: 'Clients', 
      value: clients.length,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      icon: Package, 
      label: 'Produits', 
      value: produits.length,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      subtitle: `${produitsStockBas.length} stock bas`
    },
    { 
      icon: FileText, 
      label: 'Devis', 
      value: devis.length,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    },
    { 
      icon: Receipt, 
      label: 'Factures', 
      value: factures.length,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      subtitle: `${facturesEnAttente} en attente`
    },
  ];

  return (
    <AdminLayout title="Tableau de bord">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className={`border-0 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 ${stat.bgColor} overflow-hidden relative`}>
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 rounded-full transform translate-x-8 -translate-y-8`} />
            <CardContent className="p-6 relative">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 font-medium mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              {stat.subtitle && (
                <p className="text-xs text-gray-500 mt-2">{stat.subtitle}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-700 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <Badge className="bg-white/20 text-white border-0">
                {facturesPayees.length} payées
              </Badge>
            </div>
            <p className="text-sm text-blue-100 mb-1">Chiffre d'affaires</p>
            <p className="text-3xl font-bold">{totalPaye.toFixed(2)} €</p>
            <div className="mt-4 flex items-center gap-2 text-xs text-blue-100">
              <ArrowUpRight className="w-4 h-4" />
              <span>Sur {totalFactures.toFixed(2)} € facturé</span>
            </div>
          </CardContent>
        </Card>

        {/* Stock Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-green-700 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
              <Badge className="bg-white/20 text-white border-0">
                {totalEntrees - totalSorties} net
              </Badge>
            </div>
            <p className="text-sm text-green-100 mb-1">Mouvements stock</p>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-green-100">Entrées</p>
                <p className="text-2xl font-bold">{totalEntrees}</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <p className="text-sm text-green-100">Sorties</p>
                <p className="text-2xl font-bold">{totalSorties}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-700 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <Badge className="bg-white/20 text-white border-0">
                {devis.length} devis
              </Badge>
            </div>
            <p className="text-sm text-purple-100 mb-1">Ventes</p>
            <p className="text-3xl font-bold">{factures.length}</p>
            <div className="mt-4 flex items-center gap-2 text-xs text-purple-100">
              <Clock className="w-4 h-4" />
              <span>{facturesEnAttente} facture(s) en attente</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{/* Stock bas */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Alertes stock bas
              </span>
              <Link to={createPageUrl('Produits')}>
                <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 cursor-pointer">
                  {produitsStockBas.length} produit(s)
                </Badge>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {produitsStockBas.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">✓ Tous les stocks sont bons</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {produitsStockBas.slice(0, 5).map((produit) => (
                  <div key={produit.id} className="flex justify-between items-center p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">{produit.nom}</p>
                      <p className="text-xs text-gray-500">{produit.reference}</p>
                    </div>
                    <Badge className="bg-red-100 text-red-700 border-red-200">
                      Stock: {produit.stock || 0}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Movements */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Mouvements récents
              </span>
              <Link to={createPageUrl('MouvementsStock')}>
                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 cursor-pointer">
                  Voir tout
                </Badge>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {mouvements.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">Aucun mouvement</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {mouvements.slice(0, 5).map((mouvement) => (
                  <div key={mouvement.id} className={`flex justify-between items-center p-3 rounded-lg ${
                    mouvement.type === 'entree' ? 'bg-blue-50 border border-blue-100' : 'bg-red-50 border border-red-100'
                  }`}>
                    <div className="flex items-center gap-3 flex-1">
                      {mouvement.type === 'entree' ? (
                        <ArrowUpRight className="w-4 h-4 text-blue-600" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{mouvement.produit_nom}</p>
                        <p className="text-xs text-gray-500">{mouvement.raison}</p>
                      </div>
                    </div>
                    <Badge className={mouvement.type === 'entree' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}>
                      {mouvement.type === 'entree' ? '+' : '-'}{mouvement.quantite}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Graphique CA mensuel */}
        <Card className="border-0 shadow-lg lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Évolution du chiffre d'affaires
              </span>
              <Badge className="bg-green-100 text-green-700">
                6 derniers mois
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="mois" 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#6b7280"
                  style={{ fontSize: '12px' }}
                  tickFormatter={(value) => `${value / 1000}k €`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  formatter={(value) => [`${value} €`, 'Chiffre d\'affaires']}
                />
                <Line 
                  type="monotone" 
                  dataKey="ca" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}