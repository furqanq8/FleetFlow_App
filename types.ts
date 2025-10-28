
export interface Equipment {
  id: string;
  name: string;
  type: string;
  serialNumber: string;
  status: 'Available' | 'Rented' | 'Maintenance';
  purchaseDate: string; // YYYY-MM-DD
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  contactNumber: string;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  contactNumber: string;
}

export interface Rental {
  id: string;
  customerId: string;
  equipmentId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'Active' | 'Completed' | 'Upcoming';
  dailyRate: number;
}

export interface Trip {
  id: string;
  driverId: string;
  equipmentId: string;
  rentalId: string; // Associated rental for delivery/pickup
  startLocation: string;
  endLocation: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  notes: string;
}

export interface Invoice {
  id: string;
  rentalId: string;
  customerId: string;
  amount: number;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue';
}

export interface Supplier {
    id: string;
    name: string;
    contactPerson: string;
    contactNumber: string;
    email: string;
}

export interface SupplierRental {
    id: string;
    supplierId: string;
    equipmentDescription: string;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    cost: number;
    paymentStatus: 'Pending' | 'Paid';
}
