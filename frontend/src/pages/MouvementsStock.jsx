import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Search, TrendingUp, TrendingDown, Package } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function MouvementsStock() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: mouvements = [], isLoading } = useQuery({
    queryKey: ['mouvements_stock'],
    queryFn: () => base44.entities.MouvementStock.list('-created_date')
  });

  const filteredMouvements = mouvements.filter(m => {
    const matchSearch = (m.produit_nom?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (m.produit_reference?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (m.reference_document?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    const matchType = filterType === 'all' || m.type === filterType;
    
    return matchSearch && matchType;
  });

  const stats = {
    totalEntrees: mouvements.filter(m => m.type === 'entree').reduce((sum, m) => sum + (m.quantite || 0), 0),
    totalSorties: mouvements.filter(m => m.type === 'sortie').reduce((sum, m) => sum + (m.quantite || 0), 0),
    totalMouvements: mouvements.length
  };

  return (
    <AdminLayout title="Mouvements de stock">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Entrées totales</p>
                <p className="text-3xl font-bold text-blue-700 mt-1">{stats.totalEntrees}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-200 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-red-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">Sorties totales</p>
                <p className="text-3xl font-bold text-red-700 mt-1">{stats.totalSorties}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-200 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Total mouvements</p>
                <p className="text-3xl font-bold text-purple-700 mt-1">{stats.totalMouvements}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-200 flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher un mouvement..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="entree">Entrées</SelectItem>
                <SelectItem value="sortie">Sorties</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          ) : filteredMouvements.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun mouvement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead>Référence</TableHead>
                    <TableHead className="text-center">Quantité</TableHead>
                    <TableHead>Raison</TableHead>
                    <TableHead>Document</TableHead>
                    <TableHead className="text-right">Stock avant</TableHead>
                    <TableHead className="text-right">Stock après</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMouvements.map((mouvement) => (
                    <TableRow key={mouvement.id} className={mouvement.type === 'entree' ? 'bg-blue-50/30' : 'bg-red-50/30'}>
                      <TableCell>
                        {mouvement.date && format(new Date(mouvement.date), 'dd/MM/yyyy HH:mm', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        <Badge className={mouvement.type === 'entree' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}>
                          {mouvement.type === 'entree' ? (
                            <><TrendingUp className="w-3 h-3 mr-1" /> Entrée</>
                          ) : (
                            <><TrendingDown className="w-3 h-3 mr-1" /> Sortie</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{mouvement.produit_nom}</TableCell>
                      <TableCell className="text-gray-600 text-sm">{mouvement.produit_reference}</TableCell>
                      <TableCell className="text-center font-semibold">
                        <span className={mouvement.type === 'entree' ? 'text-blue-700' : 'text-red-700'}>
                          {mouvement.type === 'entree' ? '+' : '-'}{mouvement.quantite}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">{mouvement.raison}</TableCell>
                      <TableCell>
                        <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-700">
                          {mouvement.reference_document}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-gray-600">{mouvement.stock_avant}</TableCell>
                      <TableCell className="text-right font-medium">{mouvement.stock_apres}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}