// Utility function to create page URLs
export function createPageUrl(pageName) {
  const routes = {
    'Home': '/',
    'Catalogue': '/Catalogue',
    'ProduitDetail': '/ProduitDetail',
    'Panier': '/Panier',
    'Dashboard': '/Dashboard',
    'Clients': '/Clients',
    'Produits': '/Produits',
    'Categories': '/Categories',
    'Commandes': '/Commandes',
    'Devis': '/Devis',
    'Factures': '/Factures',
    'Fournisseurs': '/Fournisseurs',
    'EntreesMarchandise': '/EntreesMarchandise',
    'MouvementsStock': '/MouvementsStock',
    'Messages': '/Messages',
  };
  return routes[pageName] || `/${pageName}`;
}

// Format currency
export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount || 0);
}

// Format date
export function formatDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(date));
}

// Format datetime
export function formatDateTime(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}
