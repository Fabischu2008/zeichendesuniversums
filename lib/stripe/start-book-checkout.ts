"use server";

import { redirect } from "next/navigation";
import { productNeedsDigitalWithdrawalConsent } from "@/lib/digital-withdrawal-consent";
import { createCheckoutSessionForProduct } from "@/lib/stripe/create-checkout-session";

export async function startBookCheckout(formData: FormData) {
  const productId = String(formData.get("productId") ?? "").trim();
  const consent = formData.get("withdrawalConsent") === "yes";
  const back = `/checkout?productId=${encodeURIComponent(productId)}`;

  if (!productId || !productNeedsDigitalWithdrawalConsent(productId)) {
    redirect("/checkout");
  }
  if (!consent) {
    redirect(`${back}&fehler=zustimmung`);
  }

  const result = await createCheckoutSessionForProduct(productId, {
    digitalWithdrawalConsent: { at: new Date().toISOString() },
  });
  if ("error" in result) {
    redirect(`${back}&fehler=checkout`);
  }
  redirect(result.url);
}
