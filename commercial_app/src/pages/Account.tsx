import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { 
  Package, Heart, MapPin, CreditCard, User, Truck, 
  ChevronRight, Bell, Gift, FileText, MessageCircle, 
  Settings, LogOut, ArrowLeft, Star, Edit2, Trash2,
  CheckCircle,User2
} from 'lucide-react';
import { Button } from '../components/Button';

type AccountView = 'dashboard' | 'orders' | 'wishlist' | 'tracking' | 'addresses' | 'wallet' | 'profile' | 'notifications' | 'rewards' | 'support';

import { useNavigate, useSearchParams } from 'react-router-dom';
import { toSlug } from '../utils/slugs';
import { AddressManager } from '../components/AddressManager';
import { profileApi } from '../api/profileApi';
import { Modal } from '../components/Modal';

export const Account: React.FC = () => {
  const { addToCart, wishlist, navigateTo } = useShop();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialView = (searchParams.get('view') as AccountView) || 'dashboard';
  const [currentView, setCurrentView] = useState<AccountView>(initialView);

  if (!user) {
    return (
        <div className="min-h-screen bg-ivory-50 flex items-center justify-center">
            <div className="text-center space-y-4">
                <h2 className="font-serif text-3xl text-navy-900">Please Sign In</h2>
                <p className="text-gray-500">Access your account to view this page.</p>
                <Button onClick={() => navigate('/login')}>Go to Login</Button>
            </div>
        </div>
    )
  }

  // --- SUB-COMPONENTS ---

  const DashboardCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    onClick: () => void;
  }> = ({ icon, title, subtitle, onClick }) => (
    <div 
      onClick={onClick}
      className="group bg-white p-6 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gold-100 cursor-pointer transform hover:-translate-y-1 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="w-8 h-8 rounded-full bg-gold-50 flex items-center justify-center text-gold-600">
          <ChevronRight size={16} />
        </div>
      </div>
      <div className="w-12 h-12 rounded-full bg-ivory-50 flex items-center justify-center text-navy-900 mb-4 group-hover:bg-navy-900 group-hover:text-gold-400 transition-colors duration-300">
        {icon}
      </div>
      <h3 className="font-serif text-xl text-navy-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 font-light group-hover:text-gold-600 transition-colors">{subtitle}</p>
    </div>
  );

  const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
    <div className="flex items-center gap-4 mb-8">
      <button 
        onClick={() => setCurrentView('dashboard')}
        className="p-2 rounded-full hover:bg-ivory-100 text-navy-900 transition-colors"
      >
        <ArrowLeft size={24} />
      </button>
      <div>
        <h2 className="font-serif text-3xl text-navy-900">{title}</h2>
        {subtitle && <p className="text-gray-500 text-sm font-light mt-1">{subtitle}</p>}
      </div>
    </div>
  );

  // --- VIEWS ---

  const OrdersView = () => (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
      <SectionHeader title="My Orders" subtitle="Track, return or buy things again" />
      
      {/* Tabs */}
      <div className="flex gap-8 border-b border-gray-100 mb-6 overflow-x-auto">
        {['All Orders', 'In Progress', 'Delivered', 'Cancelled'].map((tab, idx) => (
          <button key={tab} className={`pb-3 text-sm font-bold uppercase tracking-widest whitespace-nowrap ${idx === 0 ? 'text-navy-900 border-b-2 border-navy-900' : 'text-gray-400 hover:text-navy-900'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Order Cards */}
      {[1, 2].map((order) => (
        <div key={order} className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 pb-6 border-b border-gray-50 gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="font-bold text-navy-900">Order #RA-2024-{1000+order}</span>
                <span className="px-3 py-1 bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-widest rounded-full">
                  {order === 1 ? 'In Transit' : 'Delivered'}
                </span>
              </div>
              <p className="text-gray-500 text-sm">Placed on Oct {20-order}, 2024</p>
            </div>
            <div className="flex gap-3">
               <Button variant="outline" className="py-2 px-4 text-[10px]">View Invoice</Button>
               <Button variant="gold" className="py-2 px-4 text-[10px]">Track Order</Button>
            </div>
          </div>
          
          <div className="flex gap-4 items-center">
            <div className="w-20 h-20 bg-gray-50 rounded-md overflow-hidden">
              <img src={`https://picsum.photos/200/200?random=${50+order}`} alt="Product" className="w-full h-full object-cover" />
            </div>
            <div>
              <h4 className="font-serif text-lg text-navy-900">Sterling Silver Ring</h4>
              <p className="text-sm text-gray-500">Qty: 1 • ₹3,999</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const WishlistView = () => {
    const { removeFromWishlist, isWishlistLoading } = useShop();

    // Helper to resolve image URL
    const getImageUrl = (imagePath?: string) => {
      if (!imagePath) return null;
      if (imagePath.startsWith('http')) return imagePath;
      const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
      return `${baseUrl}${imagePath}`;
    };

    if (isWishlistLoading) {
      return (
        <div className="animate-in slide-in-from-right-4 duration-500">
          <SectionHeader title="My Wishlist" subtitle="Loading your saved items..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                <div className="aspect-[4/5] bg-gray-200"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="animate-in slide-in-from-right-4 duration-500">
        <SectionHeader title="My Wishlist" subtitle={`${wishlist.length} items saved for later`} />
        
        {wishlist.length === 0 ? (
          <div className="bg-white rounded-xl p-16 text-center border border-dashed border-gray-200">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 rounded-full bg-ivory-50 flex items-center justify-center mx-auto mb-6">
                <Heart size={32} className="text-gray-300" />
              </div>
              <h3 className="font-serif text-2xl text-navy-900 mb-3">Your Wishlist is Empty</h3>
              <p className="text-gray-500 mb-8 font-light leading-relaxed">
                Start building your dream collection. Click the heart icon on any product to save it here.
              </p>
              <Button variant="gold" onClick={() => navigateTo('shop')} className="px-8">
                Explore Jewelry
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((product) => (
              <div 
                key={product._id} 
                onClick={() => {
                  const gender = product.gender || 'unisex';
                  const category = toSlug(product.category || 'all');
                  navigate(`/shop/${gender}/${category}/${product.slug}`);
                }}
                className="group bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 relative cursor-pointer"
              >
                {/* Product Image */}
                <div className="aspect-[4/5] overflow-hidden bg-gray-50 relative">
                  <img 
                    src={getImageUrl(product.images?.[0]) || 'https://picsum.photos/400/500?random=' + product._id} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.src = 'https://picsum.photos/400/500?random=' + product._id;
                    }}
                  />
                  {/* Stock Badge */}
                  {product.stock < 5 && product.stock > 0 && (
                    <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow-lg">
                      Only {product.stock} Left
                    </span>
                  )}
                  {product.stock === 0 && (
                    <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow-lg">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-5">
                  <div className="mb-3">
                    <h4 className="font-serif text-lg text-navy-900 mb-1 group-hover:text-gold-600 transition-colors line-clamp-2">
                      {product.name}
                    </h4>
                    <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">{product.category}</p>
                    
                    {/* Product Details */}
                    <div className="flex gap-2 text-[10px] text-gray-400 mb-3">
                      {product.material && (
                        <span className="px-2 py-1 bg-gray-50 rounded">{product.material}</span>
                      )}
                      {product.purity && (
                        <span className="px-2 py-1 bg-gray-50 rounded">{product.purity}</span>
                      )}
                      {product.weight && (
                        <span className="px-2 py-1 bg-gray-50 rounded">{product.weight}g</span>
                      )}
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-2xl font-bold text-navy-900">
                        ₹{product.price?.final?.toLocaleString('en-IN') || (typeof product.price === 'number' ? product.price.toLocaleString('en-IN') : 'N/A')}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button 
                      fullWidth 
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }} 
                      variant="gold"
                      disabled={product.stock === 0}
                      className="py-3 text-xs font-bold"
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromWishlist(product._id);
                      }}
                      className="p-3 border border-gray-200 rounded-sm hover:border-red-500 hover:bg-red-50 hover:text-red-500 transition-all duration-300 group/btn"
                      title="Remove from wishlist"
                    >
                      <Trash2 size={16} className="group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const TrackingView = () => (
    <div className="animate-in slide-in-from-right-4 duration-500 max-w-3xl mx-auto">
      <SectionHeader title="Track Order" />
      
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 mb-8">
         <div className="flex gap-4 mb-8">
            <input type="text" placeholder="Enter Order ID" className="flex-1 border-b border-gray-300 py-2 focus:outline-none focus:border-gold-500 font-serif text-lg" defaultValue="RA-2024-1001" />
            <Button variant="gold">Track</Button>
         </div>

         {/* Progress Bar */}
         <div className="relative pt-8 pb-12">
            <div className="absolute top-10 left-0 w-full h-1 bg-gray-100 rounded-full"></div>
            <div className="absolute top-10 left-0 w-[60%] h-1 bg-gold-400 rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]"></div>
            
            <div className="flex justify-between relative z-10">
               {[
                 { label: 'Ordered', icon: <CheckCircle size={16} />, active: true },
                 { label: 'Packed', icon: <Package size={16} />, active: true },
                 { label: 'Shipped', icon: <Truck size={16} />, active: true },
                 { label: 'Out for Delivery', icon: <Truck size={16} />, active: false },
                 { label: 'Delivered', icon: <Star size={16} />, active: false },
               ].map((step, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 transition-colors duration-500 ${step.active ? 'bg-gold-500 text-white shadow-lg shadow-gold-200' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                        {step.icon}
                     </div>
                     <span className={`text-xs font-bold uppercase tracking-widest ${step.active ? 'text-navy-900' : 'text-gray-300'}`}>{step.label}</span>
                  </div>
               ))}
            </div>
         </div>
         
         <div className="bg-ivory-50 p-6 rounded-lg border border-gray-100">
            <h4 className="font-serif text-lg text-navy-900 mb-2">Estimated Delivery</h4>
            <p className="text-gold-600 font-bold">Monday, 27th Oct by 8:00 PM</p>
            <p className="text-xs text-gray-500 mt-2">Latest Update: Arrived at local hub, Mumbai.</p>
         </div>
      </div>
    </div>
  );

  /* AddressView replaced by AddressManager component */

  /* AddressView replaced by AddressManager component */
  
  const ProfileView = () => {
    const { refreshUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [msg, setMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);

    // Form State
    const [formData, setFormData] = useState({
      name: user.name || '',
      email: user.email || '',
      mobile: user.mobile || user.phone || '', // Handle both fields
      dob: user.dob || ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setMsg(null);
      try {
        const res = await profileApi.updateProfile({
            name: formData.name,
            email: formData.email,
            mobile: formData.mobile,
            dob: formData.dob
        });
        
        if (res.success) {
           await refreshUser();
           setShowSuccessModal(true);
        }
      } catch (err: any) {
         setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
      } finally {
         setIsLoading(false);
      }
    };

    return (
    <>
      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} title="Profile Updated">
        <div className="text-center py-4">
           <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle size={32} />
           </div>
           <h4 className="font-serif text-xl text-navy-900 mb-2">Changes Saved Successfully</h4>
           <p className="text-gray-500 mb-6">Your profile details have been updated.</p>
           <Button variant="gold" onClick={() => setShowSuccessModal(false)} fullWidth>
              OK, Got it
           </Button>
        </div>
      </Modal>

      <div className="animate-in slide-in-from-right-4 duration-500 max-w-2xl">
       <SectionHeader title="Profile Settings" />
       <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-6 mb-8">
             <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gold-100">
                   {/* Dummy Girl Photo as requested */}
                   <img 
                     src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80" 
                     alt="Profile" 
                     className="w-full h-full object-cover" 
                   />
                </div>
                {/* Edit button removed/disabled as per "dont do anything with profile icon" or just kept visual
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-navy-900 text-white rounded-full flex items-center justify-center hover:bg-gold-500 transition-colors shadow-md border-2 border-white cursor-default">
                   <Edit2 size={12} />
                </button> */}
             </div>
             <div>
                <h3 className="font-serif text-2xl text-navy-900">{user.name}</h3>
                <p className="text-gray-500 text-sm">Member since {user.memberSince ? new Date(user.memberSince).getFullYear() : '2024'}</p>
             </div>
          </div>

          {/* Remove msg display since we have modal now, or keep error messages */}
          {msg && msg.type === 'error' && (
            <div className={`p-4 mb-6 rounded-lg text-sm font-medium bg-red-50 text-red-700`}>
                {msg.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Full Name</label>
                   <input 
                     name="name"
                     type="text" 
                     value={formData.name} 
                     onChange={handleChange}
                     className="w-full border-b border-gray-200 py-2 focus:border-gold-500 focus:outline-none transition-colors" 
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Date of Birth</label>
                   <input 
                     name="dob"
                     type="date" 
                     value={formData.dob}
                     onChange={handleChange}
                     className="w-full border-b border-gray-200 py-2 focus:border-gold-500 focus:outline-none transition-colors" 
                   />
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Email Address</label>
                   <input 
                     name="email"
                     type="email" 
                     value={formData.email} 
                     onChange={handleChange}
                     className="w-full border-b border-gray-200 py-2 focus:border-gold-500 focus:outline-none transition-colors" 
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Phone Number</label>
                   <input 
                     name="mobile"
                     type="tel" 
                     value={formData.mobile} 
                     onChange={handleChange}
                     className="w-full border-b border-gray-200 py-2 focus:border-gold-500 focus:outline-none transition-colors" 
                   />
                </div>
             </div>

             <div className="pt-6">
                <Button variant="gold" type="submit" disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
             </div>
          </form>
       </div>
    </div>
    </>
    );
  };

  // --- MAIN RENDER ---

  return (
    <div className="pt-24 min-h-screen bg-ivory-50 animate-in fade-in duration-500 pb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        
        {/* Welcome Header (Visible on Dashboard) */}
        {currentView === 'dashboard' && (
          <div className="mb-12 relative">
             <div className="bg-white/60 backdrop-blur-xl border border-white/50 p-8 rounded-2xl shadow-lg flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-6">
                   <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-gold-200 shadow-sm">
                      <img 
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=256&q=80" 
                        alt={user.name} 
                        className="w-full h-full object-cover" 
                      />
                   </div>
                   <div>
                      <h1 className="font-serif text-3xl lg:text-4xl text-navy-900">
                         Welcome, <span className="text-gold-foil">{user.name}</span>
                      </h1>
                      <p className="text-gray-500 mt-1 font-light">Manage your profile, orders & preferences.</p>
                   </div>
                </div>
                <Button 
                  variant="outline" 
                  className="border-gold-200 text-gold-700 hover:bg-gold-50"
                  onClick={() => setCurrentView('profile')}
                >
                  <Edit2 size={14} className="mr-2 inline" /> Edit Profile
                </Button>
             </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex flex-col lg:flex-row gap-8">
           
           {/* Sidebar Navigation (Visible on Large Screens) */}
           <div className={`hidden lg:block w-72 flex-shrink-0 ${currentView === 'dashboard' ? '' : 'sticky top-32 h-fit'}`}>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                 <div className="p-6 border-b border-gray-100 bg-navy-900 text-white">
                    <span className="text-xs font-bold uppercase tracking-widest text-gold-400">Menu</span>
                 </div>
                 <nav className="p-2">
                    {[
                      { id: 'orders', label: 'My Orders', icon: <Package size={18} /> },
                      { id: 'wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
                      { id: 'tracking', label: 'Track Order', icon: <Truck size={18} /> },
                      { id: 'addresses', label: 'Addresses', icon: <MapPin size={18} /> },
                      { id: 'wallet', label: 'Payments', icon: <CreditCard size={18} /> },
                      { id: 'profile', label: 'Profile Settings', icon: <User size={18} /> },
                      { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
                      { id: 'support', label: 'Support', icon: <MessageCircle size={18} /> },
                    ].map((item) => (
                      <button 
                        key={item.id}
                        onClick={() => setCurrentView(item.id as AccountView)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-all ${currentView === item.id ? 'bg-gold-50 text-gold-700' : 'text-gray-600 hover:bg-gray-50 hover:text-navy-900'}`}
                      >
                         {item.icon} {item.label}
                      </button>
                    ))}
                    <div className="my-2 border-t border-gray-100"></div>
                    <button 
                       onClick={() => logout(() => navigate('/'))}
                       className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md text-red-500 hover:bg-red-50 transition-colors"
                    >
                       <LogOut size={18} /> Logout
                    </button>
                 </nav>
              </div>
           </div>

           {/* Main Content View Switcher */}
           <div className="flex-1">
              {currentView === 'dashboard' && (
                 <div className="space-y-12 animate-in fade-in duration-500">
                    {/* Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                       <DashboardCard 
                         icon={<Package size={24} strokeWidth={1.5} />} 
                         title="My Orders" 
                         subtitle="2 active, 12 delivered" 
                         onClick={() => setCurrentView('orders')} 
                       />
                       <DashboardCard 
                         icon={<Heart size={24} strokeWidth={1.5} />} 
                         title="Wishlist" 
                         subtitle={`${wishlist.length} ${wishlist.length === 1 ? 'item' : 'items'} saved`} 
                         onClick={() => setCurrentView('wishlist')} 
                       />
                       <DashboardCard 
                         icon={<Truck size={24} strokeWidth={1.5} />} 
                         title="Track Order" 
                         subtitle="Track shipment status" 
                         onClick={() => setCurrentView('tracking')} 
                       />
                       <DashboardCard 
                         icon={<MapPin size={24} strokeWidth={1.5} />} 
                         title="Address Book" 
                         subtitle="Manage shipping addresses" 
                         onClick={() => setCurrentView('addresses')} 
                       />
                       <DashboardCard 
                         icon={<CreditCard size={24} strokeWidth={1.5} />} 
                         title="Payments" 
                         subtitle="Saved cards & wallet" 
                         onClick={() => setCurrentView('wallet')} 
                       />
                       <DashboardCard 
                         icon={<User size={24} strokeWidth={1.5} />} 
                         title="Profile" 
                         subtitle="Edit personal details" 
                         onClick={() => setCurrentView('profile')} 
                       />
                    </div>

                    {/* Additional Sections */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       {/* Notifications */}
                       <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                          <div className="flex items-center gap-3 mb-6">
                             <Bell size={20} className="text-gold-600" />
                             <h3 className="font-serif text-xl text-navy-900">Notifications</h3>
                          </div>
                          <div className="space-y-4">
                             {[
                               { title: 'Order Shipped', desc: 'Your order #RA-2024 has been shipped.', time: '2 hours ago', unread: true },
                               { title: 'New Collection', desc: 'The Royal Heritage collection is live!', time: '1 day ago', unread: false }
                             ].map((notif, idx) => (
                               <div key={idx} className="flex gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer group">
                                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notif.unread ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                                  <div>
                                     <h4 className="text-sm font-bold text-navy-900 group-hover:text-gold-600 transition-colors">{notif.title}</h4>
                                     <p className="text-xs text-gray-500 mt-1">{notif.desc}</p>
                                     <p className="text-[10px] text-gray-400 mt-2">{notif.time}</p>
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>

                       {/* Rewards */}
                       <div className="bg-gradient-to-br from-navy-900 to-navy-800 p-8 rounded-xl shadow-lg text-white relative overflow-hidden group cursor-pointer" onClick={() => setCurrentView('rewards')}>
                          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                             <Gift size={100} />
                          </div>
                          <div className="relative z-10">
                             <div className="flex items-center gap-3 mb-6 text-gold-400">
                                <Gift size={20} />
                                <h3 className="font-serif text-xl">RAIYNA Rewards</h3>
                             </div>
                             <p className="text-gray-300 text-sm mb-6">You have exclusive offers waiting for you.</p>
                             
                             <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-lg mb-4">
                                <span className="block text-xs uppercase tracking-widest text-gold-400 mb-1">Coupon Code</span>
                                <div className="flex justify-between items-center">
                                   <span className="font-mono text-lg font-bold">WELCOME500</span>
                                   <button className="text-xs bg-gold-500 text-white px-3 py-1 rounded hover:bg-gold-600 transition-colors">Apply</button>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">Get ₹500 OFF on orders above ₹2000</p>
                             </div>
                             
                             <p className="text-xs text-center text-gold-400 hover:text-white transition-colors uppercase tracking-widest font-bold mt-6">View All Offers &rarr;</p>
                          </div>
                       </div>
                    </div>
                 </div>
              )}

              {/* Detail Views */}
              {currentView === 'orders' && <OrdersView />}
              {currentView === 'wishlist' && <WishlistView />}
              {currentView === 'tracking' && <TrackingView />}
              {currentView === 'profile' && <ProfileView />}
              {currentView === 'addresses' && (
                <div className="animate-in slide-in-from-right-4 duration-500">
                  <SectionHeader title="Address Book" />
                  <AddressManager title="" />
                </div>
              )}
              
              {/* Placeholders for other views */}
              {(currentView === 'wallet' || currentView === 'notifications' || currentView === 'rewards' || currentView === 'support') && (
                 <div className="animate-in slide-in-from-right-4 duration-500">
                    <SectionHeader title={currentView.charAt(0).toUpperCase() + currentView.slice(1)} />
                    <div className="bg-white p-12 rounded-xl border border-dashed border-gray-200 text-center">
                       <p className="text-gray-400">This section is under construction.</p>
                       <Button variant="outline" className="mt-4" onClick={() => setCurrentView('dashboard')}>Back to Dashboard</Button>
                    </div>
                 </div>
              )}

           </div>
        </div>
      </div>
    </div>
  );
};