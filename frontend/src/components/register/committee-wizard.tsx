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
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { StepIndicator } from "@/components/register/step-indicator";
import { EventsSelect } from "@/components/register/events-select";
import { PhotoUpload } from "@/components/register/photo-upload";
import { Confirmation } from "@/components/register/confirmation";
import { CLASSES, DEPARTMENTS } from "@/lib/constants";
import type { EventRow } from "@/types/database";

const personalSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  admission_number: z.string().min(1, "Admission number is required"),
  department: z.string().min(1, "Select your department"),
  class: z.string().min(1, "Select your class"),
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
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ registrationId: string; name: string } | null>(null);

  const form = useForm<PersonalInput>({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      name: "",
      admission_number: "",
      department: "",
      class: "",
      email: "",
      gender: undefined,
    },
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
      Object.entries(personal).forEach(([k, v]) => body.append(k, v ?? ""));
      body.append("event_ids", JSON.stringify(selectedEvents));
      body.append("photo", photo, "photo.png");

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
        detail="Committee registration received"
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
              className="space-y-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" placeholder="Your name" {...form.register("name")} />
                  {err.name && <p className="text-destructive text-xs">{err.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admission_number">Admission number</Label>
                  <Input
                    id="admission_number"
                    placeholder="e.g. 10234"
                    {...form.register("admission_number")}
                  />
                  {err.admission_number && (
                    <p className="text-destructive text-xs">{err.admission_number.message}</p>
                  )}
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
                  <Label>Department</Label>
                  <Select
                    value={form.watch("department")}
                    onValueChange={(v) => form.setValue("department", v, { shouldValidate: true })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {err.department && (
                    <p className="text-destructive text-xs">{err.department.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Class</Label>
                  <Select
                    value={form.watch("class")}
                    onValueChange={(v) => form.setValue("class", v, { shouldValidate: true })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASSES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {err.class && <p className="text-destructive text-xs">{err.class.message}</p>}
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
                Pick the events you want to help run or take part in. Optional —
                you can skip this and be assigned later.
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
                This photo goes on your committee ID card. Use the background
                remover for a clean transparent cut-out.
              </p>
              <PhotoUpload onChange={(blob) => setPhoto(blob)} />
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
