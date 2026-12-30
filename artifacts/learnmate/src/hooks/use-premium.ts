import {
  useGetSubscription,
  getGetSubscriptionQueryKey,
  type SubscriptionInfo,
} from "@workspace/api-client-react";
import { isOwnerAccount, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";

/**
 * Reads the current user's subscription status. Cached and shared across the
 * app (sidebar badge, premium pages, gated features).
 * Grants immediate lifetime Premium & Admin access to the owner accounts
 * (isaba200000@gmail.com, monakkanasim@gmail.com) and unlocked admin sessions.
 */
export function usePremium() {
  const { profile, isAdminUnlocked } = useLearnovaStore();
  const { user, isSignedIn, authReady } = useAppAuth();
  const query = useGetSubscription({
    query: {
      queryKey: getGetSubscriptionQueryKey(),
      enabled: authReady && isSignedIn,
      retry: false,
    },
  });

  const subscription: SubscriptionInfo | undefined = query.data;
  const isOwner =
    subscription?.isOwner === true ||
    isOwnerAccount(user?.email) ||
    isOwnerAccount(profile?.email) ||
    isAdminUnlocked === true;

  const backendActive = subscription?.status === "active";
  const localPremium = profile?.plan === "Premium";
  const isPremium = isOwner || backendActive || localPremium;
  const status = isPremium ? "active" : (subscription?.status ?? "none");

  return {
    ...query,
    subscription,
    status,
    isPremium,
    // Owner account: lifetime premium + admin panel access.
    isOwner,
    isLoadingPremium: query.isLoading && !isOwner && !localPremium,
  };
}

