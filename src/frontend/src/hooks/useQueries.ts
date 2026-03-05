import { useMutation, useQuery } from "@tanstack/react-query";
import type { CompanyInfo, Product } from "../backend.d.ts";
import { useActor } from "./useActor";

export function useInitializeProducts() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.initializeProducts();
    },
  });
}

export function useGetAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCompanyInfo() {
  const { actor, isFetching } = useActor();
  return useQuery<CompanyInfo>({
    queryKey: ["companyInfo"],
    queryFn: async () => {
      if (!actor) return { about: "", tagline: "", address: "", phone: "" };
      return actor.getCompanyInfo();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitInquiry() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      name,
      email,
      phone,
      message,
      productInterest,
    }: {
      name: string;
      email: string;
      phone: string;
      message: string;
      productInterest: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      await actor.submitInquiry(name, email, phone, message, productInterest);
    },
  });
}
