import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAlbums,
} from "../endpoints/albums_GET.schema";
import {
  InputType as CreateAlbumInput,
  postAlbums as createAlbum,
} from "../endpoints/albums_POST.schema";
import {
  InputType as DeleteAlbumInput,
  postAlbumsDelete as deleteAlbum,
} from "../endpoints/albums/delete_POST.schema";
import { toast } from "sonner";

export const ALBUMS_QUERY_KEY = ["albums"] as const;

export const useAlbums = () => {
  return useQuery({
    queryKey: ALBUMS_QUERY_KEY,
    queryFn: () => getAlbums(),
  });
};

export const useCreateAlbum = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newAlbum: CreateAlbumInput) => createAlbum(newAlbum),
    onSuccess: () => {
      toast.success("Album created successfully!");
      queryClient.invalidateQueries({ queryKey: ALBUMS_QUERY_KEY });
    },
    onError: (error) => {
      toast.error(`Failed to create album: ${error.message}`);
    },
  });
};

export const useDeleteAlbum = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: DeleteAlbumInput) => deleteAlbum(vars),
    onSuccess: () => {
      toast.success("Album deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ALBUMS_QUERY_KEY });
    },
    onError: (error) => {
      toast.error(`Failed to delete album: ${error.message}`);
    },
  });
};