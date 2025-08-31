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
  DialogFooter,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Package, Send } from 'lucide-react';
import { handleEstimateCost } from '@/app/actions';

const formSchema = z.object({
  destination: z.string().min(2, 'Please enter a valid destination.'),
});

type DeliveryCostModalProps = {
  isOpen: boolean;
  onClose: () => void;
  productDescription: string;
};

export default function DeliveryCostModal({
  isOpen,
  onClose,
  productDescription,
}: DeliveryCostModalProps) {
  const [isEstimating, startEstimating] = useTransition();
  const [estimation, setEstimation] = useState<{ cost: string; currency: string } | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { destination: '' },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setEstimation(null);
    startEstimating(async () => {
      const result = await handleEstimateCost(productDescription, values.destination);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Error estimating cost',
          description: result.error,
        });
      } else if (result.data) {
        setEstimation({
          cost: result.data.estimatedCost,
          currency: result.data.currency,
        });
      }
    });
  };
  
  const handleClose = () => {
    form.reset();
    setEstimation(null);
    onClose();
  };


  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            Estimate Delivery Cost
          </DialogTitle>
          <DialogDescription>
            Enter a destination to get an AI-powered delivery cost estimate.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Singapore" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isEstimating}>
                {isEstimating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Estimating...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Estimate
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
        {estimation && (
          <div className="mt-4 rounded-lg border bg-accent/30 p-4 text-center">
            <p className="text-sm text-muted-foreground">Estimated Cost</p>
            <p className="text-3xl font-bold text-primary">
              {estimation.cost} <span className="text-xl font-medium">{estimation.currency}</span>
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
