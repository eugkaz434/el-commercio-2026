"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { contactSchema, type ContactInput } from "@/lib/validators";

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    setSending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("contact_messages").insert({
        name: values.name,
        email: values.email,
        subject: values.subject || "",
        message: values.message,
      });
      if (error) throw error;
      toast.success("Message sent. The team will get back to you.");
      form.reset();
    } catch {
      toast.error("Could not send your message. Email us directly instead.");
    } finally {
      setSending(false);
    }
  };

  const err = form.formState.errors;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="glass-card space-y-5 rounded-3xl p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="c-name">Name</Label>
          <Input id="c-name" placeholder="Your name" {...form.register("name")} />
          {err.name && <p className="text-destructive text-xs">{err.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-email">Email</Label>
          <Input
            id="c-email"
            type="email"
            placeholder="you@example.com"
            {...form.register("email")}
          />
          {err.email && <p className="text-destructive text-xs">{err.email.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="c-subject">
          Subject <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="c-subject"
          placeholder="What's this about?"
          {...form.register("subject")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="c-message">Message</Label>
        <Textarea
          id="c-message"
          rows={5}
          placeholder="Ask about events, registrations, sponsorships…"
          {...form.register("message")}
        />
        {err.message && <p className="text-destructive text-xs">{err.message.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={sending}
        className="bg-gold text-ink hover:bg-gold/90 w-full font-semibold sm:w-auto"
      >
        {sending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Sending…
          </>
        ) : (
          <>
            <Send className="size-4" /> Send message
          </>
        )}
      </Button>
    </form>
  );
}
