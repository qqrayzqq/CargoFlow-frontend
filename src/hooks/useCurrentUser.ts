import { useQuery } from "@apollo/client/react";
import { GET_CURRENT_USER } from "@/graphql/queries";
import { User } from "@/types";

export const useCurrentUser = () => {
  const { data, loading, error, refetch } = useQuery<{ getCurrentUser: User }>(GET_CURRENT_USER, {
    fetchPolicy: "cache-and-network",
  });

  const user = data?.getCurrentUser;

  return {
    user,
    loading,
    error,
    role: user?.role,
    refetch,
    isAuthenticated: !!user,
  };
};
