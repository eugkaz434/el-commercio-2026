"use client";

import { useState } from "react";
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
import { PhotoUpload, type PhotoResult } from "@/components/register/photo-upload";
import { Confirmation } from "@/components/register/confirmation";
import { DUTIES } from "@/lib/constants";
import type { EventRow } from "@/types/database";

const personalSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  duty: z.string().optional(),
  email: z.string().email("Enter a valid email"),
  gender: z.enum(["male", "female", "other"], { message: "Select a gender" }),
});

type PersonalInput = z.infer<typeof personalSchema>;

const steps = ["Details", "Events", "Photo"];

const slide = {
  enter: { opacity: 0, x: 32 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -32 },
};

export function CommitteeWizard({ events }: { events: EventRow[] }) {
  const [step, setStep] = useState(0);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [photo, setPhoto] = useState<PhotoResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ registrationId: string; name: string } | null>(null);

  const form = useForm<PersonalInput>({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: "", duty: "", email: "", gender: undefined },
  });

  const toggleEvent = (id: string) =>
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );

  const next = async () => {
    if (step === 0) {
      const ok = await form.trigger();
      if (!ok) return;
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const submit = async () => {
    if (!photo) {
      toast.error("Add your photo to finish registration.");
      return;
    }
    setSubmitting(true);
    try {
      const personal = form.getValues();
      const body = new FormData();
      body.append("name", personal.name);
      body.append("duty", personal.duty ?? "");
      body.append("email", personal.email);
      body.append("gender", personal.gender);
      body.append("event_ids", JSON.stringify(selectedEvents));
      body.append("photo", photo.original, photo.original.name);
      if (photo.processed) {
        body.append("processed_photo", photo.processed, "processed.png");
      }

      const res = await fetch("/api/register/committee", {
        method: "POST",
        body,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Registration failed");

      setResult({ registrationId: json.registration_id, name: personal.name });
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
        detail="Committee volunteer registration received"
        note="Your registration is pending approval. You'll be assigned a committee by the coordinators — watch the announcements page."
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
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Your name" {...form.register("name")} />
                {err.name && <p className="text-destructive text-xs">{err.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...form.register("email")}
                />
                {err.email && <p className="text-destructive text-xs">{err.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>
                  Duty <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Select
                  value={form.watch("duty") ?? ""}
                  onValueChange={(v) => form.setValue("duty", v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="What would you like to handle?" />
                  </SelectTrigger>
                  <SelectContent>
                    {DUTIES.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>Gender</Label>
                <RadioGroup
                  value={form.watch("gender")}
                  onValueChange={(v) =>
                    form.setValue("gender", v as PersonalInput["gender"], {
                      shouldValidate: true,
                    })
                  }
                  className="flex gap-6 pt-1"
                >
                  {(["male", "female", "other"] as const).map((g) => (
                    <div key={g} className="flex items-center gap-2">
                      <RadioGroupItem value={g} id={`gender-${g}`} />
                      <Label htmlFor={`gender-${g}`} className="capitalize">{g}</Label>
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
              <p className="text-muted-foreground mb-4 text-sm">
                Pick the event(s) you want to help run. You can skip this and be
                assigned by the coordinators instead.
              </p>
              <EventsSelect
                events={events}
                selected={selectedEvents}
                onToggle={toggleEvent}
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
              <p className="text-muted-foreground mb-6 text-center text-sm">
                Upload a clear photo of yourself — the background is removed
                automatically and the result becomes your committee ID photo.
              </p>
              <PhotoUpload onChange={setPhoto} />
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
