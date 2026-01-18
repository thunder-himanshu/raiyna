import React from 'react';
import { AddressManager } from '../components/AddressManager';

export const AddressBook: React.FC = () => {
  return (
    <div className="pt-32 pb-20 min-h-screen bg-gradient-to-b from-ivory-50 to-white">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        <AddressManager />
      </div>
    </div>
  );
};
