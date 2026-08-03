import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import {
  PlusCircle,
  FileText,
  MapPin,
  Image as ImageIcon,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AnimatedInput from '../components/ui/AnimatedInput';
import AnimatedButton from '../components/ui/AnimatedButton';

function MapClickEvents({ onMapClick, position }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return position ? <Marker position={position} /> : null;
}

export default function ReportPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Step tracker
  const [step, setStep] = useState(1);

  // Form Fields
  const [type, setType] = useState('lost'); // lost or found
  const [category, setCategory] = useState('Electronics');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateLostFound, setDateLostFound] = useState(new Date().toISOString().split('T')[0]);
  const [tags, setTags] = useState('');
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  // Location Selector
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(40.7128); // default New York
  const [lng, setLng] = useState(-74.006);
  const [markerPosition, setMarkerPosition] = useState([40.7128, -74.006]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const categories = ['Electronics', 'Keys', 'Bags', 'Wallets', 'Clothing', 'Documents', 'Pets', 'Jewelry', 'Other'];

  const handleMapClick = (clickLat, clickLng) => {
    setLat(clickLat);
    setLng(clickLng);
    setMarkerPosition([clickLat, clickLng]);
    if (!address) {
      setAddress(`Latitude: ${clickLat.toFixed(4)}, Longitude: ${clickLng.toFixed(4)}`);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmitReport = async (e) => {
    if (e) e.preventDefault();
    setSubmitting(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('type', type);
    formData.append('description', description);
    formData.append('dateLostFound', dateLostFound);
    formData.append('tags', tags);

    const locationObj = {
      address: address || `Coordinates: ${lat}, ${lng}`,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    };
    formData.append('location', JSON.stringify(locationObj));

    images.forEach((file) => {
      formData.append('images', file);
    });

    try {
      const res = await axios.post('/api/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate(`/items/${res.data.item._id}`);
        }, 2500);
      }
    } catch (err) {
      console.error('Submit report error:', err);
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold">Authentication Required</h2>
        <p className="text-xs text-slate-500">Please sign in to submit a lost or found object report.</p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold"
        >
          Login / Register
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header & Step progress tracker bar */}
      <div className="text-left space-y-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-905 dark:text-white">
            Report Lost / Found Object
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Follow the multi-step form to broadcast details across the community.
          </p>
        </div>

        {/* Step Progress Line */}
        <div className="flex items-center justify-between pt-2">
          {[
            { num: 1, label: 'Metadata' },
            { num: 2, label: 'Geographics' },
            { num: 3, label: 'Media Files' },
          ].map((s, index) => (
            <React.Fragment key={s.num}>
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all duration-300 ${
                  step === s.num
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25 ring-4 ring-brand-500/20'
                    : step > s.num
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}>
                  {s.num}
                </div>
                <span className={`text-[11px] font-bold uppercase tracking-wider hidden sm:block ${
                  step === s.num ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'
                }`}>{s.label}</span>
              </div>
              {index < 2 && (
                <div className={`h-0.5 flex-1 mx-4 transition-all duration-300 ${
                  step > s.num ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Form Content container */}
      <div className="glass-card rounded-[32px] p-6 sm:p-8 border border-slate-200/50 dark:border-slate-800/50 shadow-2xl relative overflow-hidden">
        
        {success ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-8 h-8 animate-bounce" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-905 dark:text-white">Report Created Successfully!</h3>
            <p className="text-xs text-slate-550 max-w-sm">
              Your lost/found item report is active. AI Auto-Matching suggestions are checking in the background.
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-left">
            
            {/* STEP 1: Metadata Form */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Type Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Report Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setType('lost')}
                        className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                          type === 'lost'
                            ? 'bg-rose-500/10 border-rose-500 text-rose-500'
                            : 'border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        I Lost Something
                      </button>
                      <button
                        type="button"
                        onClick={() => setType('found')}
                        className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                          type === 'found'
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500'
                            : 'border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        I Found Something
                      </button>
                    </div>
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Title */}
                <AnimatedInput
                  label="Item Title / Name"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Space Gray MacBook Pro 14 inch"
                />

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Description</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    placeholder="Provide details: brand, color, custom stickers, serial numbers, date and location notes..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Date Picker */}
                  <AnimatedInput
                    label="Date Lost / Found"
                    type="date"
                    value={dateLostFound}
                    onChange={(e) => setDateLostFound(e.target.value)}
                    required
                  />

                  {/* Tags */}
                  <AnimatedInput
                    label="Tags (comma separated)"
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g. laptop, apple, black sleeve"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Geographic Map Picker */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <AnimatedInput
                    label="Location Address / landmark"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Central Park East Side near Library Desk"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Drop Pin On Map</label>
                  <p className="text-[10px] text-slate-450">Click on the map at the exact location where the item was lost or found.</p>
                  
                  <div className="h-72 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative z-10">
                    <MapContainer
                      center={[lat, lng]}
                      zoom={13}
                      scrollWheelZoom={true}
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <MapClickEvents onMapClick={handleMapClick} position={markerPosition} />
                    </MapContainer>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Media File Upload */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Upload Photo files</label>
                  
                  {/* File Upload drag area */}
                  <div className="border-2 border-dashed border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center space-y-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors relative">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      title="Choose files"
                    />
                    <ImageIcon className="w-10 h-10 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-350">
                      Click to choose or drag images here
                    </span>
                    <span className="text-[10px] text-slate-400">PNG, JPG or WEBP (Max 5MB per file)</span>
                  </div>
                </div>

                {/* Previews grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mt-2">
                    {imagePreviews.map((url, index) => (
                      <div key={index} className="h-20 w-full rounded-xl overflow-hidden border border-slate-200/50 relative bg-slate-100">
                        <img src={url} alt="preview" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                {error && (
                  <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-2xl flex items-start space-x-2">
                    <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex justify-between pt-6 border-t border-slate-200/50 dark:border-slate-800/40">
              {step > 1 ? (
                <AnimatedButton
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  <span>Back</span>
                </AnimatedButton>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <AnimatedButton
                  type="button"
                  onClick={() => setStep(step + 1)}
                  disabled={step === 1 && !title.trim()}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </AnimatedButton>
              ) : (
                <AnimatedButton
                  type="button"
                  onClick={handleSubmitReport}
                  loading={submitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20"
                >
                  <span>Submit Report</span>
                </AnimatedButton>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
