'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Loader2, Search, PlusCircle, XCircle, CalendarIcon, ChevronsUpDown, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Separator } from './ui/separator';
import { format } from 'date-fns';
import { Label } from '@/components/ui/label';
import { regions, countries } from '@/lib/countries';

const allLocations = [...regions, ...countries];

const productSchema = z.object({
  name: z.string().min(3, "Product name is required."),
  productCode: z.string().optional(),
  brand: z.string().optional(),
  regions: z.array(z.string()).optional(),
  certifications: z.string().optional(),
  remarks: z.string().optional(),
});

const formSchema = z.object({
  goal: z.string().min(10, 'Please describe your goal in at least 10 characters.'),
  deadline: z.date().optional(),
  urgency: z.enum(['normal', 'on-hold', 'urgent']).default('normal'),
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
      urgency: 'normal',
      products: [{ name: '', productCode: '', brand: '', regions: [], certifications: '', remarks: '' }],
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
    append({ name: '', productCode: '', brand: '', regions: [], certifications: '', remarks: '' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          <FormField
            control={form.control}
            name="goal"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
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
           <FormField
            control={form.control}
            name="deadline"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Desired Lead Time / Deadline</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}
                      >
                        {field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="urgency"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Urgency</FormLabel>
                 <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center space-x-2"
                  >
                     <FormItem>
                      <FormControl>
                        <RadioGroupItem value="normal" id="urgency-normal" className="sr-only peer" />
                      </FormControl>
                      <Label 
                        htmlFor="urgency-normal" 
                        className="cursor-pointer rounded-md border-2 border-transparent bg-popover px-3 py-1.5 hover:border-green-500 peer-data-[state=checked]:bg-green-500 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-green-500 transition-colors"
                      >
                        Normal
                      </Label>
                    </FormItem>
                     <FormItem>
                      <FormControl>
                        <RadioGroupItem value="on-hold" id="urgency-on-hold" className="sr-only peer" />
                      </FormControl>
                      <Label 
                        htmlFor="urgency-on-hold" 
                        className="cursor-pointer rounded-md border-2 border-transparent bg-popover px-3 py-1.5 hover:border-gray-400 peer-data-[state=checked]:bg-gray-400 peer-data-[state=checked]:text-white peer-data-[state=checked]:border-gray-400 transition-colors"
                      >
                        Hold
                      </Label>
                    </FormItem>
                     <FormItem>
                      <FormControl>
                        <RadioGroupItem value="urgent" id="urgency-urgent" className="sr-only peer" />
                      </FormControl>
                      <Label 
                        htmlFor="urgency-urgent" 
                        className="cursor-pointer rounded-md border-2 border-transparent bg-popover px-3 py-1.5 hover:border-destructive peer-data-[state=checked]:bg-destructive peer-data-[state=checked]:text-destructive-foreground peer-data-[state=checked]:border-destructive transition-colors"
                      >
                        Urgent
                      </Label>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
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
                                <FormItem>
                                    <FormLabel>Product Name / Description</FormLabel>
                                    <FormControl><Input placeholder="e.g., Fuel Injectors" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`products.${index}.brand`}
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Brand (Optional)</FormLabel>
                                    <FormControl><Input placeholder="e.g., Yanmar, Bosch" {...field} /></FormControl>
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
                                    <FormLabel>Desired Country of Origin</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                className={cn("w-full justify-between bg-background h-auto min-h-10", !field.value?.length && "text-muted-foreground")}
                                            >
                                                <div className="flex gap-1 flex-wrap">
                                                {field.value && field.value.length > 0 ? (
                                                    field.value.map((val) => (
                                                        <Badge variant="secondary" key={val} className="mr-1">
                                                            {allLocations.find(l => l.value === val)?.label}
                                                        </Badge>
                                                    ))
                                                ) : ("Select regions or countries")}
                                                </div>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                            <Command>
                                            <CommandInput placeholder="Search location..." />
                                            <CommandList>
                                                <CommandEmpty>No location found.</CommandEmpty>
                                                <CommandGroup heading="Regions">
                                                {regions.map((region) => {
                                                    const isSelected = field.value?.includes(region.value);
                                                    return (
                                                    <CommandItem
                                                        key={region.value}
                                                        value={region.label}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter" || e.key === " ") {
                                                                e.preventDefault();
                                                                (e.target as HTMLDivElement).click();
                                                            }
                                                        }}
                                                        onSelect={() => {
                                                            const currentValues = field.value || [];
                                                            if (isSelected) {
                                                                field.onChange(currentValues.filter((v) => v !== region.value));
                                                            } else {
                                                                field.onChange([...currentValues, region.value]);
                                                            }
                                                        }}
                                                    >
                                                        <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                                                        {region.label}
                                                    </CommandItem>
                                                    );
                                                })}
                                                </CommandGroup>
                                                <CommandGroup heading="Countries">
                                                {countries.map((country) => {
                                                    const isSelected = field.value?.includes(country.value);
                                                    return (
                                                    <CommandItem
                                                        key={country.value}
                                                        value={country.label}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter" || e.key === " ") {
                                                                e.preventDefault();
                                                                (e.target as HTMLDivElement).click();
                                                            }
                                                        }}
                                                        onSelect={() => {
                                                            const currentValues = field.value || [];
                                                            if (isSelected) {
                                                                field.onChange(currentValues.filter((v) => v !== country.value));
                                                            } else {
                                                                field.onChange([...currentValues, country.value]);
                                                            }
                                                        }}
                                                    >
                                                        <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                                                        {country.label}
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
                                <FormItem className="md:col-span-2">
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
                                <FormItem className="md:col-span-2">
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
