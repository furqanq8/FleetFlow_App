
import React, { useState } from 'react';
import type { Supplier, SupplierRental } from '../types';
import { Modal } from '../components/Modal';
import { PlusIcon, PencilIcon, TrashIcon } from '../components/icons';

interface SuppliersViewProps {
  suppliers: Supplier[];
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  supplierRentals: SupplierRental[];
  setSupplierRentals: React.Dispatch<React.SetStateAction<SupplierRental[]>>;
}

const emptySupplier: Omit<Supplier, 'id'> = {
  name: '',
  contactPerson: '',
  contactNumber: '',
  email: '',
};

const emptySupplierRental: Omit<SupplierRental, 'id'> = {
    supplierId: '',
    equipmentDescription: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    cost: 0,
    paymentStatus: 'Pending',
};


export const SuppliersView: React.FC<SuppliersViewProps> = ({ suppliers, setSuppliers, supplierRentals, setSupplierRentals }) => {
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isRentalModalOpen, setIsRentalModalOpen] = useState(false);
  
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [supplierFormData, setSupplierFormData] = useState<Omit<Supplier, 'id'>>(emptySupplier);
  
  const [editingRental, setEditingRental] = useState<SupplierRental | null>(null);
  const [rentalFormData, setRentalFormData] = useState<Omit<SupplierRental, 'id'>>(emptySupplierRental);
  
  // Handlers for Supplier Modal
  const handleOpenSupplierModal = (item: Supplier | null = null) => {
    if (item) {
      setEditingSupplier(item);
      setSupplierFormData(item);
    } else {
      setEditingSupplier(null);
      setSupplierFormData(emptySupplier);
    }
    setIsSupplierModalOpen(true);
  };
  const handleCloseSupplierModal = () => setIsSupplierModalOpen(false);

  const handleSupplierInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSupplierFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSupplier) {
      setSuppliers(p => p.map(s => s.id === editingSupplier.id ? { ...editingSupplier, ...supplierFormData } : s));
    } else {
      setSuppliers(p => [{ id: `s${Date.now()}`, ...supplierFormData }, ...p]);
    }
    handleCloseSupplierModal();
  };

  const handleSupplierDelete = (id: string) => {
    if (window.confirm('Are you sure? This will also delete associated rentals.')) {
      setSuppliers(p => p.filter(s => s.id !== id));
      setSupplierRentals(p => p.filter(r => r.supplierId !== id));
    }
  };

  // Handlers for Rental Modal
  const handleOpenRentalModal = (item: SupplierRental | null = null) => {
    if (item) {
        setEditingRental(item);
        setRentalFormData(item);
    } else {
        setEditingRental(null);
        setRentalFormData(emptySupplierRental);
    }
    setIsRentalModalOpen(true);
  };
  const handleCloseRentalModal = () => setIsRentalModalOpen(false);

  const handleRentalInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = e.target.type === 'number';
    setRentalFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) : value }));
  };

  const handleRentalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRental) {
        setSupplierRentals(p => p.map(r => r.id === editingRental.id ? {...editingRental, ...rentalFormData} : r));
    } else {
        setSupplierRentals(p => [{ id: `sr${Date.now()}`, ...rentalFormData }, ...p]);
    }
    handleCloseRentalModal();
  };
  
  const handleRentalDelete = (id: string) => {
      setSupplierRentals(p => p.filter(r => r.id !== id));
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Suppliers & Rentals</h1>
        <div className="flex gap-2">
            <button onClick={() => handleOpenRentalModal()} className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                <PlusIcon /> <span className="hidden sm:inline">New Rental</span>
            </button>
            <button onClick={() => handleOpenSupplierModal()} className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">
                <PlusIcon /> <span className="hidden sm:inline">New Supplier</span>
            </button>
        </div>
      </div>
      
      {/* Supplier List */}
      <h2 className="text-xl font-semibold text-slate-700 mb-4">Suppliers</h2>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto mb-8">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {suppliers.map(s => (
              <tr key={s.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{s.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{s.contactPerson} - {s.contactNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenSupplierModal(s)} className="text-primary-600 hover:text-primary-900 p-1"><PencilIcon /></button>
                        <button onClick={() => handleSupplierDelete(s.id)} className="text-red-600 hover:text-red-900 p-1"><TrashIcon /></button>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Supplier Rentals List */}
      <h2 className="text-xl font-semibold text-slate-700 mb-4">Supplier Rentals</h2>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
            {supplierRentals.map(r => (
              <tr key={r.id}>
                <td className="px-6 py-4 text-sm text-slate-900">
                    <p className="font-medium">{r.equipmentDescription}</p>
                    <p className="text-slate-500 text-xs">From: {suppliers.find(s=>s.id === r.supplierId)?.name || 'Unknown'}</p>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">${r.cost.toLocaleString()}</td>
                <td className="px-6 py-4 text-sm"><span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${r.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{r.paymentStatus}</span></td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                     <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenRentalModal(r)} className="text-primary-600 hover:text-primary-900 p-1"><PencilIcon /></button>
                        <button onClick={() => handleRentalDelete(r.id)} className="text-red-600 hover:text-red-900 p-1"><TrashIcon /></button>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isSupplierModalOpen} onClose={handleCloseSupplierModal} title={editingSupplier ? "Edit Supplier" : "Add Supplier"}>
        <form onSubmit={handleSupplierSubmit} className="space-y-4">
            <input type="text" name="name" value={supplierFormData.name} onChange={handleSupplierInputChange} placeholder="Supplier Name" required className="w-full border-slate-300 rounded-md" />
            <input type="text" name="contactPerson" value={supplierFormData.contactPerson} onChange={handleSupplierInputChange} placeholder="Contact Person" required className="w-full border-slate-300 rounded-md" />
            <input type="tel" name="contactNumber" value={supplierFormData.contactNumber} onChange={handleSupplierInputChange} placeholder="Contact Number" required className="w-full border-slate-300 rounded-md" />
            <input type="email" name="email" value={supplierFormData.email} onChange={handleSupplierInputChange} placeholder="Email" required className="w-full border-slate-300 rounded-md" />
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={handleCloseSupplierModal} className="px-4 py-2 bg-slate-100 rounded-md">Cancel</button><button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md">Save</button></div>
        </form>
      </Modal>

      <Modal isOpen={isRentalModalOpen} onClose={handleCloseRentalModal} title={editingRental ? "Edit Rental" : "Add Rental"}>
        <form onSubmit={handleRentalSubmit} className="space-y-4">
            <select name="supplierId" value={rentalFormData.supplierId} onChange={handleRentalInputChange} required className="w-full border-slate-300 rounded-md">
                <option value="" disabled>Select Supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="text" name="equipmentDescription" value={rentalFormData.equipmentDescription} onChange={handleRentalInputChange} placeholder="Equipment Description" required className="w-full border-slate-300 rounded-md" />
            <input type="number" name="cost" value={rentalFormData.cost} onChange={handleRentalInputChange} placeholder="Cost" required className="w-full border-slate-300 rounded-md" />
            <input type="date" name="startDate" value={rentalFormData.startDate} onChange={handleRentalInputChange} required className="w-full border-slate-300 rounded-md" />
            <select name="paymentStatus" value={rentalFormData.paymentStatus} onChange={handleRentalInputChange} required className="w-full border-slate-300 rounded-md">
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
            </select>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={handleCloseRentalModal} className="px-4 py-2 bg-slate-100 rounded-md">Cancel</button><button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md">Save</button></div>
        </form>
      </Modal>
    </>
  );
};
