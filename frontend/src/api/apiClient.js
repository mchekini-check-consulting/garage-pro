const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Une erreur est survenue' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function createEntityClient(entityName) {
  const basePath = `/${entityName.toLowerCase()}s`;

  return {
    list: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value);
        }
      });
      const query = searchParams.toString();
      return request(`${basePath}${query ? `?${query}` : ''}`);
    },

    get: (id) => request(`${basePath}/${id}`),

    create: (data) => request(basePath, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    update: (id, data) => request(`${basePath}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

    delete: (id) => request(`${basePath}/${id}`, {
      method: 'DELETE',
    }),
  };
}

// Upload file to backend
async function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Erreur lors de l\'upload du fichier');
  }

  return response.json();
}

// Create the API client with same interface as base44
export const api = {
  entities: {
    Produit: createEntityClient('Produit'),
    Categorie: createEntityClient('Categorie'),
    Client: createEntityClient('Client'),
    Commande: createEntityClient('Commande'),
    Devis: createEntityClient('Devi'),
    Facture: createEntityClient('Facture'),
    Fournisseur: createEntityClient('Fournisseur'),
    EntreeMarchandise: createEntityClient('EntreeMarchandise'),
    MouvementStock: createEntityClient('MouvementStock'),
    Contact: createEntityClient('Contact'),
  },
  integrations: {
    Core: {
      UploadFile: async ({ file }) => {
        const result = await uploadFile(file);
        return { file_url: result.url };
      }
    }
  }
};

// Export for backwards compatibility
export const base44 = api;
export default api;
