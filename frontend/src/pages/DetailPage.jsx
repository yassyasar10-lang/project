import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import {
  MapPin,
  Calendar,
  User as UserIcon,
  MessageCircle,
  QrCode,
  CheckSquare,
  Bookmark,
  Share2,
  AlertTriangle,
  FolderOpen,
  ChevronRight,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import QRCodeModal from '../components/ui/QRCodeModal';
import ChatModal from '../components/ui/ChatModal';
import ImageGallery from '../components/ui/ImageGallery';


export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleSaveItem } = useAuth();
  
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showChat, setShowChat] = useState(false);

  // Claim Modal Form State
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [proof, setProof] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(false);

  useEffect(() => {
    fetchItemDetails();
  }, [id]);

  useEffect(() => {
    if (user && item) {
      setIsSaved(user.savedItems.includes(item._id));
    }
  }, [user, item]);

  const fetchItemDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/items/${id}`);
      if (res.data.success) {
        setItem(res.data.item);
      }
    } catch (err) {
      console.error('Fetch item details error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const saved = await toggleSaveItem(item._id);
    setIsSaved(saved);
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!proof.trim()) return;

    setSubmittingClaim(true);
    setClaimError('');
    try {
      const res = await axios.post('/api/claims', {
        itemId: item._id,
        proofDescription: proof,
      });

      if (res.data.success) {
        setClaimSuccess(true);
        setTimeout(() => {
          setShowClaimModal(false);
          setClaimSuccess(false);
          setProof('');
          fetchItemDetails();
        }, 3000);
      }
    } catch (err) {
      console.error('Claim submission error:', err.response?.data?.message || err.message);
      setClaimError(err.response?.data?.message || 'Failed to submit ownership verification.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[50vh] text-slate-400 space-y-2">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs">Loading item details...</span>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold">Item Not Found</h2>
        <p className="text-xs text-slate-500">The item you are looking for does not exist or has been deleted.</p>
        <Link to="/browse" className="inline-block px-5 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold shadow">
          Back to Browse
        </Link>
      </div>
    );
  }

  const imageUrls = item.images && item.images.length > 0
    ? item.images.map(img => img.startsWith('http') ? img : `${window.location.origin.replace(':3000', ':5000')}${img}`)
    : ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80'];

  const isOwner = user && item.reportedBy?._id === user._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-1.5 text-xs text-slate-450 dark:text-slate-500 font-medium">
        <Link to="/browse" className="hover:underline">Catalog</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="capitalize">{item.type}</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-[200px]">{item.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image, Details & Map */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main Info Card */}
          <div className="glass-card rounded-[32px] overflow-hidden border border-slate-200/50 dark:border-slate-800/50 shadow-xl">
            <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-6 border-b border-slate-200/20 dark:border-slate-800/20">
              <span className={`absolute top-6 left-6 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow z-10 ${
                item.status === 'returned'
                  ? 'bg-emerald-500 text-white'
                  : item.type === 'lost'
                  ? 'bg-rose-500 text-white'
                  : 'bg-teal-500 text-white'
              }`}>
                {item.status === 'returned' ? 'Returned' : item.type}
              </span>
              <div className="w-full pt-8">
                <ImageGallery images={imageUrls} />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 text-left">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white leading-tight">
                    {item.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="bg-slate-100 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-xs font-semibold px-3 py-1 rounded-lg">
                      {item.category}
                    </span>
                    <div className="flex items-center text-slate-500 text-[11px] space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Reported: {new Date(item.dateLostFound).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleBookmark}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isSaved
                        ? 'bg-rose-500 border-rose-500 text-white shadow-md'
                        : 'border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850'
                    }`}
                    title="Save Item"
                  >
                    <Bookmark className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setShowQR(true)}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all"
                    title="Get QR Tag"
                  >
                    <QrCode className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-950 dark:text-white">Item Description</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-bold bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2.5 py-1 rounded-md">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Location Map Pin Card */}
          {item.location && item.location.lat && (
            <div className="glass-card rounded-[32px] p-6 space-y-4 border border-slate-200/50 dark:border-slate-800/50 shadow-xl text-left relative z-10">
              <h3 className="text-sm font-bold text-slate-950 dark:text-white flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-brand-500" />
                <span>Geographic Pin Location</span>
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400">{item.location.address}</p>

              <div className="h-64 w-full rounded-2xl overflow-hidden border border-slate-250/30 dark:border-slate-800">
                <MapContainer
                  center={[item.location.lat, item.location.lng]}
                  zoom={14}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[item.location.lat, item.location.lng]}>
                    <Popup>
                      <span className="text-xs font-bold leading-tight">{item.title}</span>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: User Sidebar & Claim Actions */}
        <div className="space-y-6">
          
          {/* Reporter Profile Info */}
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xl space-y-6 text-left">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200/50 dark:border-slate-800/50">
              Reported By
            </h3>
            
            <div className="flex items-center space-x-3.5">
              <img
                src={item.reportedBy?.avatar}
                alt={item.reportedBy?.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-500/40"
              />
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {item.reportedBy?.name}
                </h4>
                <p className="text-[10px] text-amber-500 font-semibold mt-0.5">
                  ⭐ {item.reportedBy?.karmaPoints || 0} Karma Points
                </p>
              </div>
            </div>

            {/* Actions Panel */}
            <div className="space-y-3 pt-2">
              {user ? (
                isOwner ? (
                  <div className="p-3 bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-semibold rounded-2xl text-center">
                    You reported this item listing.
                  </div>
                ) : (
                  <>
                    {/* Direct Messenger Chat Button */}
                    <button
                      onClick={() => setShowChat(true)}
                      className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 hover:shadow-xl transition-all flex items-center justify-center space-x-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Contact Finder/Owner</span>
                    </button>

                    {/* Claim Ownership verification button (only if item is still active/unclaimed) */}
                    {item.status !== 'returned' && item.status !== 'claimed' && (
                      <button
                        onClick={() => setShowClaimModal(true)}
                        className="w-full py-3.5 rounded-2xl bg-white border border-slate-250 dark:bg-slate-950 dark:border-slate-800 text-slate-900 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 font-bold text-xs transition-all flex items-center justify-center space-x-2"
                      >
                        <CheckSquare className="w-4 h-4 text-emerald-500" />
                        <span>Verify / Claim Ownership</span>
                      </button>
                    )}
                  </>
                )
              ) : (
                <div className="text-center space-y-3">
                  <p className="text-xs text-slate-500">Please sign in to contact or verify item ownership.</p>
                  <Link
                    to="/login"
                    className="block w-full py-3 rounded-2xl bg-brand-600 text-white font-bold text-xs"
                  >
                    Login / Register
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* AI matched suggestion panel (shows automatically detected match recommendations) */}
          <div className="glass-card rounded-[32px] p-6 border border-slate-200/50 dark:border-slate-800/50 shadow-xl space-y-4 text-left">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center space-x-1.5">
              <span>⚡ AI Auto-Match Suggestions</span>
            </h3>
            <p className="text-[10px] text-slate-400">Items that match this criteria automatically.</p>

            <div className="space-y-3">
              {item.matchedItems && item.matchedItems.length > 0 ? (
                item.matchedItems.map((m) => (
                  <Link
                    key={m.item._id}
                    to={`/items/${m.item._id}`}
                    className="flex items-center space-x-3 p-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-850/50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                      <img
                        src={
                          m.item.images && m.item.images[0]
                            ? m.item.images[0].startsWith('http')
                              ? m.item.images[0]
                              : `${window.location.origin.replace(':3000', ':5000')}${m.item.images[0]}`
                            : 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80'
                        }
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-905 dark:text-white truncate">{m.item.title}</h4>
                      <div className="flex items-center justify-between mt-1 text-[10px] font-semibold">
                        <span className="text-brand-500">{m.score}% Similarity</span>
                        <span className="text-slate-450 uppercase">{m.item.type}</span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="py-6 text-center text-[11px] text-slate-450 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl">
                  No similar matching items discovered yet.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Claim ownership verification modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowClaimModal(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
          
          <div className="w-full max-w-md glass-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-2xl z-10 text-left">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <CheckSquare className="w-5 h-5 text-emerald-500" />
              <span>Verify Item Ownership</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Please supply detailed verification notes or proof (serial number, purchase receipt date, unique tags/marks, etc.) to claim this item.
            </p>

            {claimSuccess ? (
              <div className="my-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-xs text-center font-bold">
                🎉 Ownership claim submitted successfully! The moderator will review your request.
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="space-y-4 mt-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Proof Description / Verification details
                  </label>
                  <textarea
                    rows={4}
                    value={proof}
                    onChange={(e) => setProof(e.target.value)}
                    required
                    placeholder="Enter serial numbers, unique characteristics, matching photo details, etc..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs outline-none focus:ring-2 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                {claimError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center space-x-1.5">
                    <span>{claimError}</span>
                  </div>
                )}

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowClaimModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingClaim || !proof.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs disabled:opacity-45 transition-colors flex items-center justify-center space-x-1.5"
                  >
                    {submittingClaim && (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    <span>Submit Claim</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* QR Code Tag Modal */}
      <QRCodeModal isOpen={showQR} onClose={() => setShowQR(false)} item={item} />

      {/* Real-time Messenger Modal */}
      <ChatModal
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        itemId={item._id}
        otherUser={item.reportedBy}
        itemTitle={item.title}
      />
    </div>
  );
}
