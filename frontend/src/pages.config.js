/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Catalogue from './pages/Catalogue';
import Categories from './pages/Categories';
import Clients from './pages/Clients';
import Commandes from './pages/Commandes';
import Dashboard from './pages/Dashboard';
import Devis from './pages/Devis';
import EntreesMarchandise from './pages/EntreesMarchandise';
import Factures from './pages/Factures';
import Fournisseurs from './pages/Fournisseurs';
import Home from './pages/Home';
import Messages from './pages/Messages';
import MouvementsStock from './pages/MouvementsStock';
import Panier from './pages/Panier';
import ProduitDetail from './pages/ProduitDetail';
import Produits from './pages/Produits';


export const PAGES = {
    "Catalogue": Catalogue,
    "Categories": Categories,
    "Clients": Clients,
    "Commandes": Commandes,
    "Dashboard": Dashboard,
    "Devis": Devis,
    "EntreesMarchandise": EntreesMarchandise,
    "Factures": Factures,
    "Fournisseurs": Fournisseurs,
    "Home": Home,
    "Messages": Messages,
    "MouvementsStock": MouvementsStock,
    "Panier": Panier,
    "ProduitDetail": ProduitDetail,
    "Produits": Produits,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};