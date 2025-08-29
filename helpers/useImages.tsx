import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getImages,
  InputType as GetImagesInput,
} from "../endpoints/images_GET.schema";
import {
  postImages,
  InputType as UploadImageInput,
} from "../endpoints/images_POST.schema";
import {
  postImagesDelete,
  InputType as DeleteImageInput,
} from "../endpoints/images/delete_POST.schema";
import { toast } from "sonner";

export const imagesQueryKey = (albumId: number) => ["images", albumId] as const;

export const useImages = (albumId: number | null) => {
  return useQuery({
    queryKey: imagesQueryKey(albumId!),
    queryFn: () => getImages({ albumId: albumId! }),
    enabled: !!albumId, // Only run query if albumId is provided
  });
};

export const useUploadImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newImage: UploadImageInput) => postImages(newImage),
    onSuccess: (data) => {
      toast.success("Image uploaded successfully!");
      queryClient.invalidateQueries({
        queryKey: imagesQueryKey(data.image.albumId),
      });
    },
    onError: (error) => {
      toast.error(`Failed to upload image: ${error.message}`);
    },
  });
};

export const useDeleteImage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: DeleteImageInput) => postImagesDelete(vars),
    onSuccess: (data, variables) => {
      toast.success("Image deleted successfully!");
      // We don't know the albumId from the response, so we have to invalidate all image queries.
      // A better approach would be to return albumId from the delete endpoint.
      // For now, this is a safe fallback.
      queryClient.invalidateQueries({ queryKey: ["images"] });
    },
    onError: (error) => {
      toast.error(`Failed to delete image: ${error.message}`);
    },
  });
};