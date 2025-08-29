import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { getProfile, UserProfile } from "../endpoints/user/profile_GET.schema";
import {
  postProfile,
  InputType as UpdateProfileInput,
} from "../endpoints/user/profile_POST.schema";
import { AUTH_QUERY_KEY } from "./useAuth";
import { User } from "./User";

export const USER_PROFILE_QUERY_KEY = ["user", "profile"] as const;

/**
 * Hook to fetch the current user's profile and statistics.
 */
export const useUserProfile = () => {
  return useQuery<UserProfile, Error>({
    queryKey: USER_PROFILE_QUERY_KEY,
    queryFn: async () => {
      const result = await getProfile();
      if ("error" in result) {
        throw new Error(result.error);
      }
      return result.user;
    },
  });
};

/**
 * Hook to update the current user's profile.
 * Invalidates user profile and auth session queries on success.
 */
export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<User, Error, UpdateProfileInput>({
    mutationFn: async (profileData) => {
      const result = await postProfile(profileData);
      if ("error" in result) {
        throw new Error(result.error);
      }
      return result.user;
    },
    onSuccess: (updatedUser) => {
      // Invalidate queries to refetch fresh data
      queryClient.invalidateQueries({ queryKey: USER_PROFILE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });

      // Optimistically update the auth session data to reflect changes immediately
      queryClient.setQueryData<User | null>(AUTH_QUERY_KEY, (oldUser) => {
        if (oldUser && oldUser.id === updatedUser.id) {
          return { ...oldUser, ...updatedUser };
        }
        return oldUser;
      });
    },
  });
};