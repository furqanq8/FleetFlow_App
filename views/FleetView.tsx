import React, { useState } from 'react';
import type { Equipment } from '../types';
import { Modal } from '../components/Modal';
import { PlusIcon, PencilIcon, TrashIcon } from '../components/icons';

interface FleetViewProps {
  equipment: Equipment[];
  setEquipment: React.Dispatch<React.SetStateAction<Equipment[]>>;
}

const statusColor = (status: Equipment['status']) => {
    switch(status) {
        case 'Available': return 'bg-green-100 text-green-800';
        case 'Rented': return 'bg-blue-100 text-blue-800';
        case 'Maintenance': return 'bg-yellow-100 text-yellow-800';
    }
};

const emptyEquipment: Omit<Equipment, 'id'> = {
  name: '',
  type: '',
  serialNumber: '',
  status: 'Available',
  purchaseDate: new Date().toISOString().split('T')[0],
};

export const FleetView: React.FC<FleetViewProps> = ({ equipment, setEquipment }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState<Omit<Equipment, 'id'>>(emptyEquipment);

  const handleOpenModal = (item: Equipment | null = null) => {
    if (item) {
      setEditingEquipment(item);
      setFormData(item);
    } else {
      setEditingEquipment(null);
      setFormData(emptyEquipment);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEquipment(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type || !formData.purchaseDate || !formData.serialNumber) {
      alert('Please fill out all fields.');
      return;
    }
    
    if (editingEquipment) {
      // Update existing
      setEquipment(prev => prev.map(item => item.id === editingEquipment.id ? { ...editingEquipment, ...formData } : item));
    } else {
      // Add new
      const newEquipment: Equipment = {
        id: `eq${Date.now()}`,
        ...formData,
      };
      setEquipment(prev => [...prev, newEquipment]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this equipment?')) {
      setEquipment(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">My Equipment Fleet</h1>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon />
          <span className="hidden sm:inline">Add Equipment</span>
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Serial Number</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Purchase Date</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {equipment.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.serialNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(item.purchaseDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleOpenModal(item)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100">
                      <PencilIcon />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100">
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {equipment.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="text-sm text-slate-500">{item.serialNumber}</p>
                    </div>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(item.status)}`}>
                        {item.status}
                    </span>
                </div>
                <div className="mt-4 border-t pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-500 font-medium">Type</span>
                        <span className="text-slate-700 text-right">{item.type}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-500 font-medium">Purchase Date</span>
                        <span className="text-slate-700">{new Date(item.purchaseDate).toLocaleDateString()}</span>
                    </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-4 pt-2 border-t">
                    <button onClick={() => handleOpenModal(item)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100">
                      <PencilIcon />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100">
                      <TrashIcon />
                    </button>
                </div>
            </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingEquipment ? "Edit Equipment" : "Add New Equipment"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Equipment Name</label>
            <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-slate-700">Equipment Type</label>
            <input type="text" name="type" id="type" value={formData.type} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
           <div>
            <label htmlFor="serialNumber" className="block text-sm font-medium text-slate-700">Serial Number</label>
            <input type="text" name="serialNumber" id="serialNumber" value={formData.serialNumber} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="purchaseDate" className="block text-sm font-medium text-slate-700">Purchase Date</label>
            <input type="date" name="purchaseDate" id="purchaseDate" value={formData.purchaseDate} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700">Status</label>
            <select id="status" name="status" value={formData.status} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md">
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md shadow-sm hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">Cancel</button>
            <button type="submit" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">Save Equipment</button>
          </div>
        </form>
      </Modal>
    </>
  );
};