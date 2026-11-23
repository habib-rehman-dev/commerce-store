import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { fetchApi } from "@/lib/api";
import type { Order } from "@workspace/types";
import { CheckoutPayClient } from "./CheckoutPayClient";

interface Props {
  searchParams: Promise<{ session_id?: string; order_id?: string }>;
}

export default async function CheckoutPayPage({ searchParams }: Props) {
  const { session_id, order_id } = await searchParams;
  const session = await auth();

  if (!session?.user || !session.accessToken) {
    redirect(`/sign-in?callbackUrl=/checkout/pay?session_id=${session_id || ""}&order_id=${order_id || ""}`);
  }

  if (!order_id) {
    redirect("/checkout");
  }

  let order: Order | null = null;
  try {
    order = await fetchApi<Order>(`/api/orders/${order_id}`, {
      token: session.accessToken,
    });
  } catch {
    redirect("/checkout");
  }

  if (!order) {
    redirect("/checkout");
  }

  // If already paid, take directly to receipt
  if (order.payment_status === "paid") {
    redirect(`/checkout/success?order_id=${order.id}`);
  }

  return (
    <CheckoutPayClient
      order={order}
      sessionId={session_id || `cs_test_${order.id.slice(0, 8)}`}
      token={session.accessToken}
    />
  );
}
