
import React, { useState } from 'react';
import type { Rental, Customer, Equipment } from '../types';
import { Modal } from '../components/Modal';
import { PlusIcon, PencilIcon, TrashIcon } from '../components/icons';

interface RentalsViewProps {
  rentals: Rental[];
  setRentals: React.Dispatch<React.SetStateAction<Rental[]>>;
  customers: Customer[];
  equipment: Equipment[];
  dataMaps: {
    customers: Map<string, Customer>;
    equipment: Map<string, Equipment>;
  };
}

const statusColor = (status: Rental['status']) => {
    switch(status) {
        case 'Active': return 'bg-blue-100 text-blue-800';
        case 'Completed': return 'bg-slate-100 text-slate-800';
        case 'Upcoming': return 'bg-yellow-100 text-yellow-800';
    }
};

const emptyRental: Omit<Rental, 'id'> = {
  customerId: '',
  equipmentId: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  status: 'Upcoming',
  dailyRate: 0,
};

export const RentalsView: React.FC<RentalsViewProps> = ({ rentals, setRentals, customers, equipment, dataMaps }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRental, setEditingRental] = useState<Rental | null>(null);
  const [formData, setFormData] = useState<Omit<Rental, 'id'>>(emptyRental);
  
  const availableEquipment = equipment.filter(e => e.status === 'Available');

  const handleOpenModal = (item: Rental | null = null) => {
    if (item) {
      setEditingRental(item);
      setFormData(item);
    } else {
      setEditingRental(null);
      setFormData(emptyRental);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRental(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = e.target.type === 'number';
    setFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId || !formData.equipmentId || !formData.startDate || !formData.endDate) {
      alert('Please fill out all required fields.');
      return;
    }
    
    if (editingRental) {
      setRentals(prev => prev.map(item => item.id === editingRental.id ? { ...editingRental, ...formData } : item));
    } else {
      const newRental: Rental = {
        id: `r${Date.now()}`,
        ...formData,
      };
      setRentals(prev => [newRental, ...prev]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this rental record?')) {
      setRentals(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Equipment Rentals</h1>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon />
          <span className="hidden sm:inline">New Rental</span>
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Equipment</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Customer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Start Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">End Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {rentals.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{dataMaps.equipment.get(item.equipmentId)?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{dataMaps.customers.get(item.customerId)?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(item.startDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(item.endDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleOpenModal(item)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100"><PencilIcon /></button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100"><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingRental ? "Edit Rental" : "Create New Rental"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="equipmentId" className="block text-sm font-medium text-slate-700">Equipment</label>
            <select name="equipmentId" id="equipmentId" value={formData.equipmentId} onChange={handleInputChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
              <option value="" disabled>Select Equipment</option>
              {editingRental && <option value={editingRental.equipmentId}>{dataMaps.equipment.get(editingRental.equipmentId)?.name}</option>}
              {availableEquipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.serialNumber})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="customerId" className="block text-sm font-medium text-slate-700">Customer</label>
            <select name="customerId" id="customerId" value={formData.customerId} onChange={handleInputChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
              <option value="" disabled>Select Customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-slate-700">Start Date</label>
                <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
              </div>
              <div>
                <label htmlFor="endDate" className="block text-sm font-medium text-slate-700">End Date</label>
                <input type="date" name="endDate" id="endDate" value={formData.endDate} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
              </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="dailyRate" className="block text-sm font-medium text-slate-700">Daily Rate ($)</label>
              <input type="number" name="dailyRate" id="dailyRate" value={formData.dailyRate} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-700">Status</label>
              <select id="status" name="status" value={formData.status} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md">
                <option value="Upcoming">Upcoming</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md shadow-sm hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">Cancel</button>
            <button type="submit" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">Save Rental</button>
          </div>
        </form>
      </Modal>
    </>
  );
};
