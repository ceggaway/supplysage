'use client';

import { useEffect } from 'react';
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
import { Edit } from 'lucide-react';
import type { Project } from '@/lib/types';

const formSchema = z.object({
  projectName: z.string().min(3, 'Project name must be at least 3 characters.'),
});

type RenameProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newName: string) => void;
  project: Project | null;
};

export default function RenameProjectModal({ isOpen, onClose, onConfirm, project }: RenameProjectModalProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { projectName: '' },
  });
  
  useEffect(() => {
    if (project) {
      form.setValue('projectName', project.name);
    }
  }, [project, form]);


  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onConfirm(values.projectName);
    form.reset();
  };
  
  const handleClose = () => {
    form.reset();
    onClose();
  };

  if (!project) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline flex items-center gap-2">
            <Edit className="h-6 w-6 text-primary" />
            Rename Project
          </DialogTitle>
          <DialogDescription>
            Enter a new name for the project "{project.name}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="projectName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Project Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Q4 Engine Components" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
              <Button type="submit">Rename</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
