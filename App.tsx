
import React, { useState, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Equipment, Customer, Driver, Rental, Trip, Invoice, Supplier, SupplierRental } from './types';
import { DashboardView } from './views/DashboardView';
import { FleetView } from './views/FleetView';
import { RentalsView } from './views/RentalsView';
import { TripsView } from './views/TripsView';
import { InvoicesView } from './views/InvoicesView';
import { SuppliersView } from './views/SuppliersView';
import { CustomersView } from './views/CustomersView';
import { DriversView } from './views/DriversView';
import { DashboardIcon, FleetIcon, RentalsIcon, TripsIcon, InvoicesIcon, SuppliersIcon, UserGroupIcon, TruckIcon, MenuIcon } from './components/icons';

type View = 'dashboard' | 'fleet' | 'rentals' | 'trips' | 'invoices' | 'suppliers' | 'customers' | 'drivers';

const initialData = {
    equipment: [
        { id: 'eq1', name: 'Excavator CAT 320', type: 'Heavy Machinery', serialNumber: 'CAT320-001', status: 'Available', purchaseDate: '2022-01-15' },
        { id: 'eq2', name: 'Bulldozer Komatsu D65', type: 'Heavy Machinery', serialNumber: 'KOMD65-005', status: 'Rented', purchaseDate: '2021-11-20' },
        { id: 'eq3', name: 'Scissor Lift JLG 1930ES', type: 'Aerial Lift', serialNumber: 'JLG1930-010', status: 'Maintenance', purchaseDate: '2022-03-10' },
    ],
    customers: [
        { id: 'c1', name: 'ConstructCo', email: 'contact@constructco.com', contactNumber: '555-1234' },
        { id: 'c2', name: 'BuildIt Wright', email: 'office@builditwright.com', contactNumber: '555-5678' },
    ],
    drivers: [
        { id: 'd1', name: 'John Doe', licenseNumber: 'DL12345', contactNumber: '555-0011' },
        { id: 'd2', name: 'Jane Smith', licenseNumber: 'DL67890', contactNumber: '555-0022' },
    ],
    rentals: [
        { id: 'r1', customerId: 'c2', equipmentId: 'eq2', startDate: '2023-10-01', endDate: '2023-10-31', status: 'Active', dailyRate: 250 },
        { id: 'r2', customerId: 'c1', equipmentId: 'eq1', startDate: '2023-09-15', endDate: '2023-09-30', status: 'Completed', dailyRate: 300 },
    ],
    trips: [
        { id: 't1', driverId: 'd1', equipmentId: 'eq2', rentalId: 'r1', startLocation: 'Main Yard', endLocation: 'West-Side Construction Site', startDate: '2023-10-01', endDate: '2023-10-01', notes: 'Deliver to site manager.' },
    ],
    invoices: [
        { id: 'inv1', rentalId: 'r2', customerId: 'c1', amount: 4800, issueDate: '2023-10-01', dueDate: '2023-10-31', status: 'Paid' },
        { id: 'inv2', rentalId: 'r1', customerId: 'c2', amount: 7750, issueDate: '2023-10-02', dueDate: '2023-11-01', status: 'Sent' },
    ],
    suppliers: [
        { id: 's1', name: 'Heavy Parts Inc.', contactPerson: 'Tom', contactNumber: '555-4321', email: 'sales@heavyparts.com' },
    ],
    supplierRentals: [
        { id: 'sr1', supplierId: 's1', equipmentDescription: 'Specialized Drill Bit', startDate: '2023-09-20', endDate: '2023-09-25', cost: 1200, paymentStatus: 'Paid' },
    ]
};

