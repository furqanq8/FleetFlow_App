import React, { useState } from 'react';
import type { Driver } from '../types';
import { Modal } from '../components/Modal';
import { PlusIcon, PencilIcon, TrashIcon } from '../components/icons';

interface DriversViewProps {
  drivers: Driver[];
  setDrivers: React.Dispatch<React.SetStateAction<Driver[]>>;
}

const emptyDriver: Omit<Driver, 'id'> = {
  name: '',
  licenseNumber: '',
  contactNumber: '',
};

export const DriversView: React.FC<DriversViewProps> = ({ drivers, setDrivers }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [formData, setFormData] = useState<Omit<Driver, 'id'>>(emptyDriver);

  const handleOpenModal = (item: Driver | null = null) => {
    if (item) {
      setEditingDriver(item);
      setFormData(item);
    } else {
      setEditingDriver(null);
      setFormData(emptyDriver);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDriver(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.licenseNumber) {
      alert('Please fill out all fields.');
      return;
    }
    
    if (editingDriver) {
      setDrivers(prev => prev.map(item => item.id === editingDriver.id ? { ...editingDriver, ...formData } : item));
    } else {
      const newDriver: Driver = {
        id: `d${Date.now()}`,
        ...formData,
      };
      setDrivers(prev => [...prev, newDriver]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this driver?')) {
      setDrivers(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Drivers</h1>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon />
          <span className="hidden sm:inline">Add Driver</span>
        </button>
      </div>
      
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">License Number</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Contact Number</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {drivers.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.licenseNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.contactNumber}</td>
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
        {drivers.map(item => (
          <div key={item.id} className="bg-white rounded-lg shadow-md p-4">
            <p className="font-bold text-slate-800">{item.name}</p>
            <div className="mt-2 pt-2 border-t text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">License #</span>
                <span className="text-slate-700">{item.licenseNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Contact</span>
                <span className="text-slate-700">{item.contactNumber}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-2 pt-2 border-t">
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

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingDriver ? "Edit Driver" : "Add New Driver"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Driver Name</label>
            <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="licenseNumber" className="block text-sm font-medium text-slate-700">License Number</label>
            <input type="text" name="licenseNumber" id="licenseNumber" value={formData.licenseNumber} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div>
            <label htmlFor="contactNumber" className="block text-sm font-medium text-slate-700">Contact Number</label>
            <input type="text" name="contactNumber" id="contactNumber" value={formData.contactNumber} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md" />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md shadow-sm hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">Cancel</button>
            <button type="submit" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">Save Driver</button>
          </div>
        </form>
      </Modal>
    </>
  );
};