'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Search } from 'lucide-react';

const formSchema = z.object({
  productDescription: z.string().min(10, 'Please enter a more detailed description (at least 10 characters).'),
});

type SupplierSearchFormProps = {
  onSearch: (description: string) => void;
  isSearching: boolean;
};

export default function SupplierSearchForm({ onSearch, isSearching }: SupplierSearchFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productDescription: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onSearch(values.productDescription);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="productDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg">Product Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g., 'Marine diesel engine spare part, specifically a fuel injector for a Yanmar 4LHA-STP engine...'"
                  className="min-h-[120px] text-base"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSearching} size="lg" className="w-full sm:w-auto">
          {isSearching ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Find Suppliers
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
