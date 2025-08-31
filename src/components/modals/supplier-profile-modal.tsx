'use client';

import { useEffect, useState, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Building, Globe } from 'lucide-react';
import { handleSummarizeProfile } from '@/app/actions';
import type { Supplier } from '@/lib/types';


type SupplierProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  supplier: Supplier;
};

export default function SupplierProfileModal({
  isOpen,
  onClose,
  supplier,
}: SupplierProfileModalProps) {
  const [isFetching, startFetching] = useTransition();
  const [summary, setSummary] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && supplier.company && supplier.website) {
      startFetching(async () => {
        const result = await handleSummarizeProfile(supplier.company!, supplier.website!);
        if (result.error) {
          toast({
            variant: 'destructive',
            title: 'Error generating profile',
            description: result.error,
          });
          setSummary('Could not load profile.');
        } else {
          setSummary(result.data?.summary || 'No summary available.');
        }
      });
    } else if (isOpen) {
        setSummary('Supplier website not available, cannot generate profile.');
    }
  }, [isOpen, supplier, toast]);

  const handleClose = () => {
    setSummary('');
    onClose();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Building className="h-6 w-6 text-primary" />
            Supplier Profile
          </DialogTitle>
          <DialogDescription>
            AI-generated summary for {supplier.company || 'this supplier'}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Globe className="h-4 w-4"/>
                <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">{supplier.website}</a>
            </div>
          {isFetching ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ) : (
            <p className="text-base leading-relaxed whitespace-pre-wrap">{summary}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
