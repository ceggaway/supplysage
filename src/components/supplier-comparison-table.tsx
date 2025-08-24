'use client';

import type { AggregateContactDetailsOutput } from '@/ai/flows/aggregate-contact-details';
import { MoreHorizontal, Building, Briefcase, Mail, Link as LinkIcon, Edit3 } from 'lucide-react';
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

type Supplier = AggregateContactDetailsOutput['contacts'][0];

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
            <TableHead className="w-[25%]">Company</TableHead>
            <TableHead className="w-[25%]">Contact</TableHead>
            <TableHead>Details</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers.map((supplier, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium">{supplier.company || 'N/A'}</TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span>{supplier.name}</span>
                  {supplier.title && (
                    <span className="text-sm text-muted-foreground">{supplier.title}</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-2">
                  {supplier.email && <Badge variant="secondary"><Mail className="mr-1 h-3 w-3" />Email</Badge>}
                  {supplier.website && <Badge variant="secondary"><LinkIcon className="mr-1 h-3 w-3" />Website</Badge>}
                  {supplier.linkedin && <Badge variant="secondary"><Briefcase className="mr-1 h-3 w-3" />LinkedIn</Badge>}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onAction('profile', supplier)}>
                      <Building className="mr-2 h-4 w-4" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onAction('cost', supplier)}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      Estimate Delivery
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onAction('email', supplier)}>
                      <Edit3 className="mr-2 h-4 w-4" />
                      Draft Inquiry Email
                    </DropdownMenuItem>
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
