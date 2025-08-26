
export type Supplier = {
    company: string;
    contactName: string;
    email: string;
    website?: string;
    linkedin?: string;
    phone?: string;
    offer: string;
    price: string;
    delivery: string;
    advantage: string;
};

export type Project = {
  id: string;
  name: string;
  lastActivity: string;
  starColor?: string | null;
};

