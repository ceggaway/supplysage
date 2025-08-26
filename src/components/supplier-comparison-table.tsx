'use client';

import { MoreHorizontal, Building, Mail, Link as LinkIcon, Edit3, Briefcase, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Supplier } from '@/lib/types';

type SupplierComparisonTableProps = {
  suppliers: Supplier[];
  onAction: (type: 'profile' | 'cost' | 'email', supplier: Supplier) => void;
};

export default function SupplierComparisonTable({ suppliers, onAction }: SupplierComparisonTableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[15%]">Company</TableHead>
            <TableHead className="w-[20%]">What they offer</TableHead>
            <TableHead className="w-[15%]">Price</TableHead>
            <TableHead className="w-[20%]">Delivery</TableHead>
            <TableHead className="w-[20%]">Competitive Advantage</TableHead>
            <TableHead className="text-right w-[10%]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map((supplier, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium">
                <div className="flex flex-col">
                    <span>{supplier.company || 'N/A'}</span>
                    <span className="text-sm text-muted-foreground">{supplier.contactName}</span>
                </div>
              </TableCell>
              <TableCell>{supplier.offer}</TableCell>
              <TableCell>{supplier.price}</TableCell>
              <TableCell>{supplier.delivery}</TableCell>
              <TableCell>{supplier.advantage}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onAction('profile', supplier)} disabled={!supplier.website}>
                      <Building className="mr-2 h-4 w-4" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onAction('cost', supplier)}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      Estimate Delivery
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onAction('email', supplier)}>
                      <Mail className="mr-2 h-4 w-4" />
                      Draft Inquiry Email
                    </DropdownMenuItem>
                    {supplier.linkedin && (
                         <DropdownMenuItem onClick={() => window.open(supplier.linkedin, '_blank')}>
                            <Briefcase className="mr-2 h-4 w-4" />
                            Contact on LinkedIn
                        </DropdownMenuItem>
                    )}
                     {supplier.phone && (
                        <DropdownMenuItem>
                            <Phone className="mr-2 h-4 w-4" />
                            Call ({supplier.phone})
                        </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
