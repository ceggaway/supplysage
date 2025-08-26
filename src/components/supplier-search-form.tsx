'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Loader2, Search, PlusCircle, XCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import React from 'react';
import { Card, CardContent } from './ui/card';
import { Separator } from './ui/separator';

const regions = [
  { value: 'north-america', label: 'North America' },
  { value: 'south-america', label: 'South America' },
  { value: 'europe', label: 'Europe' },
  { value: 'asia', label: 'Asia' },
  { value: 'africa', label: 'Africa' },
  { value: 'oceania', label: 'Oceania' },
] as const;

const productSchema = z.object({
  name: z.string().min(3, "Product name is required."),
  productCode: z.string().optional(),
  regions: z.array(z.string()).optional(),
  certifications: z.string().optional(),
  remarks: z.string().optional(),
});

const formSchema = z.object({
  goal: z.string().min(10, 'Please describe your goal/objective in at least 10 characters.'),
  products: z.array(productSchema).min(1, "Please add at least one product."),
});

export type SearchPayload = z.infer<typeof formSchema>;

type SupplierSearchFormProps = {
  onSearch: (payload: SearchPayload) => void;
  isSearching: boolean;
};

export default function SupplierSearchForm({ onSearch, isSearching }: SupplierSearchFormProps) {
  const form = useForm<SearchPayload>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal: '',
      products: [{ name: '', productCode: '', regions: [], certifications: '', remarks: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'products',
  });

  function onSubmit(values: SearchPayload) {
    onSearch(values);
  }
  
  const addNewProduct = () => {
    append({ name: '', productCode: '', regions: [], certifications: '', remarks: '' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="goal"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-semibold">Overall Goal / Objective</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g., 'Source high-quality, cost-effective parts for a new line of marine engines...'"
                  className="min-h-[100px] text-base"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">Products to Source</h3>
            {fields.map((field, index) => (
                <Card key={field.id} className="bg-muted/30 p-4 relative">
                    <CardContent className="p-0">
                        {fields.length > 1 && (
                            <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => remove(index)}>
                                <XCircle className="text-muted-foreground" />
                            </Button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            <FormField
                                control={form.control}
                                name={`products.${index}.name`}
                                render={({ field }) => (
                                <FormItem className="md:col-span-2">
                                    <FormLabel>Product Name / Description</FormLabel>
                                    <FormControl><Input placeholder="e.g., Fuel Injectors" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`products.${index}.productCode`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Product Code (Optional)</FormLabel>
                                    <FormControl><Input placeholder="e.g., YM-4LHA-STP" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`products.${index}.regions`}
                                render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Geographic Regions</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                className={cn("w-full justify-between bg-background", !field.value?.length && "text-muted-foreground")}
                                            >
                                                <div className="flex gap-1 flex-wrap">
                                                {field.value && field.value.length > 0 ? (
                                                    field.value.map((regionValue) => (
                                                        <Badge variant="secondary" key={regionValue} className="mr-1">
                                                            {regions.find(r => r.value === regionValue)?.label}
                                                        </Badge>
                                                    ))
                                                ) : ("Select regions")}
                                                </div>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command>
                                            <CommandInput placeholder="Search regions..." />
                                            <CommandList>
                                                <CommandEmpty>No region found.</CommandEmpty>
                                                <CommandGroup>
                                                {regions.map((region) => {
                                                    const isSelected = field.value?.includes(region.value);
                                                    return (
                                                    <CommandItem
                                                        key={region.value}
                                                        onSelect={() => {
                                                            if (isSelected) {
                                                                field.onChange(field.value?.filter((v) => v !== region.value));
                                                            } else {
                                                                field.onChange([...(field.value || []), region.value]);
                                                            }
                                                        }}
                                                    >
                                                        <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                                                        {region.label}
                                                    </CommandItem>
                                                    );
                                                })}
                                                </CommandGroup>
                                            </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`products.${index}.certifications`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Certifications (Optional)</FormLabel>
                                    <FormControl><Input placeholder="e.g., ISO 9001, CE" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`products.${index}.remarks`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Special Remarks (Optional)</FormLabel>
                                    <FormControl><Input placeholder="e.g., Must be compatible with Item #1" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>

        <div className="flex items-center gap-4">
            <Button type="button" variant="outline" onClick={addNewProduct}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Another Product
            </Button>
        </div>
        
        <Separator />

        <div className="flex justify-start">
          <Button type="submit" disabled={isSearching} size="lg" className="w-full sm:w-auto">
            {isSearching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Finding Suppliers...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Find Suppliers
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
