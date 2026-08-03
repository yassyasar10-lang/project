import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import {
  Search,
  Filter,
  Grid,
  Map as MapIcon,
  Mic,
  Calendar,
  Layers,
  MapPin,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import ItemCard from '../components/cards/ItemCard';
import ItemCardSkeleton from '../components/cards/ItemCardSkeleton';
import VoiceSearchModal from '../components/ui/VoiceSearchModal';
import ScrollReveal from '../components/ui/ScrollReveal';
import { motion, AnimatePresence } from 'framer-motion';


// Setup custom Leaflet markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const lostMarkerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const foundMarkerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid vs map
  const [showVoiceSearch, setShowVoiceSearch] = useState(false);

  // Filters State
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [radius, setRadius] = useState(searchParams.get('radius') || '10');
  const [lat, setLat] = useState('40.7128'); // default New York
  const [lng, setLng] = useState('-74.006');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const categories = ['Electronics', 'Keys', 'Bags', 'Wallets', 'Clothing', 'Documents', 'Pets', 'Jewelry', 'Other'];

  // Track coordinates based on browser location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude.toString());
          setLng(position.coords.longitude.toString());
        },
        (error) => console.log('Location access declined, using default coordinates.')
      );
    }
  }, []);

  // Fetch Items on filter change
  useEffect(() => {
    fetchFilteredItems();
  }, [searchParams]);

  const fetchFilteredItems = async () => {
    setLoading(true);
    try {
      const params = {};
      const searchVal = searchParams.get('search');
      const typeVal = searchParams.get('type');
      const catVal = searchParams.get('category');
      const radVal = searchParams.get('radius');
      const startVal = searchParams.get('startDate');
      const endVal = searchParams.get('endDate');

      if (searchVal) params.search = searchVal;
      if (typeVal) params.type = typeVal;
      if (catVal) params.category = catVal;
      if (startVal) params.startDate = startVal;
      if (endVal) params.endDate = endVal;

      if (radVal) {
        params.radius = radVal;
        params.lat = lat;
        params.lng = lng;
      }

      const res = await axios.get('/api/items', { params });
      if (res.data.success) {
        setItems(res.data.items);
      }
    } catch (err) {
      console.error('Fetch filtered items error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    const newParams = {};
    if (search) newParams.search = search;
    if (type) newParams.type = type;
    if (category) newParams.category = category;
    if (radius && radius !== '0') newParams.radius = radius;
    if (startDate) newParams.startDate = startDate;
    if (endDate) newParams.endDate = endDate;

    setSearchParams(newParams);
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('');
    setCategory('');
    setRadius('10');
    setStartDate('');
    setEndDate('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Search & Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Browse Lost & Found
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search, filter and locate objects reported nearby.
          </p>
        </div>

        {/* View Mode Toggle Controls */}
        <div className="flex bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl w-fit self-start md:self-auto border border-slate-200/55 dark:border-slate-800/50 shadow-inner">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Grid Catalog</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'map'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Interactive Map</span>
          </button>
        </div>
      </div>

      {/* Filters Form Panel */}
      <ScrollReveal>
        <form onSubmit={handleApplyFilters} className="glass-card rounded-[32px] p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Keyword Search */}
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search keyword..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl pl-11 pr-11 py-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowVoiceSearch(true)}
                className="absolute right-4 p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>

            {/* Type Select */}
            <div className="relative">
              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100 appearance-none"
              >
                <option value="">All Types (Lost & Found)</option>
                <option value="lost">Lost Reports</option>
                <option value="found">Found Listings</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Category Select */}
            <div className="relative">
              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100 appearance-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Radius range slider */}
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-2xl px-4 py-2 flex flex-col justify-center text-left">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 flex justify-between">
                <span>Search Radius</span>
                <span className="text-brand-500 dark:text-brand-400 font-extrabold">{radius} km</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500 mt-1"
              />
            </div>
          </div>

          {/* Date Filters & Submit Buttons */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-4 border-t border-slate-250/20 dark:border-slate-800/40">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-450" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  title="Start Date"
                />
              </div>
              <span className="text-slate-400 text-xs">to</span>
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  title="End Date"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 self-end md:self-auto">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-850 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-850/60 transition-colors flex items-center space-x-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </ScrollReveal>

      {/* Results View Catalog */}
      <ScrollReveal>
        <div className="w-full space-y-6">
          
          {/* Animated Filter Pills Row */}
          {viewMode === 'grid' && (
            <div className="space-y-4">
              {/* Type Pills */}
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 mr-2">Type:</span>
                <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 w-fit">
                  {[
                    { label: 'All Items', value: '' },
                    { label: 'Lost', value: 'lost' },
                    { label: 'Found', value: 'found' }
                  ].map((pill) => {
                    const isActive = type === pill.value;
                    return (
                      <button
                        key={pill.value}
                        type="button"
                        onClick={() => {
                          setType(pill.value);
                          const newParams = {};
                          if (search) newParams.search = search;
                          if (pill.value) newParams.type = pill.value;
                          if (category) newParams.category = category;
                          if (radius && radius !== '0') newParams.radius = radius;
                          if (startDate) newParams.startDate = startDate;
                          if (endDate) newParams.endDate = endDate;
                          setSearchParams(newParams);
                        }}
                        className={`relative px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          isActive ? 'text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeTypePill"
                            className="absolute inset-0 bg-brand-600 rounded-xl -z-10 shadow-md shadow-brand-500/20"
                            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                          />
                        )}
                        <span className="relative z-10">{pill.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Pills (Horizontal Scrollable Row) */}
              <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-450 dark:text-slate-500 mr-2 flex-shrink-0">Category:</span>
                <div className="flex space-x-2">
                  {[
                    { label: 'All Categories', value: '' },
                    ...categories.map(cat => ({ label: cat, value: cat }))
                  ].map((pill) => {
                    const isActive = category === pill.value;
                    return (
                      <button
                        key={pill.value}
                        type="button"
                        onClick={() => {
                          setCategory(pill.value);
                          const newParams = {};
                          if (search) newParams.search = search;
                          if (type) newParams.type = type;
                          if (pill.value) newParams.category = pill.value;
                          if (radius && radius !== '0') newParams.radius = radius;
                          if (startDate) newParams.startDate = startDate;
                          if (endDate) newParams.endDate = endDate;
                          setSearchParams(newParams);
                        }}
                        className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                          isActive
                            ? 'text-white border-transparent'
                            : 'text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-105 dark:hover:bg-slate-900 bg-white/50 dark:bg-slate-950/40 backdrop-blur'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeCategoryPill"
                            className="absolute inset-0 bg-gradient-to-r from-brand-600 to-indigo-650 rounded-xl -z-10 shadow-md shadow-brand-500/10"
                            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                          />
                        )}
                        <span className="relative z-10">{pill.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array(6)
                .fill(0)
                .map((_, i) => <ItemCardSkeleton key={i} />)}
            </div>
          ) : items.length === 0 ? (
            <div className="py-24 text-center glass-card rounded-[32px] border border-dashed border-slate-350 dark:border-slate-800 text-slate-450 dark:text-slate-550 flex flex-col items-center justify-center space-y-2">
              <Layers className="w-10 h-10 opacity-60" />
              <h3 className="text-lg font-bold">No Items Match Your Search</h3>
              <p className="text-xs max-w-sm">
                Try adjusting your search keywords, broadening the category, or expanding the search radius.
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    layout
                    key={item._id}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <ItemCard item={item} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Map View */
            <div className="h-[550px] w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl relative z-10">
              <MapContainer
                center={[parseFloat(lat), parseFloat(lng)]}
                zoom={12}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {items
                  .filter((item) => item.location && item.location.lat)
                  .map((item) => (
                    <Marker
                      key={item._id}
                      position={[item.location.lat, item.location.lng]}
                      icon={item.type === 'lost' ? lostMarkerIcon : foundMarkerIcon}
                    >
                      <Popup>
                        <div className="p-2 w-48 text-left space-y-1.5">
                          <div className="h-24 w-full rounded-lg overflow-hidden bg-slate-100">
                            <img
                              src={
                                item.images && item.images[0]
                                  ? item.images[0].startsWith('http')
                                    ? item.images[0]
                                    : `${window.location.origin.replace(':3000', ':5000')}${item.images[0]}`
                                  : 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80'
                              }
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h4 className="font-extrabold text-xs text-slate-905 truncate">{item.title}</h4>
                          <p className="text-[10px] text-slate-500 font-medium capitalize">
                            {item.type} &bull; {item.category}
                          </p>
                          <a
                            href={`/items/${item._id}`}
                            className="text-[10px] font-bold text-brand-600 block text-right mt-1 hover:underline"
                          >
                            View Details &rarr;
                          </a>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
              </MapContainer>
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* Voice Search Modal */}
      <VoiceSearchModal isOpen={showVoiceSearch} onClose={() => setShowVoiceSearch(false)} />
    </div>
  );
}
