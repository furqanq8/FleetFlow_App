
import React, { useState } from 'react';
import type { Invoice, Customer, Rental, Equipment } from '../types';
import { Modal } from '../components/Modal';
import { InvoicePrintLayout } from '../components/InvoicePrintLayout';
import { PencilIcon, TrashIcon, PrinterIcon } from '../components/icons';

interface InvoicesViewProps {
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  dataMaps: {
    customers: Map<string, Customer>;
    rentals: Map<string, Rental>;
    equipment: Map<string, Equipment>;
  };
}

const statusColor = (status: Invoice['status']) => {
    switch(status) {
        case 'Paid': return 'bg-green-100 text-green-800';
        case 'Sent': return 'bg-blue-100 text-blue-800';
        case 'Overdue': return 'bg-red-100 text-red-800';
        case 'Draft': return 'bg-slate-100 text-slate-800';
    }
};

export const InvoicesView: React.FC<InvoicesViewProps> = ({ invoices, setInvoices, dataMaps }) => {
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [invoiceToPrint, setInvoiceToPrint] = useState<Invoice | null>(null);

  const handleOpenEditModal = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsEditModalOpen(true);
  };
  
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingInvoice(null);
  };
  
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!editingInvoice) return;
    const newStatus = e.target.value as Invoice['status'];
    setEditingInvoice(prev => prev ? {...prev, status: newStatus} : null);
  };

  const handleUpdateStatus = () => {
    if (!editingInvoice) return;
    setInvoices(prev => prev.map(inv => inv.id === editingInvoice.id ? editingInvoice : inv));
    handleCloseEditModal();
  };
  
  const handleDelete = (id: string) => {
    if(window.confirm('Are you sure you want to delete this invoice?')) {
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    }
  };
  
  const handlePrint = (invoice: Invoice) => {
    setInvoiceToPrint(invoice);
    setIsPrintModalOpen(true);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Invoices</h1>
      </div>
      
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Invoice ID</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Customer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{invoice.id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{dataMaps.customers.get(invoice.customerId)?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${invoice.amount.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handlePrint(invoice)} className="text-slate-500 hover:text-slate-800 p-1 rounded-md hover:bg-slate-100"><PrinterIcon /></button>
                    <button onClick={() => handleOpenEditModal(invoice)} className="text-primary-600 hover:text-primary-900 p-1 rounded-md hover:bg-primary-100"><PencilIcon /></button>
                    <button onClick={() => handleDelete(invoice.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-red-100"><TrashIcon /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isEditModalOpen} onClose={handleCloseEditModal} title={`Update Invoice #${editingInvoice?.id}`}>
        <div className="space-y-4">
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700">Invoice Status</label>
            <select id="status" name="status" value={editingInvoice?.status || ''} onChange={handleStatusChange} required className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
            </select>
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={handleCloseEditModal} className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-md shadow-sm hover:bg-slate-200">Cancel</button>
            <button type="button" onClick={handleUpdateStatus} className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Update Status</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} title={`Print Preview - Invoice #${invoiceToPrint?.id}`}>
        {invoiceToPrint && <InvoicePrintLayout invoice={invoiceToPrint} dataMaps={dataMaps} />}
      </Modal>
    </>
  );
};
