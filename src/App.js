import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, User, ShoppingCart, Search, Menu, X, Ticket, ChevronRight, Star, Filter } from 'lucide-react';

const EventBookingPlatform = () => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState('all');

  const API_URL = 'http://localhost:8081/api/events';

  const cities = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'];

  // Charger les données au démarrage
  useEffect(() => {
    fetchEvents();
    fetchCategories();
    loadCartFromStorage();
  }, []);

  // Sauvegarder le panier
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const fetchAPI = async (url, options = {}) => {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('Erreur API:', error);
      throw error;
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAPI(API_URL);
      setEvents(data);
    } catch (err) {
      setError('Impossible de charger les événements');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await fetchAPI(`${API_URL}/categories`);
      setCategories(data);
    } catch (err) {
      setCategories([
        { id: 1, nom: 'Concerts' },
        { id: 2, nom: 'Sport' },
        { id: 3, nom: 'Théâtre & Humour' },
        { id: 4, nom: 'Festivals' },
        { id: 5, nom: 'Conférences' }
      ]);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchEvents();
      return;
    }
    setLoading(true);
    try {
      const data = await fetchAPI(`${API_URL}/search?q=${encodeURIComponent(searchQuery)}`);
      setEvents(data);
    } catch (err) {
      setError('Erreur lors de la recherche');
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = async (categoryId) => {
    setSelectedCategory(categoryId);
    setLoading(true);
    try {
      const data = categoryId === 'all' 
        ? await fetchAPI(API_URL)
        : await fetchAPI(`${API_URL}/category/${categoryId}`);
      setEvents(data);
    } catch (err) {
      setError('Erreur lors du filtrage');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (event) => {
    if (cart.find(item => item.id === event.id)) {
      alert('Cet événement est déjà dans votre panier');
      return;
    }
    setCart([...cart, { ...event, quantity: 1 }]);
  };

  const removeFromCart = (eventId) => {
    setCart(cart.filter(item => item.id !== eventId));
  };

  const filteredEvents = events.filter(event => {
    const matchCity = selectedCity === 'all' || event.ville === selectedCity;
    return matchCity;
  });

  // Header Component
  const Header = () => (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white sticky top-0 z-50 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-2 rounded-lg">
              <Ticket size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">EventMa</h1>
              <p className="text-xs text-gray-400">Tickets en ligne</p>
            </div>
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            <button 
              onClick={() => filterEvents('all')}
              className="text-sm font-semibold hover:text-pink-400 transition-colors"
            >
              Billetterie
            </button>
            <button className="text-sm font-semibold hover:text-pink-400 transition-colors">
              Concerts
            </button>
            <button className="text-sm font-semibold hover:text-pink-400 transition-colors">
              Festivals
            </button>
            <button className="text-sm font-semibold hover:text-pink-400 transition-colors">
              Sport
            </button>
            <button className="text-sm font-semibold hover:text-pink-400 transition-colors">
              Théâtre
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button className="hidden md:flex items-center gap-2 text-sm font-semibold hover:text-pink-400 transition-colors">
              <User size={18} />
              Connexion
            </button>
            <button className="relative p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <ShoppingCart size={22} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-slate-700 rounded-lg"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-4 space-y-2">
            <button className="w-full text-left px-4 py-3 hover:bg-slate-700 rounded-lg">
              Billetterie
            </button>
            <button className="w-full text-left px-4 py-3 hover:bg-slate-700 rounded-lg">
              Concerts
            </button>
            <button className="w-full text-left px-4 py-3 hover:bg-slate-700 rounded-lg">
              Festivals
            </button>
          </div>
        )}
      </div>
    </header>
  );

  // Hero Section
  const HeroSection = () => (
    <div className="bg-gradient-to-br from-purple-900 via-pink-800 to-red-900 py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-5xl md:text-6xl font-black text-white mb-4">
            Réservez vos événements
          </h2>
          <p className="text-xl text-white/90">
            Concerts • Festivals • Sport • Spectacles
          </p>
        </div>

        {/* Barre de recherche */}
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-3 flex gap-2">
          <div className="flex-1 flex items-center gap-3 px-4">
            <Search className="text-gray-400" size={22} />
            <input
              type="text"
              placeholder="Rechercher un artiste, événement, lieu..."
              className="flex-1 outline-none text-gray-800 placeholder-gray-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all hover:scale-105"
          >
            Rechercher
          </button>
        </div>
      </div>
    </div>
  );

  // Categories Bar
  const CategoriesBar = () => (
    <div className="bg-white border-b sticky top-20 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-4 py-4 overflow-x-auto">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold whitespace-nowrap transition-colors"
          >
            <Filter size={18} />
            Filtres
          </button>
          <button
            onClick={() => filterEvents('all')}
            className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            Tous
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => filterEvents(cat.id)}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {cat.nom}
            </button>
          ))}
        </div>

        {/* Filtres supplémentaires */}
        {showFilters && (
          <div className="py-4 border-t">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-gray-700">Ville:</span>
              <button
                onClick={() => setSelectedCity('all')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedCity === 'all'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                Toutes
              </button>
              {cities.map(city => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    selectedCity === city
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Event Card
  const EventCard = ({ event }) => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group">
      <div className="relative h-80 overflow-hidden">
        <img
          src={event.imageUrl || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800'}
          alt={event.titre}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=800';
          }}
        />
        <div className="absolute top-4 right-4 bg-pink-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
          {event.prix} MAD
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
          <h3 className="text-2xl font-bold text-white mb-2">{event.titre}</h3>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-gray-600">
            <Calendar size={18} className="text-pink-500" />
            <span className="font-medium">
              {new Date(event.date).toLocaleDateString('fr-MA', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <Clock size={18} className="text-pink-500" />
            <span className="font-medium">{event.heure}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-600">
            <MapPin size={18} className="text-pink-500" />
            <span className="font-medium">{event.lieu}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Star className="text-yellow-400 fill-yellow-400" size={18} />
            <span className="font-bold text-gray-800">{event.rating || '4.8'}</span>
          </div>
          <span className="text-sm font-semibold text-gray-600">
            {(event.capacite - (event.placesReservees || 0))} places restantes
          </span>
        </div>

        <button
          onClick={() => addToCart(event)}
          disabled={event.placesReservees >= event.capacite}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Ticket size={20} />
          {event.placesReservees >= event.capacite ? 'COMPLET' : 'RÉSERVER'}
        </button>
      </div>
    </div>
  );

  // Cart Sidebar
  const CartSidebar = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const total = cart.reduce((sum, item) => sum + item.prix * item.quantity, 0);

    return (
      <div className="fixed inset-0 z-50">
        <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
        <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-2xl font-bold">Mon Panier ({cart.length})</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">Votre panier est vide</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex gap-4">
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=200'}
                        alt={item.titre}
                        className="w-24 h-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-bold mb-1">{item.titre}</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {new Date(item.date).toLocaleDateString('fr-MA')}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-pink-600">{item.prix} MAD</span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 text-sm font-semibold hover:underline"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t p-6 space-y-4">
                <div className="flex items-center justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-pink-600">{total} MAD</span>
                </div>
                <button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all">
                  PASSER LA COMMANDE
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <HeroSection />
      <CategoriesBar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-pink-500 mb-4"></div>
              <p className="text-gray-600 font-semibold">Chargement des événements...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="bg-red-50 border border-red-200 rounded-xl p-8 max-w-lg mx-auto">
              <p className="text-red-600 font-semibold mb-4">{error}</p>
              <button
                onClick={fetchEvents}
                className="bg-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-pink-600"
              >
                Réessayer
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-800">
                Événements à venir ({filteredEvents.length})
              </h2>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl">
                <p className="text-gray-500 text-lg">Aucun événement trouvé</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">EventMa</h3>
              <p className="text-gray-400">
                La plateforme n°1 de réservation d'événements au Maroc
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Événements</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Concerts</li>
                <li>Festivals</li>
                <li>Sport</li>
                <li>Théâtre</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li>FAQ</li>
                <li>Contact</li>
                <li>CGV</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Suivez-nous</h4>
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-pink-500 transition-colors cursor-pointer">
                  F
                </div>
                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-pink-500 transition-colors cursor-pointer">
                  I
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-gray-400">
            © 2026 EventMa. Tous droits réservés.
          </div>
        </div>
      </footer>

      {/* Cart Button Floating */}
      <button
        onClick={() => setCartOpen(true)}
        className="fixed bottom-8 right-8 bg-gradient-to-r from-pink-500 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-40"
      >
        <ShoppingCart size={28} />
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-sm w-7 h-7 rounded-full flex items-center justify-center font-bold">
            {cart.length}
          </span>
        )}
      </button>

      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};

export default EventBookingPlatform;