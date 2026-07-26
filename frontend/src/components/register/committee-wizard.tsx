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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { StepIndicator } from "@/components/register/step-indicator";
import { EventsSelect } from "@/components/register/events-select";
import { MultiChipSelect } from "@/components/register/multi-chip-select";
import { PhotoUpload, type PhotoResult } from "@/components/register/photo-upload";
import { Confirmation } from "@/components/register/confirmation";
import { OPERATIONS_BUREAU, DEPARTMENTS, DUTIES } from "@/lib/constants";
import type { EventRow } from "@/types/database";

const personalSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  gender: z.enum(["male", "female", "other"], { message: "Select a gender" }),
});

type PersonalInput = z.infer<typeof personalSchema>;

const steps = ["Details", "Roles", "Events", "Photo"];

const slide = {
  enter: { opacity: 0, x: 32 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -32 },
};

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export function CommitteeWizard({ events }: { events: EventRow[] }) {
  const [step, setStep] = useState(0);
  const [bureau, setBureau] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [duties, setDuties] = useState<string[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [photo, setPhoto] = useState<PhotoResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ registrationId: string; name: string } | null>(null);

  const form = useForm<PersonalInput>({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: "", email: "", gender: undefined },
  });

  const next = async () => {
    if (step === 0) {
      const ok = await form.trigger();
      if (!ok) return;
    }
    if (step === 1 && bureau.length + departments.length + duties.length === 0) {
      toast.error("Pick at least one role, department or duty.");
      return;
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
      body.append("email", personal.email);
      body.append("gender", personal.gender);
      body.append("operations_bureau", JSON.stringify(bureau));
      body.append("departments", JSON.stringify(departments));
      body.append("duties", JSON.stringify(duties));
      body.append("event_ids", JSON.stringify(selectedEvents));
      body.append("photo", photo.original, photo.original.name);
      if (photo.processed) {
        body.append("processed_photo", photo.processed, "processed.png");
      }

      const res = await fetch("/api/register/committee", { method: "POST", body });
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
        note="Your registration is pending approval. The coordinators will confirm your role — watch the announcements page."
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
            <motion.div key="s0" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Your name" {...form.register("name")} />
                {err.name && <p className="text-destructive text-xs">{err.name.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" {...form.register("email")} />
                {err.email && <p className="text-destructive text-xs">{err.email.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Gender</Label>
                <RadioGroup
                  value={form.watch("gender")}
                  onValueChange={(v) => form.setValue("gender", v as PersonalInput["gender"], { shouldValidate: true })}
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
            <motion.div key="s1" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-7">
              <p className="text-muted-foreground text-sm">
                Choose everything you&apos;d like to be part of — you can pick more
                than one in each section.
              </p>
              <div className="space-y-3">
                <Label className="text-gold font-mono text-xs tracking-widest uppercase">
                  Operations Bureau
                </Label>
                <MultiChipSelect options={OPERATIONS_BUREAU} selected={bureau} onToggle={(v) => setBureau((p) => toggle(p, v))} />
              </div>
              <div className="space-y-3">
                <Label className="text-gold font-mono text-xs tracking-widest uppercase">
                  Departments
                </Label>
                <MultiChipSelect options={DEPARTMENTS} selected={departments} onToggle={(v) => setDepartments((p) => toggle(p, v))} />
              </div>
              <div className="space-y-3">
                <Label className="text-gold font-mono text-xs tracking-widest uppercase">
                  Duties
                </Label>
                <MultiChipSelect options={DUTIES} selected={duties} onToggle={(v) => setDuties((p) => toggle(p, v))} />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s2" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <p className="text-muted-foreground mb-4 text-sm">
                Pick the event(s) you want to help run — optional.
              </p>
              <EventsSelect
                events={events}
                selected={selectedEvents}
                onToggle={(id) => setSelectedEvents((p) => toggle(p, id))}
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }}>
              <p className="text-muted-foreground mb-6 text-center text-sm">
                Upload a clear photo of yourself — the background is removed
                automatically for your committee ID.
              </p>
              <PhotoUpload onChange={setPhoto} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6">
          <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0 || submitting} className="text-muted-foreground">
            <ArrowLeft className="size-4" /> Back
          </Button>
          {step < steps.length - 1 ? (
            <Button type="button" onClick={next} className="bg-blue hover:bg-blue/90">
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button type="button" onClick={submit} disabled={submitting} className="bg-gold text-ink hover:bg-gold/90 font-semibold">
              {submitting ? (<><Loader2 className="size-4 animate-spin" /> Submitting…</>) : "Complete registration"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
