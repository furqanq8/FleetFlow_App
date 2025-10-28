import React, { useState } from 'react';
import type { Trip, Driver, Equipment, Rental } from '../types';
import { generateTripSummary } from '../services/geminiService';
import { SparklesIcon, PlusIcon, PencilIcon, TrashIcon } from '../components/icons';
import { Modal } from '../components/Modal';

interface TripsViewProps {
  trips: Trip[];
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  rentals: Rental[];
  drivers: Driver[];
  equipment: Equipment[];
  dataMaps: {
      drivers: Map<string, Driver>;
      equipment: Map<string, Equipment>;
  };
}

const emptyTripForm: Omit<Trip, 'id'> = {
    driverId: '',
    equipmentId: '',
    rentalId: '',
    startLocation: '',
    endLocation: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    notes: '',
};

export const TripsView: React.FC<TripsViewProps> = ({ trips, setTrips, rentals, drivers, equipment, dataMaps }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [formData, setFormData] = useState<Omit<Trip, 'id'>>(emptyTripForm);

  // Filter for equipment that is part of an active rental
  const rentedEquipment = equipment.filter(e => e.status === 'Rented');

  const handleOpenFormModal = (item: Trip | null = null) => {
    if (item) {
        setEditingTrip(item);
        setFormData(item);
    } else {
        setEditingTrip(null);
        setFormData(emptyTripForm);
    }
    setIsFormModalOpen(true);
  };
  
  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    setEditingTrip(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTrip) {
      setTrips(prev => prev.map(t => t.id === editingTrip.id ? { ...editingTrip, ...formData } : t));
    } else {
      setTrips(prev => [{ id: `t${Date.now()}`, ...formData }, ...prev]);
    }
    handleCloseFormModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
        setTrips(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleGenerateSummary = async (trip: Trip) => {
    setIsLoading(true);
    setSummary('');
    setIsSummaryModalOpen(true);
    const driverName = dataMaps.drivers.get(trip.driverId)?.name || 'Unknown Driver';
    const equipmentName = dataMaps.equipment.get(trip.equipmentId)?.name || 'Unknown Equipment';
    const result = await generateTripSummary(trip, driverName, equipmentName);
    setSummary(result);
    setIsLoading(false);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Driver Trips</h1>
        <button
          onClick={() => handleOpenFormModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
        >
          <PlusIcon />
          <span className="hidden sm:inline">Add Trip</span>
        </button>
      </div>
      
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Driver</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Equipment</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">From</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">To</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {trips.map((trip) => (
              <tr key={trip.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{dataMaps.drivers.get(trip.driverId)?.name || 'Unknown'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{dataMaps.equipment.get(trip.equipmentId)?.name || 'Unknown'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{trip.startLocation}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{trip.endLocation}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(trip.startDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleGenerateSummary(trip)} className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-900" disabled={isLoading}>
                      <SparklesIcon /> AI Summary
                    </button>
                    <button onClick={() => handleOpenFormModal(trip)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100">
                        <PencilIcon />
                    </button>
                    <button onClick={() => handleDelete(trip.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100">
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
        {trips.map(trip => (
          <div key={trip.id} className="bg-white rounded-lg shadow-md p-4">
            <div className="flex justify-between items-start">
              <div>
                  <p className="font-bold text-slate-800">{dataMaps.equipment.get(trip.equipmentId)?.name || 'Unknown'}</p>
                  <p className="text-sm text-slate-500">Driver: {dataMaps.drivers.get(trip.driverId)?.name || 'Unknown'}</p>
              </div>
              <p className="text-sm text-slate-600">{new Date(trip.startDate).toLocaleDateString()}</p>
            </div>
             <div className="mt-4 border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">From</span>
                    <span className="text-slate-700">{trip.startLocation}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">To</span>
                    <span className="text-slate-700">{trip.endLocation}</span>
                </div>
            </div>
            <div className="flex items-center justify-between gap-2 mt-4 pt-2 border-t">
              <button onClick={() => handleGenerateSummary(trip)} className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-900" disabled={isLoading}>
                  <SparklesIcon /> AI Summary
              </button>
              <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenFormModal(trip)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100">
                      <PencilIcon />
                  </button>
                  <button onClick={() => handleDelete(trip.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100">
                      <TrashIcon />
                  </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isSummaryModalOpen} onClose={() => setIsSummaryModalOpen(false)} title="AI-Generated Trip Summary">
          {isLoading && <div className="text-center p-8">Generating summary...</div>}
          {summary && <div className="text-slate-700 whitespace-pre-wrap p-4 bg-slate-50 rounded-md">{summary}</div>}
      </Modal>

      <Modal isOpen={isFormModalOpen} onClose={handleCloseFormModal} title={editingTrip ? 'Edit Trip' : 'Add New Trip'}>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="driverId" className="block text-sm font-medium text-slate-700">Driver</label>
                    <select name="driverId" id="driverId" value={formData.driverId} onChange={handleInputChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                        <option value="" disabled>Select Driver</option>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="equipmentId" className="block text-sm font-medium text-slate-700">Equipment</label>
                    <select name="equipmentId" id="equipmentId" value={formData.equipmentId} onChange={handleInputChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                        <option value="" disabled>Select Rented Equipment</option>
                        {rentedEquipment.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="rentalId" className="block text-sm font-medium text-slate-700">Associated Rental</label>
                    <select name="rentalId" id="rentalId" value={formData.rentalId} onChange={handleInputChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                        <option value="" disabled>Select Rental</option>
                        {rentals.filter(r => r.status === 'Active').map(r => <option key={r.id} value={r.id}>{`Rental ${r.id} - ${dataMaps.equipment.get(r.equipmentId)?.name}`}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-slate-700">Trip Date</label>
                    <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md"/>
                </div>
                 <div>
                    <label htmlFor="startLocation" className="block text-sm font-medium text-slate-700">Start Location</label>
                    <input type="text" name="startLocation" id="startLocation" value={formData.startLocation} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md"/>
                </div>
                 <div>
                    <label htmlFor="endLocation" className="block text-sm font-medium text-slate-700">End Location</label>
                    <input type="text" name="endLocation" id="endLocation" value={formData.endLocation} onChange={handleInputChange} required className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md"/>
                </div>
            </div>
             <div>
                <label htmlFor="notes" className="block text-sm font-medium text-slate-700">Notes</label>
                <textarea name="notes" id="notes" value={formData.notes} onChange={handleInputChange} rows={3} className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 rounded-md"></textarea>
            </div>
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={handleCloseFormModal} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md shadow-sm hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">Cancel</button>
                <button type="submit" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">Save Trip</button>
            </div>
        </form>
      </Modal>
    </>
  );
};