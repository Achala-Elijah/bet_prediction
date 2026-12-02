"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CountryPaymentForm } from "@/components/payments/country-payment-form";
import type { PaymentAccount } from "@/lib/payment-accounts";

type Country = "GHANA" | "NIGERIA";

type Props = {
  kind: "CARD" | "VVIP";
  predictionId?: string;
  label: string;
  reference?: string;
  amounts: Record<Country, number>;
  accounts: Record<Country, PaymentAccount[]>;
  isAuthed: boolean;
  loginNext: string;
  title?: string;
  description?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  children: ReactNode;
};

export function PaymentDialog({
  kind,
  predictionId,
  label,
  reference,
  amounts,
  accounts,
  isAuthed,
  loginNext,
  title,
  description,
  variant = "flame",
  size = "md",
  className,
  children,
}: Props) {
  if (!isAuthed) {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <Link href={`/login?next=${encodeURIComponent(loginNext)}`}>{children}</Link>
      </Button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant={variant} size={size} className={className}>
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{title ?? "Complete your payment"}</DialogTitle>
          <DialogDescription>
            {description ??
              `Pay for ${label}, then upload the payment screenshot. Access is granted after an admin approves it.`}
          </DialogDescription>
        </DialogHeader>
        <CountryPaymentForm
          kind={kind}
          predictionId={predictionId}
          label={label}
          reference={reference}
          amounts={amounts}
          accounts={accounts}
        />
      </DialogContent>
    </Dialog>
  );
}
