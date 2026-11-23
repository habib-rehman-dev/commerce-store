"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Order } from "@workspace/types";
import { fetchApi } from "@/lib/api";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Badge } from "@workspace/ui/components/badge";
import { Separator } from "@workspace/ui/components/separator";
import {
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Package,
  Calendar,
  AlertCircle
} from "lucide-react";

type Props = {
  order: Order;
  sessionId: string;
  token: string;
};

export function CheckoutPayClient({ order, sessionId, token }: Props) {
  const router = useRouter();
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("123");
  const [cardholderName, setCardholderName] = useState(
    order.shipping_address?.full_name || "Cardholder Name"
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Format card number with spaces
  function handleCardNumberChange(val: string) {
    const raw = val.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formatted);
  }

  // Format expiry MM/YY
  function handleExpiryChange(val: string) {
    const raw = val.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 3) {
      setExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setExpiry(raw);
    }
  }

  async function handlePayment(e: FormEvent) {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMessage("");

    try {
      // 1. Validate basic inputs
      const rawCard = cardNumber.replace(/\s/g, "");
      if (rawCard.length < 15) {
        throw new Error("Please enter a valid 16-digit card number.");
      }
      if (cvc.length < 3) {
        throw new Error("Please enter a valid 3-digit CVC security code.");
      }

      // 2. Process verification with FastAPI backend
      const updatedOrder = await fetchApi<Order>("/api/payments/verify-checkout-session", {
        method: "POST",
        token,
        body: JSON.stringify({
          session_id: sessionId,
          order_id: order.id,
        }),
      });

      if (updatedOrder.payment_status === "paid") {
        setIsSuccess(true);
        // Small delay to show payment success feedback before redirecting
        setTimeout(() => {
          router.push(`/checkout/success?order_id=${order.id}`);
        }, 1200);
      } else {
        throw new Error("Payment was not completed. Please try again.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Payment processing failed.");
      setIsProcessing(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <Link
          href="/checkout"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to delivery details
        </Link>
        <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider mb-1">
          <Lock className="w-3.5 h-3.5" />
          <span>Step 2 of 2: Secure Payment</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Complete Payment</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your payment details below to finalize Order #{order.id.slice(0, 8)}.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Payment Form (Left, 3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="shadow-lg border-muted">
            <CardHeader className="border-b pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Credit or Debit Card
                </CardTitle>
                <div className="flex gap-1.5">
                  <Badge variant="outline" className="text-[10px] font-mono">VISA</Badge>
                  <Badge variant="outline" className="text-[10px] font-mono">MASTERCARD</Badge>
                  <Badge variant="outline" className="text-[10px] font-mono">AMEX</Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handlePayment} className="space-y-4">
                {errorMessage && (
                  <div className="flex items-start gap-2 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-xs text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {isSuccess && (
                  <div className="flex items-center gap-2 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Payment approved! Redirecting to confirmation receipt...</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Name on Card
                  </label>
                  <Input
                    placeholder="Full Name on Card"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    required
                    disabled={isProcessing || isSuccess}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Card Number
                  </label>
                  <div className="relative">
                    <Input
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      required
                      disabled={isProcessing || isSuccess}
                      className="font-mono text-sm tracking-wider"
                    />
                    <CreditCard className="w-4 h-4 text-muted-foreground absolute right-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Expiry Date
                    </label>
                    <div className="relative">
                      <Input
                        placeholder="MM / YY"
                        value={expiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        required
                        disabled={isProcessing || isSuccess}
                        className="font-mono text-sm"
                      />
                      <Calendar className="w-4 h-4 text-muted-foreground absolute right-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Security Code (CVC)
                    </label>
                    <div className="relative">
                      <Input
                        placeholder="123"
                        type="password"
                        maxLength={4}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))}
                        required
                        disabled={isProcessing || isSuccess}
                        className="font-mono text-sm"
                      />
                      <Lock className="w-4 h-4 text-muted-foreground absolute right-3 top-3 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-muted bg-muted/30 text-[11px] text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    256-bit encrypted secure checkout. Test card numbers are accepted.
                  </span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isProcessing || isSuccess}
                  className="w-full mt-4 font-semibold text-sm"
                >
                  {isSuccess ? (
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Payment Done!
                    </span>
                  ) : isProcessing ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing Payment...
                    </span>
                  ) : (
                    `Pay $${order.total.toFixed(2)} Now`
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary (Right, 2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="shadow border-muted">
            <CardHeader className="border-b pb-3">
              <CardTitle className="text-sm flex items-center gap-2 font-semibold">
                <Package className="w-4 h-4 text-primary" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="divide-y text-xs">
                {order.items?.map((it) => (
                  <div key={it.id || it.sku} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-foreground">{it.product_name}</p>
                      <p className="text-[11px] text-muted-foreground">Qty: {it.quantity} · SKU: {it.sku}</p>
                    </div>
                    <span className="font-semibold">${it.line_total.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>

                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                    <span>Discount ({order.coupon_code || "Coupon"})</span>
                    <span>-${order.discount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{order.shipping_fee === 0 ? "Free" : `$${order.shipping_fee.toFixed(2)}`}</span>
                </div>

                <Separator className="my-2" />

                <div className="flex justify-between font-bold text-sm text-foreground">
                  <span>Total Amount</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>

              {order.shipping_address && (
                <div className="border-t pt-3 text-[11px] text-muted-foreground space-y-0.5">
                  <p className="font-semibold text-foreground">Delivering to:</p>
                  <p>{order.shipping_address.full_name}</p>
                  <p>{order.shipping_address.address_line1}, {order.shipping_address.city}</p>
                  <p>{order.shipping_address.state} {order.shipping_address.postal_code}, {order.shipping_address.country}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
