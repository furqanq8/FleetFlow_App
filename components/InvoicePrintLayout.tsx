
import React from 'react';
import type { Invoice, Customer, Rental, Equipment } from '../types';

interface InvoicePrintLayoutProps {
  invoice: Invoice;
  dataMaps: {
    customers: Map<string, Customer>;
    rentals: Map<string, Rental>;
    equipment: Map<string, Equipment>;
  };
}

export const InvoicePrintLayout: React.FC<InvoicePrintLayoutProps> = ({ invoice, dataMaps }) => {
  const customer = dataMaps.customers.get(invoice.customerId);
  const rental = dataMaps.rentals.get(invoice.rentalId);
  const equipment = rental ? dataMaps.equipment.get(rental.equipmentId) : null;

  const handlePrint = () => {
    window.print();
  };
  
  return (
    <div className="bg-white text-slate-800 printable-area">
      <div className="p-8">
        <header className="flex justify-between items-start pb-4 border-b">
          <div>
            <h1 className="text-3xl font-bold text-primary-600">INVOICE</h1>
            <p className="text-slate-500">Invoice #{invoice.id}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-semibold">FleetFlow Inc.</h2>
            <p className="text-sm text-slate-500">123 Main Street, Anytown, USA</p>
          </div>
        </header>
        
        <section className="grid grid-cols-2 gap-8 my-8">
          <div>
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Bill To</h3>
            <p className="font-bold">{customer?.name}</p>
            <p className="text-slate-600">{customer?.email}</p>
            <p className="text-slate-600">{customer?.contactNumber}</p>
          </div>
          <div className="text-right">
            <div className="grid grid-cols-2">
              <span className="font-semibold">Issue Date:</span>
              <span>{new Date(invoice.issueDate).toLocaleDateString()}</span>
            </div>
             <div className="grid grid-cols-2">
              <span className="font-semibold">Due Date:</span>
              <span>{new Date(invoice.dueDate).toLocaleDateString()}</span>
            </div>
             <div className="grid grid-cols-2 mt-2">
              <span className="font-bold text-lg">Amount Due:</span>
              <span className="font-bold text-lg">${invoice.amount.toLocaleString()}</span>
            </div>
          </div>
        </section>
        
        <section>
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 border-b pb-2">Description</h3>
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="py-2">Item</th>
                <th className="py-2">Dates</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-4">
                  <p className="font-semibold">{equipment?.name || 'Rental Service'}</p>
                  <p className="text-sm text-slate-500">{equipment?.serialNumber}</p>
                </td>
                <td className="py-4 text-sm text-slate-600">
                  {rental ? `${new Date(rental.startDate).toLocaleDateString()} - ${new Date(rental.endDate).toLocaleDateString()}` : 'N/A'}
                </td>
                <td className="py-4 text-right">${invoice.amount.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <footer className="mt-8 pt-4 border-t text-center text-sm text-slate-500">
          <p>Thank you for your business!</p>
          <p>Please make payment to the account details provided separately.</p>
        </footer>
      </div>
      <div className="p-4 bg-slate-50 text-right no-print">
         <button onClick={handlePrint} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Print Invoice</button>
      </div>
    </div>
  );
};
