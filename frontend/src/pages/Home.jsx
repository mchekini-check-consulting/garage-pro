import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import ClientHeader from '@/components/client/ClientHeader';
import { 
  Wrench, 
  Car, 
  Settings, 
  Phone, 
  Mail, 
  MapPin, 
  Send,
  Shield,
  Clock,
  Award
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function Home() {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    await base44.entities.Contact.create({
      ...formData,
      lu: false
    });
    
    toast.success('Message envoyé avec succès !');
    setFormData({ nom: '', email: '', telephone: '', message: '' });
    setIsSubmitting(false);
  };

  const services = [
    {
      icon: Wrench,
      title: "Outils de Réparation",
      description: "Outillage professionnel pour tous vos travaux de mécanique"
    },
    {
      icon: Car,
      title: "Accessoires Carrosserie",
      description: "Équipements et accessoires pour la réparation de carrosserie"
    },
    {
      icon: Settings,
      title: "Pièces Détachées",
      description: "Large choix de pièces pour la réparation automobile"
    }
  ];

  const features = [
    { icon: Shield, title: "Garantie Qualité", description: "Pièces certifiées et garanties" },
    { icon: Clock, title: "Service Rapide", description: "Intervention en moins de 24h" },
    { icon: Award, title: "Expertise", description: "Plus de 15 ans d'expérience" }
  ];

  return (
    <div className="min-h-screen bg-white">
      <ClientHeader />

      {/* Hero Section */}
      <section className="pt-20 md:pt-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920')] bg-cover bg-center opacity-20" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
              Accessoires & Pièces
              <span className="block text-blue-200">Réparation Auto</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-blue-100 max-w-xl">
              Votre fournisseur de confiance en pièces détachées et accessoires pour la réparation automobile. 
              Qualité professionnelle garantie.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to={createPageUrl('Catalogue')}>
                <Button size="lg" className="w-full sm:w-auto bg-white text-blue-700 hover:bg-blue-50 rounded-full px-8 text-lg">
                  Voir le catalogue
                </Button>
              </Link>
              <a href="#contact">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white text-white hover:bg-white hover:text-blue-700 rounded-full px-8 text-lg font-semibold">
                  Nous contacter
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 bg-white relative z-10 -mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="border-0 shadow-xl bg-white hover:shadow-2xl transition-shadow">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                      <p className="text-sm text-gray-500">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 md:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">Notre Catalogue</span>
            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-gray-900">Nos Produits</h2>
            <p className="mt-4 text-gray-600">
              Une gamme complète d'accessoires et pièces détachées pour la réparation automobile professionnelle
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15 }}
                viewport={{ once: true }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white">
                  <CardContent className="p-8">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mb-6">
                      <service.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{service.title}</h3>
                    <p className="text-gray-600">{service.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=800" 
                  alt="Atelier mécanique"
                  className="rounded-3xl shadow-2xl"
                />
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl flex items-center justify-center text-white">
                  <div className="text-center">
                    <div className="text-3xl font-bold">15+</div>
                    <div className="text-xs">Années d'expérience</div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">À propos de nous</span>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold text-gray-900">
                Votre partenaire pour la réparation automobile
              </h2>
              <p className="mt-6 text-gray-600 leading-relaxed">
                Depuis plus de 15 ans, nous fournissons aux professionnels et particuliers 
                une gamme complète d'accessoires et de pièces détachées pour la réparation automobile. 
                Qualité, fiabilité et disponibilité sont nos priorités.
              </p>
              <p className="mt-4 text-gray-600 leading-relaxed">
                Notre catalogue complet comprend des outils professionnels, des pièces de carrosserie, 
                des équipements de réparation et bien plus encore, tous soigneusement sélectionnés pour 
                leur qualité et leur performance.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-gray-700 font-medium">Service rapide</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-gray-700 font-medium">Prix compétitifs</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-gray-700 font-medium">Conseils experts</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-gray-700 font-medium">Garantie qualité</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 md:py-28 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-200 font-semibold text-sm uppercase tracking-wider">Contact</span>
              <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">
                Contactez-nous
              </h2>
              <p className="mt-4 text-blue-100 max-w-md">
                Une question ? Un besoin particulier ? N'hésitez pas à nous contacter, 
                notre équipe vous répondra dans les plus brefs délais.
              </p>

              <div className="mt-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-blue-200">Téléphone</div>
                    <div className="text-white font-medium">+33 1 23 45 67 89</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-blue-200">Email</div>
                    <div className="text-white font-medium">contact@autopro.fr</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-blue-200">Adresse</div>
                    <div className="text-white font-medium">123 Rue de l'Automobile, 75000 Paris</div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="border-0 shadow-2xl">
                <CardContent className="p-6 md:p-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">Envoyez-nous un message</h3>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Input
                        placeholder="Votre nom"
                        value={formData.nom}
                        onChange={(e) => setFormData({...formData, nom: e.target.value})}
                        required
                        className="h-12 rounded-xl border-gray-200"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        type="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                        className="h-12 rounded-xl border-gray-200"
                      />
                      <Input
                        placeholder="Téléphone"
                        value={formData.telephone}
                        onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                        className="h-12 rounded-xl border-gray-200"
                      />
                    </div>
                    <div>
                      <Textarea
                        placeholder="Votre message..."
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        required
                        className="min-h-[120px] rounded-xl border-gray-200 resize-none"
                      />
                    </div>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl text-lg"
                    >
                      {isSubmitting ? (
                        "Envoi en cours..."
                      ) : (
                        <>
                          Envoyer le message
                          <Send className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold">AutoPro</span>
            </div>
            <p className="text-gray-400 text-sm">
              © 2024 AutoPro. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}