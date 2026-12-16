"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import { FiX } from "react-icons/fi";
import { postJson, apiErrorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { CheckoutSession, Funding } from "@/types";

const PRESETS = [5, 10, 25, 50, 100];

interface Props {
  open: boolean;
  onClose: () => void;
  onFunded: (funding: Funding) => void;
}

/**
 * Two-step funding flow required by the brief:
 *   1. POST /fundings/checkout  → Stripe PaymentIntent (or demo session)
 *   2. POST /fundings           → record the contribution
 * When Stripe keys are missing the server answers with `mode: "demo"` and the
 * contribution is recorded directly, so the page works out of the box.
 */
export default function GiveFundModal({ open, onClose, onFunded }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [amount, setAmount] = useState<number>(25);
  const [custom, setCustom] = useState("");
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [stripePromise, setStripePromise] = useState<Stripe | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setStep(1);
      setSession(null);
      setCustom("");
      setBusy(false);
    }
  }, [open]);

  async function startCheckout(event: FormEvent) {
    event.preventDefault();
    const value = Number(custom || amount);
    if (!Number.isFinite(value) || value < 1) {
      toast.error("Enter an amount of at least 1");
      return;
    }

    setBusy(true);
    try {
      const created = await postJson<CheckoutSession>("/fundings/checkout", {
        amount: value,
      });
      setSession(created);

      if (created.mode === "stripe" && created.clientSecret && created.publishableKey) {
        const stripe = await loadStripe(created.publishableKey);
        if (!stripe) throw new Error("Stripe failed to load");
        setStripePromise(stripe);
        setStep(2);
      } else {
        // demo checkout – record straight away
        await record("", value);
      }
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function record(paymentIntentId: string, value: number) {
    const funding = await postJson<Funding>("/fundings", {
      amount: value,
      paymentIntentId,
    });
    toast.success("Thank you for your contribution!");
    onFunded(funding);
    onClose();
  }

  const finalAmount = Number(custom || amount);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4"
          onClick={() => !busy && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label="Give a fund"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className="my-8 w-full max-w-lg overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-lift"
          >
            <div className="flex items-center justify-between bg-primary px-6 py-4 text-primary-content">
              <h2 className="text-lg font-bold">Give a fund</h2>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Close"
                className="btn btn-ghost btn-sm btn-square text-primary-content"
              >
                <FiX aria-hidden />
              </button>
            </div>

            <div className="px-6 py-5">
              {step === 1 || !session ? (
                <form onSubmit={startCheckout} className="space-y-5">
                  <div>
                    <p className="text-sm text-base-content/65">
                      Choose an amount – every contribution keeps donation camps,
                      transport and screening kits running.
                    </p>

                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {PRESETS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            setAmount(value);
                            setCustom("");
                          }}
                          className={`btn btn-sm ${
                            !custom && amount === value ? "btn-primary" : "btn-outline btn-primary"
                          }`}
                        >
                          ${value}
                        </button>
                      ))}
                    </div>

                    <label className="form-control mt-4">
                      <span className="label-text mb-1.5 font-medium">
                        Or enter a custom amount
                      </span>
                      <input
                        type="number"
                        min={1}
                        step="1"
                        value={custom}
                        onChange={(event) => setCustom(event.target.value)}
                        placeholder="e.g. 75"
                        className="input input-bordered w-full"
                      />
                    </label>
                  </div>

                  <div className="rounded-xl bg-base-200/70 px-4 py-3 text-sm">
                    Total:{" "}
                    <strong className="text-primary">
                      {formatMoney(finalAmount, session?.currency ?? "usd")}
                    </strong>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="btn btn-primary w-full"
                  >
                    {busy && <span className="loading loading-spinner loading-sm" />}
                    {busy ? "Preparing checkout…" : "Proceed to payment"}
                  </button>

                  <p className="text-center text-[0.7rem] leading-relaxed text-base-content/50">
                    Payments are processed by Stripe. This platform never stores
                    your card details.
                  </p>
                </form>
              ) : session.mode === "stripe" && stripePromise ? (
                <StripeForm
                  stripe={stripePromise}
                  clientSecret={session.clientSecret!}
                  amount={finalAmount}
                  busy={busy}
                  setBusy={setBusy}
                  onDone={(id) => void record(id, finalAmount)}
                />
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-base-content/70">
                    {session.notice ??
                      "Demo checkout – no real payment will be taken."}
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void record("", finalAmount)}
                    className="btn btn-primary w-full"
                  >
                    {busy && <span className="loading loading-spinner loading-sm" />}
                    Confirm {formatMoney(finalAmount, session.currency)}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Stripe PaymentElement step (only rendered when Stripe keys exist). */
function StripeForm({
  stripe,
  clientSecret,
  amount,
  busy,
  setBusy,
  onDone,
}: {
  stripe: Stripe;
  clientSecret: string;
  amount: number;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onDone: (paymentIntentId: string) => void;
}) {
  return (
    <Elements
      stripe={stripe}
      options={{
        clientSecret,
        appearance: { theme: "stripe" },
      }}
    >
      <InnerForm amount={amount} busy={busy} setBusy={setBusy} onDone={onDone} />
    </Elements>
  );
}

function InnerForm({
  amount,
  busy,
  setBusy,
  onDone,
}: {
  amount: number;
  busy: boolean;
  setBusy: (value: boolean) => void;
  onDone: (paymentIntentId: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();

  async function handlePay(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;

    setBusy(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message ?? "Payment failed");
      setBusy(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      onDone(paymentIntent.id);
    } else {
      toast.error("Payment was not completed");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <PaymentElement />
      <button type="submit" disabled={!stripe || busy} className="btn btn-primary w-full">
        {busy && <span className="loading loading-spinner loading-sm" />}
        {busy ? "Processing…" : `Pay ${formatMoney(amount)}`}
      </button>
    </form>
  );
}
