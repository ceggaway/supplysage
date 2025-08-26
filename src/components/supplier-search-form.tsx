'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Loader2, Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import React from 'react';

const regions = [
  { value: 'north-america', label: 'North America' },
  { value: 'south-america', label: 'South America' },
  { value: 'europe', label: 'Europe' },
  { value: 'asia', label: 'Asia' },
  { value: 'africa', label: 'Africa' },
  { value: 'oceania', label: 'Oceania' },
] as const;

const formSchema = z.object({
  goal: z.string().min(10, 'Please describe your goal/objective in at least 10 characters.'),
  productCode: z.string().optional(),
  regions: z.array(z.string()).optional(),
  certifications: z.string().optional(),
  remarks: z.string().optional(),
});

export type SearchFilters = z.infer<typeof formSchema>;

type SupplierSearchFormProps = {
  onSearch: (filters: SearchFilters) => void;
  isSearching: boolean;
};

export default function SupplierSearchForm({ onSearch, isSearching }: SupplierSearchFormProps) {
  const form = useForm<SearchFilters>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal: '',
      productCode: '',
      regions: [],
      certifications: '',
      remarks: '',
    },
  });

  function onSubmit(values: SearchFilters) {
    onSearch(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <FormField
            control={form.control}
            name="goal"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Goal / Objective</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="e.g., 'Source high-quality, cost-effective fuel injectors for Yanmar marine diesel engines...'"
                    className="min-h-[100px] text-base"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="productCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Code (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 4LHA-STP" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
            control={form.control}
            name="regions"
            render={({ field }) => (
            <FormItem className="flex flex-col">
                <FormLabel>Geographic Regions</FormLabel>
                <Popover>
                <PopoverTrigger asChild>
                    <FormControl>
                    <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                        "w-full justify-between",
                        !field.value?.length && "text-muted-foreground"
                        )}
                    >
                        <div className="flex gap-1 flex-wrap">
                        {field.value && field.value.length > 0 ? (
                            field.value.map((regionValue) => (
                                <Badge
                                    variant="secondary"
                                    key={regionValue}
                                    className="mr-1"
                                >
                                    {regions.find(r => r.value === regionValue)?.label}
                                </Badge>
                            ))
                        ) : (
                            "Select regions"
                        )}
                        </div>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                    </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                    <CommandInput placeholder="Search regions..." />
                    <CommandEmpty>No region found.</CommandEmpty>
                    <CommandList>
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
                                <Check
                                className={cn(
                                    "mr-2 h-4 w-4",
                                    isSelected ? "opacity-100" : "opacity-0"
                                )}
                                />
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
          name="certifications"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Certifications / Standards (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., ISO 9001, CE" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Special Remarks (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., 'Looking for suppliers who can provide bulk discounts and have a flexible return policy.'" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="md:col-span-2 flex justify-start">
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
        </div>
      </form>
    </Form>
  );
}
