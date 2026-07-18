"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { StepIndicator } from "@/components/register/step-indicator";
import { EventsSelect } from "@/components/register/events-select";
import { PaymentStep } from "@/components/register/payment-step";
import { Confirmation } from "@/components/register/confirmation";
import { INDIAN_STATES } from "@/lib/constants";
import type { EventRow, PaymentSettings } from "@/types/database";

const detailsSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  school: z.string().min(2, "Enter your school name"),
  state: z.string().min(1, "Select your state"),
  phone: z
    .string()
    .regex(/^[0-9+\-() ]{7,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  email: z.string().email("Enter a valid email"),
  gender: z.enum(["male", "female", "other"], { message: "Select a gender" }),
});

type DetailsInput = z.infer<typeof detailsSchema>;

const steps = ["Details", "Events", "Payment"];

const slide = {
  enter: { opacity: 0, x: 32 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -32 },
};

export function ParticipantForm({
  events,
  payment,
  preselectedSlug,
}: {
  events: EventRow[];
  payment: PaymentSettings;
  preselectedSlug?: string;
}) {
  const preselected = events.find((e) => e.slug === preselectedSlug);
  const [step, setStep] = useState(0);
  const [selectedEvents, setSelectedEvents] = useState<string[]>(
    preselected ? [preselected.id] : []
  );
  const [upiReference, setUpiReference] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ registrationId: string; name: string } | null>(null);

  const form = useForm<DetailsInput>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      name: "",
      school: "",
      state: "Kerala",
      phone: "",
      email: "",
      gender: undefined,
    },
  });

  const total = useMemo(
    () =>
      events
        .filter((e) => selectedEvents.includes(e.id))
        .reduce((sum, e) => sum + Number(e.registration_fee), 0),
    [events, selectedEvents]
  );

  const toggleEvent = (id: string) =>
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );

  const next = async () => {
    if (step === 0) {
      const ok = await form.trigger();
      if (!ok) return;
    }
    if (step === 1 && selectedEvents.length === 0) {
      toast.error("Pick at least one event.");
      return;
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const details = form.getValues();
      const body = new FormData();
      Object.entries(details).forEach(([k, v]) => body.append(k, v ?? ""));
      body.append("event_ids", JSON.stringify(selectedEvents));
      body.append("upi_reference", upiReference);
      if (screenshot) body.append("screenshot", screenshot, screenshot.name);

      const res = await fetch("/api/register/participant", {
        method: "POST",
        body,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Registration failed");

      setResult({ registrationId: json.registration_id, name: details.name });
      toast.success("Registration submitted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Registration failed. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <Confirmation
        registrationId={result.registrationId}
        name={result.name}
        detail="Participant registration received"
        note={
          total > 0
            ? "Your slot is confirmed once the team verifies your UPI payment. Keep your transaction reference handy."
            : undefined
        }
      />
    );
  }

  const err = form.formState.errors;

  return (
    <div className="mx-auto max-w-2xl">
      <StepIndicator steps={steps} current={step} />

      <div className="glass-card rounded-3xl p-6 sm:p-10">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="grid gap-5 sm:grid-cols-2"
            >
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-name">Full name</Label>
                <Input id="p-name" placeholder="Your name" {...form.register("name")} />
                {err.name && <p className="text-destructive text-xs">{err.name.message}</p>}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-school">School</Label>
                <Input
                  id="p-school"
                  placeholder="Your school's full name"
                  {...form.register("school")}
                />
                {err.school && <p className="text-destructive text-xs">{err.school.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>State</Label>
                <Select
                  value={form.watch("state")}
                  onValueChange={(v) => form.setValue("state", v, { shouldValidate: true })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {INDIAN_STATES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {err.state && <p className="text-destructive text-xs">{err.state.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="p-phone">
                  Phone <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="p-phone"
                  type="tel"
                  placeholder="+91 …"
                  {...form.register("phone")}
                />
                {err.phone && <p className="text-destructive text-xs">{err.phone.message}</p>}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="p-email">Email</Label>
                <Input
                  id="p-email"
                  type="email"
                  placeholder="you@example.com"
                  {...form.register("email")}
                />
                {err.email && <p className="text-destructive text-xs">{err.email.message}</p>}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Gender</Label>
                <RadioGroup
                  value={form.watch("gender")}
                  onValueChange={(v) =>
                    form.setValue("gender", v as DetailsInput["gender"], {
                      shouldValidate: true,
                    })
                  }
                  className="flex gap-6 pt-1"
                >
                  {(["male", "female", "other"] as const).map((g) => (
                    <div key={g} className="flex items-center gap-2">
                      <RadioGroupItem value={g} id={`p-gender-${g}`} />
                      <Label htmlFor={`p-gender-${g}`} className="capitalize">{g}</Label>
                    </div>
                  ))}
                </RadioGroup>
                {err.gender && <p className="text-destructive text-xs">{err.gender.message}</p>}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-muted-foreground text-sm">
                  Select your events — fees add up below.
                </p>
                <p className="text-gold font-mono text-sm font-semibold tabular">
                  ₹{total.toLocaleString("en-IN")}
                </p>
              </div>
              <EventsSelect
                events={events}
                selected={selectedEvents}
                onToggle={toggleEvent}
                showFees
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              {total > 0 ? (
                <PaymentStep
                  payment={payment}
                  total={total}
                  upiReference={upiReference}
                  onUpiReferenceChange={setUpiReference}
                  onScreenshotChange={setScreenshot}
                />
              ) : (
                <p className="text-muted-foreground rounded-xl border border-dashed border-white/15 p-8 text-center text-sm">
                  Your selected events are free — no payment needed. Hit
                  complete to lock your slot.
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setStep((s) => Math.max(s - 1, 0))}
            disabled={step === 0 || submitting}
            className="text-muted-foreground"
          >
            <ArrowLeft className="size-4" /> Back
          </Button>

          {step < steps.length - 1 ? (
            <Button type="button" onClick={next} className="bg-blue hover:bg-blue/90">
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="bg-gold text-ink hover:bg-gold/90 font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Submitting…
                </>
              ) : (
                "Complete registration"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
