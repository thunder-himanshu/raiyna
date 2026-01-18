import React, { useState } from 'react';
import { MapPin, Plus, Edit2, Trash2, Check, Home, Briefcase, MapPinned } from 'lucide-react';
import { Button } from './Button';
import { AddressModal } from './AddressModal';
import { useAddresses } from '../hooks/useAddresses';
import { Address, AddressFormData } from '../api/addressApi';

interface AddressManagerProps {
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const AddressManager: React.FC<AddressManagerProps> = ({ 
  title = "Address Book", 
  subtitle = "Manage your shipping addresses",
  compact = false
}) => {
  const { addresses, isLoading, addAddress, updateAddress, deleteAddress, setDefaultAddress, isDeleting } = useAddresses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAddAddress = (data: AddressFormData) => {
    addAddress(data, {
      onSuccess: () => {
        setIsModalOpen(false);
      },
    });
  };

  const handleEditAddress = (data: AddressFormData) => {
    if (editingAddress) {
      updateAddress(
        { addressId: editingAddress._id, data },
        {
          onSuccess: () => {
            setEditingAddress(null);
            setIsModalOpen(false);
          },
        }
      );
    }
  };

  const handleDeleteAddress = (addressId: string) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      setDeletingId(addressId);
      deleteAddress(addressId, {
        onSettled: () => setDeletingId(null),
      });
    }
  };

  const handleSetDefault = (addressId: string) => {
    setDefaultAddress(addressId);
  };

  const openEditModal = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAddress(null);
  };

  const getAddressTypeIcon = (type: string) => {
    switch (type) {
      case 'Home':
        return <Home size={18} className="text-gold-600" />;
      case 'Work':
        return <Briefcase size={18} className="text-gold-600" />;
      default:
        return <MapPinned size={18} className="text-gold-600" />;
    }
  };

  return (
    <div className="animate-in fade-in duration-500 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-serif text-3xl text-navy-900 mb-1">{title}</h2>
          {subtitle && <p className="text-gray-600">{subtitle}</p>}
        </div>
        <Button onClick={openAddModal} variant="gold" className="gap-2 whitespace-nowrap">
          <Plus size={20} />
          Add New Address
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-600"></div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && addresses.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gold-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin size={32} className="text-gold-600" />
          </div>
          <h3 className="font-serif text-xl text-navy-900 mb-2">No Addresses Saved</h3>
          <p className="text-gray-600 mb-6 max-w-sm mx-auto text-sm">
            Add your first shipping address to make checkout faster and easier.
          </p>
          <Button onClick={openAddModal} variant="gold" className="gap-2">
            <Plus size={18} />
            Add Address
          </Button>
        </div>
      )}

      {/* Address Cards */}
      {!isLoading && addresses.length > 0 && (
        <div className={`grid grid-cols-1 ${compact ? 'xl:grid-cols-2' : 'lg:grid-cols-2'} gap-6`}>
          {addresses.map((address) => (
            <div
              key={address._id}
              className={`bg-white rounded-xl shadow-sm border-2 transition-all duration-300 hover:shadow-md ${
                address.isDefault ? 'border-gold-500 bg-gold-50/30' : 'border-gray-100 hover:border-gold-300'
              } ${deletingId === address._id ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <div className="p-5">
                {/* Header with Type & Default Badge */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gold-50 rounded-lg shrink-0">
                      {getAddressTypeIcon(address.addressType)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-base text-navy-900">{address.addressType}</h3>
                        {address.isDefault && (
                          <span className="px-2 py-0.5 bg-gradient-to-r from-gold-500 to-gold-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wide">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 font-medium">{address.fullName}</p>
                    </div>
                  </div>
                </div>

                {/* Address Details */}
                <div className="space-y-1 mb-4 text-gray-700 text-sm leading-relaxed">
                  <p>{address.addressLine1}</p>
                  {address.addressLine2 && <p>{address.addressLine2}</p>}
                  {address.landmark && (
                    <p className="text-xs text-gray-500">Landmark: {address.landmark}</p>
                  )}
                  <p>
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                  <p className="font-medium pt-1">Phone: {address.phone}</p>
                </div>

                {/* Delivery Instructions */}
                {address.deliveryInstructions && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <p className="text-[10px] font-semibold text-blue-900 mb-0.5">Delivery Instructions:</p>
                    <p className="text-xs text-blue-800">{address.deliveryInstructions}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => openEditModal(address)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-navy-900 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Edit2 size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteAddress(address._id)}
                    disabled={isDeleting || deletingId === address._id}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                  {!address.isDefault && (
                    <button
                      onClick={() => handleSetDefault(address._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gold-700 bg-gold-50 hover:bg-gold-100 rounded-lg transition-colors"
                    >
                      <Check size={14} />
                      Set Default
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Address Modal */}
      <AddressModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={editingAddress ? handleEditAddress : handleAddAddress}
        address={editingAddress}
      />
    </div>
  );
};
