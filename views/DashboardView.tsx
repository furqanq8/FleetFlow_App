
import React from 'react';
import type { Equipment, Rental, Trip, Invoice, SupplierRental } from '../types';

interface DashboardViewProps {
  equipment: Equipment[];
  rentals: Rental[];
  trips: Trip[];
  invoices: Invoice[];
  supplierRentals: SupplierRental[];
}

const StatCard: React.FC<{ title: string; value: string | number; description: string }> = ({ title, value, description }) => (
    <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <p className="text-3xl font-bold text-slate-800 mt-2">{value}</p>
        <p className="text-sm text-slate-400 mt-1">{description}</p>
    </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({ equipment, rentals, trips, invoices, supplierRentals }) => {
  const availableEquipment = equipment.filter(e => e.status === 'Available').length;
  const rentedEquipment = equipment.filter(e => e.status === 'Rented').length;
  const activeRentals = rentals.filter(r => r.status === 'Active').length;
  const activeTrips = trips.filter(t => new Date(t.endDate) >= new Date()).length;
  const pendingInvoices = invoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').length;
  const pendingPayments = supplierRentals.filter(sr => sr.paymentStatus === 'Pending').length;
  
  const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.amount, 0);
  const totalSupplierCost = supplierRentals.filter(sr => sr.paymentStatus === 'Paid').reduce((sum, sr) => sum + sr.cost, 0);

  return (
    <div>
        <h1 className="text-3xl font-bold text-slate-800 mb-6">Dashboard Overview</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
                title="Available Equipment" 
                value={`${availableEquipment} / ${equipment.length}`} 
                description="Ready for rental" 
            />
            <StatCard 
                title="Active Rentals" 
                value={activeRentals}
                description="Equipment currently with customers" 
            />
            <StatCard 
                title="Ongoing Trips" 
                value={activeTrips}
                description="Drivers on the move" 
            />
            <StatCard 
                title="Pending Invoices" 
                value={pendingInvoices} 
                description="Awaiting customer payment" 
            />
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-slate-800 mb-4">Financial Summary</h2>
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-slate-600">Total Revenue (Paid)</span>
                        <span className="font-bold text-green-600 text-lg">${totalRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-600">Total Supplier Costs (Paid)</span>
                        <span className="font-bold text-red-600 text-lg">${totalSupplierCost.toLocaleString()}</span>
                    </div>
                    <hr/>
                    <div className="flex justify-between items-center">
                        <span className="text-slate-800 font-semibold">Net Profit</span>
                        <span className="font-bold text-blue-600 text-xl">${(totalRevenue - totalSupplierCost).toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between items-center pt-4">
                        <span className="text-slate-600">Pending Supplier Payments</span>
                        <span className="font-bold text-orange-500 text-lg">${pendingPayments > 0 ? supplierRentals.filter(sr => sr.paymentStatus === 'Pending').reduce((sum, sr) => sum + sr.cost, 0).toLocaleString() : '0'}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-slate-800 mb-4">Upcoming Rental Returns</h2>
                <ul className="space-y-2">
                    {rentals
                        .filter(r => r.status === 'Active')
                        .sort((a,b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())
                        .slice(0, 5)
                        .map(r => (
                        <li key={r.id} className="flex justify-between items-center text-sm p-2 rounded-md hover:bg-slate-50">
                            <span>{equipment.find(e=>e.id === r.equipmentId)?.name || 'Unknown Equipment'}</span>
                            <span className="font-medium text-slate-600">{new Date(r.endDate).toLocaleDateString()}</span>
                        </li>
                    ))}
                    {rentals.filter(r => r.status === 'Active').length === 0 && <p className="text-slate-500 text-sm">No active rentals.</p>}
                </ul>
            </div>
        </div>
    </div>
  );
};