const App: React.FC = () => {
  const [activeView, setActiveView] = useLocalStorage<View>('activeView', 'dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [equipment, setEquipment] = useLocalStorage<Equipment[]>('equipment', initialData.equipment);
  const [customers, setCustomers] = useLocalStorage<Customer[]>('customers', initialData.customers);
  const [drivers, setDrivers] = useLocalStorage<Driver[]>('drivers', initialData.drivers);
  const [rentals, setRentals] = useLocalStorage<Rental[]>('rentals', initialData.rentals);
  const [trips, setTrips] = useLocalStorage<Trip[]>('trips', initialData.trips);
  const [invoices, setInvoices] = useLocalStorage<Invoice[]>('invoices', initialData.invoices);
  const [suppliers, setSuppliers] = useLocalStorage<Supplier[]>('suppliers', initialData.suppliers);
  const [supplierRentals, setSupplierRentals] = useLocalStorage<SupplierRental[]>('supplierRentals', initialData.supplierRentals);

  // Memoize maps for performance
  const dataMaps = useMemo(() => ({
    equipment: new Map(equipment.map(e => [e.id, e])),
    customers: new Map(customers.map(c => [c.id, c])),
    drivers: new Map(drivers.map(d => [d.id, d])),
    rentals: new Map(rentals.map(r => [r.id, r])),
    suppliers: new Map(suppliers.map(s => [s.id, s])),
  }), [equipment, customers, drivers, rentals, suppliers]);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView equipment={equipment} rentals={rentals} trips={trips} invoices={invoices} supplierRentals={supplierRentals} />;
      case 'fleet': return <FleetView equipment={equipment} setEquipment={setEquipment} />;
      case 'rentals': return <RentalsView rentals={rentals} setRentals={setRentals} customers={customers} equipment={equipment} dataMaps={dataMaps} />;
      case 'trips': return <TripsView trips={trips} setTrips={setTrips} rentals={rentals} drivers={drivers} equipment={equipment} dataMaps={dataMaps} />;
      case 'invoices': return <InvoicesView invoices={invoices} setInvoices={setInvoices} dataMaps={dataMaps} />;
      case 'suppliers': return <SuppliersView suppliers={suppliers} setSuppliers={setSuppliers} supplierRentals={supplierRentals} setSupplierRentals={setSupplierRentals} />;
      case 'customers': return <CustomersView customers={customers} setCustomers={setCustomers} />;
      case 'drivers': return <DriversView drivers={drivers} setDrivers={setDrivers} />;
      default: return <DashboardView equipment={equipment} rentals={rentals} trips={trips} invoices={invoices} supplierRentals={supplierRentals}/>;
    }
  };

  const NavItem: React.FC<{ view: View; icon: React.ReactNode; label: string }> = ({ view, icon, label }) => (
    <li>
      <button
        onClick={() => { setActiveView(view); setIsSidebarOpen(false); }}
        className={`w-full flex items-center p-2 text-base font-normal rounded-lg group ${
          activeView === view
            ? 'bg-primary-100 text-primary-700'
            : 'text-slate-600 hover:bg-slate-100'
        }`}
      >
        {icon}
        <span className="ml-3">{label}</span>
      </button>
    </li>
  );
  
  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-200 ease-in-out`}>
        <div className="p-4">
          <h1 className="text-2xl font-bold text-primary-600">FleetFlow</h1>
        </div>
        <nav className="px-4 py-2">
          <ul className="space-y-2">
            <NavItem view="dashboard" icon={<DashboardIcon />} label="Dashboard" />
            <NavItem view="fleet" icon={<FleetIcon />} label="Fleet" />
            <NavItem view="rentals" icon={<RentalsIcon />} label="Rentals" />
            <NavItem view="trips" icon={<TripsIcon />} label="Trips" />
            <NavItem view="invoices" icon={<InvoicesIcon />} label="Invoices" />
            <NavItem view="suppliers" icon={<SuppliersIcon />} label="Suppliers" />
            <NavItem view="customers" icon={<UserGroupIcon />} label="Customers" />
            <NavItem view="drivers" icon={<TruckIcon />} label="Drivers" />
          </ul>
        </nav>
      </aside>

       {/* Main Content */}
       <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white shadow-md md:hidden">
          <h1 className="text-xl font-bold text-primary-600">FleetFlow</h1>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-500">
            <MenuIcon />
          </button>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 lg:p-8">
            {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;
