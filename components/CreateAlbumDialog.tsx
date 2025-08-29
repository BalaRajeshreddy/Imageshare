import React, { useState } from 'react';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from './Dialog';
import {
  Form,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
  useForm,
} from './Form';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Button } from './Button';
import { Spinner } from './Spinner';
import { useCreateAlbum } from '../helpers/useAlbums';
import { schema as createAlbumSchema } from '../endpoints/albums_POST.schema';

interface CreateAlbumDialogProps {
  children: React.ReactNode;
}

export const CreateAlbumDialog: React.FC<CreateAlbumDialogProps> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const createAlbumMutation = useCreateAlbum();

  const form = useForm({
    schema: createAlbumSchema,
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof createAlbumSchema>) => {
    await createAlbumMutation.mutateAsync(values);
    if (!createAlbumMutation.isError) {
      form.setValues({ name: '', description: '' });
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Album</DialogTitle>
          <DialogDescription>
            Give your new album a name and an optional description.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormItem name="name">
              <FormLabel>Album Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., Q3 Team Offsite"
                  value={form.values.name}
                  onChange={(e) =>
                    form.setValues((prev) => ({ ...prev, name: e.target.value }))
                  }
                  disabled={createAlbumMutation.isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            <FormItem name="description">
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="A short description of the album's contents."
                  value={form.values.description}
                  onChange={(e) =>
                    form.setValues((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  disabled={createAlbumMutation.isPending}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={createAlbumMutation.isPending}
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={createAlbumMutation.isPending}>
                {createAlbumMutation.isPending ? (
                  <>
                    <Spinner size="sm" />
                    Creating...
                  </>
                ) : (
                  'Create Album'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};