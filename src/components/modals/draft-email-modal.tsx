'use client';

import { useState, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Clipboard, Edit3, Loader2 } from 'lucide-react';
import { Input } from '../ui/input';
import { mockDraftEmail } from '@/lib/mock-data';
import type { Supplier } from '@/lib/types';


const formSchema = z.object({
  desiredAttributes: z.string().min(3, 'Please specify desired attributes.'),
});


type DraftEmailModalProps = {
  isOpen: boolean;
  onClose: () => void;
  supplier: Supplier;
  productDescription: string;
};

export default function DraftEmailModal({
  isOpen,
  onClose,
  supplier,
  productDescription,
}: DraftEmailModalProps) {
  const [isDrafting, startDrafting] = useTransition();
  const [emailDraft, setEmailDraft] = useState('');
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { desiredAttributes: '' },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setEmailDraft('');
    startDrafting(async () => {
      const result = await mockDraftEmail({
        productDescription,
        desiredAttributes: values.desiredAttributes,
        supplierName: supplier.company || 'Valued Supplier',
      });

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error drafting email',
          description: result.error,
        });
      } else {
        setEmailDraft(result.data?.emailDraft || 'Could not generate email draft.');
      }
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(emailDraft);
    toast({ title: 'Email draft copied to clipboard!' });
  };
  
  const handleClose = () => {
    form.reset();
    setEmailDraft('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Edit3 className="h-6 w-6 text-primary" />
            Draft Inquiry Email
          </DialogTitle>
          <DialogDescription>
            Generate a professional inquiry email to {supplier.company || 'this supplier'}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="desiredAttributes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Desired Attributes</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., price range, quality standards, delivery options"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isDrafting}>
              {isDrafting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Drafting...
                </>
              ) : (
                'Generate Draft'
              )}
            </Button>
          </form>
        </Form>
        {emailDraft && (
          <div className="mt-4 space-y-4">
            <div className="relative">
              <Textarea value={emailDraft} readOnly className="h-64 bg-muted/50" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2"
                onClick={copyToClipboard}
              >
                <Clipboard className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
