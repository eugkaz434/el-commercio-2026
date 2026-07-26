"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ImageUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS } from "@/lib/default-settings";
import type { SettingsKey, SettingsMap } from "@/types/database";

function useSettingsState() {
  const [settings, setSettings] = useState<SettingsMap | null>(null);

  const load = useCallback(async () => {
    const { data } = await createClient().from("site_settings").select("key, value");
    const merged = structuredClone(DEFAULT_SETTINGS);
    for (const row of data ?? []) {
      const key = row.key as SettingsKey;
      if (key in merged && row.value) {
        merged[key] = { ...merged[key], ...(row.value as object) } as never;
      }
    }
    setSettings(merged);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { settings, setSettings };
}

async function saveKey<K extends SettingsKey>(key: K, value: SettingsMap[K]) {
  const { error } = await createClient()
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
}

function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      onClick={async () => {
        setBusy(true);
        try {
          await onSave();
          toast.success("Saved — live on the site.");
        } catch {
          toast.error("Save failed.");
        } finally {
          setBusy(false);
        }
      }}
      disabled={busy}
      className="bg-gold text-ink hover:bg-gold/90 font-semibold"
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
      Save changes
    </Button>
  );
}

const Loading = () => (
  <div className="space-y-4">
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-24 w-full" />
  </div>
);

/** Hero, countdown, about copy, stats and visible site branding. */
export function HomepageSettings() {
  const { settings, setSettings } = useSettingsState();
  if (!settings) return <Loading />;
  const { hero, countdown, about, stats, contact } = settings;

  return (
    <div className="space-y-8">
      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Hero</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Eyebrow</Label>
            <Input
              value={hero.eyebrow}
              onChange={(e) =>
                setSettings({ ...settings, hero: { ...hero, eyebrow: e.target.value } })
              }
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-2">
              <Label>Word 1</Label>
              <Input
                value={hero.title_top}
                onChange={(e) =>
                  setSettings({ ...settings, hero: { ...hero, title_top: e.target.value } })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Word 2</Label>
              <Input
                value={hero.title_accent}
                onChange={(e) =>
                  setSettings({ ...settings, hero: { ...hero, title_accent: e.target.value } })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Input
                value={hero.year}
                onChange={(e) =>
                  setSettings({ ...settings, hero: { ...hero, year: e.target.value } })
                }
              />
            </div>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Tagline</Label>
            <Textarea
              rows={2}
              value={hero.tagline}
              onChange={(e) =>
                setSettings({ ...settings, hero: { ...hero, tagline: e.target.value } })
              }
            />
          </div>
        </div>
        <SaveButton onSave={() => saveKey("hero", settings.hero)} />
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Countdown</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Target date &amp; time</Label>
            <Input
              type="datetime-local"
              value={countdown.target.slice(0, 16)}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  countdown: {
                    ...countdown,
                    target: e.target.value ? `${e.target.value}:00+05:30` : countdown.target,
                  },
                })
              }
            />
            <p className="text-muted-foreground text-xs">Stored in IST (+05:30).</p>
          </div>
          <div className="space-y-2">
            <Label>Label above the timer</Label>
            <Input
              value={countdown.label}
              onChange={(e) =>
                setSettings({ ...settings, countdown: { ...countdown, label: e.target.value } })
              }
            />
          </div>
        </div>
        <SaveButton onSave={() => saveKey("countdown", settings.countdown)} />
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">About section</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Heading</Label>
            <Input
              value={about.heading}
              onChange={(e) =>
                setSettings({ ...settings, about: { ...about, heading: e.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Body</Label>
            <Textarea
              rows={3}
              value={about.body}
              onChange={(e) =>
                setSettings({ ...settings, about: { ...about, body: e.target.value } })
              }
            />
          </div>
          {about.highlights.map((h, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <Input
                value={h.title}
                aria-label={`Highlight ${i + 1} title`}
                onChange={(e) => {
                  const highlights = [...about.highlights];
                  highlights[i] = { ...h, title: e.target.value };
                  setSettings({ ...settings, about: { ...about, highlights } });
                }}
              />
              <Input
                value={h.detail}
                aria-label={`Highlight ${i + 1} detail`}
                onChange={(e) => {
                  const highlights = [...about.highlights];
                  highlights[i] = { ...h, detail: e.target.value };
                  setSettings({ ...settings, about: { ...about, highlights } });
                }}
              />
            </div>
          ))}
        </div>
        <SaveButton onSave={() => saveKey("about", settings.about)} />
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Branding & footer text</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Site title</Label>
            <Input
              value={contact.email ? contact.email : "EL COMERCIO 2026"}
              disabled
              className="opacity-70"
            />
          </div>
          <div className="space-y-2">
            <Label>Footer intro</Label>
            <Textarea
              rows={2}
              value={contact.address}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...contact, address: e.target.value },
                })
              }
            />
          </div>
        </div>
        <SaveButton onSave={() => saveKey("contact", settings.contact)} />
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Stats board</h3>
        {stats.items.map((s, i) => (
          <div key={i} className="grid grid-cols-4 gap-2">
            <Input
              value={s.label}
              aria-label={`Stat ${i + 1} label`}
              placeholder="Label"
              onChange={(e) => {
                const items = [...stats.items];
                items[i] = { ...s, label: e.target.value };
                setSettings({ ...settings, stats: { items } });
              }}
            />
            <Input
              type="number"
              value={s.value}
              aria-label={`Stat ${i + 1} value`}
              onChange={(e) => {
                const items = [...stats.items];
                items[i] = { ...s, value: Number(e.target.value) };
                setSettings({ ...settings, stats: { items } });
              }}
            />
            <Input
              value={s.prefix ?? ""}
              aria-label={`Stat ${i + 1} prefix`}
              placeholder="Prefix (₹)"
              onChange={(e) => {
                const items = [...stats.items];
                items[i] = { ...s, prefix: e.target.value };
                setSettings({ ...settings, stats: { items } });
              }}
            />
            <Input
              value={s.suffix ?? ""}
              aria-label={`Stat ${i + 1} suffix`}
              placeholder="Suffix (+)"
              onChange={(e) => {
                const items = [...stats.items];
                items[i] = { ...s, suffix: e.target.value };
                setSettings({ ...settings, stats: { items } });
              }}
            />
          </div>
        ))}
        <SaveButton onSave={() => saveKey("stats", settings.stats)} />
      </section>
    </div>
  );
}

/** UPI QR image upload + payment fields. */
export function PaymentSettingsEditor() {
  const { settings, setSettings } = useSettingsState();
  const [uploading, setUploading] = useState(false);
  if (!settings) return <Loading />;
  const { payment } = settings;

  const uploadQr = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `upi-qr-${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("assets").upload(path, file, {
        contentType: file.type,
      });
      if (error) throw error;
      const url = supabase.storage.from("assets").getPublicUrl(path).data.publicUrl;
      const next = { ...payment, upi_qr_url: url };
      await saveKey("payment", next);
      setSettings({ ...settings, payment: next });
      toast.success("QR uploaded and live on the payment step.");
    } catch {
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass-card space-y-5 rounded-2xl p-5">
      <h3 className="text-sm font-semibold text-white">UPI payment</h3>

      <div className="flex flex-wrap items-start gap-5">
        {payment.upi_qr_url ? (
          <div className="rounded-xl bg-white p-3">
            <Image
              src={payment.upi_qr_url}
              alt="Current UPI QR"
              width={140}
              height={140}
              unoptimized
              className="size-36 object-contain"
            />
          </div>
        ) : (
          <div className="glass-card text-muted-foreground flex size-36 items-center justify-center rounded-xl border-dashed text-center text-xs">
            No QR uploaded yet
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="qr-upload" className="block">
            {payment.upi_qr_url ? "Replace QR image" : "Upload your UPI QR image"}
          </Label>
          <input
            id="qr-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => uploadQr(e.target.files?.[0])}
          />
          <Button
            variant="outline"
            disabled={uploading}
            onClick={() => document.getElementById("qr-upload")?.click()}
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImageUp className="size-4" />
            )}
            Choose image
          </Button>
          <p className="text-muted-foreground max-w-xs text-xs">
            Export the QR from GPay/PhonePe/Paytm (or your bank app) and upload
            it here — participants scan it during registration.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>UPI ID (shown under the amount)</Label>
          <Input
            placeholder="name@bank"
            value={payment.upi_id}
            onChange={(e) =>
              setSettings({ ...settings, payment: { ...payment, upi_id: e.target.value } })
            }
          />
        </div>
        <div className="space-y-2">
          <Label>Payee name</Label>
          <Input
            value={payment.payee_name}
            onChange={(e) =>
              setSettings({ ...settings, payment: { ...payment, payee_name: e.target.value } })
            }
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Instructions</Label>
          <Textarea
            rows={2}
            value={payment.instructions}
            onChange={(e) =>
              setSettings({
                ...settings,
                payment: { ...payment, instructions: e.target.value },
              })
            }
          />
        </div>
      </div>
      <SaveButton onSave={() => saveKey("payment", settings.payment)} />
    </div>
  );
}

/** FAQ list editor. */
export function FaqSettingsEditor() {
  const { settings, setSettings } = useSettingsState();
  if (!settings) return <Loading />;
  const { faq } = settings;

  return (
    <div className="glass-card space-y-4 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">FAQs</h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setSettings({
              ...settings,
              faq: { items: [...faq.items, { q: "", a: "" }] },
            })
          }
        >
          <Plus className="size-4" /> Add
        </Button>
      </div>
      {faq.items.map((item, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-white/5 p-4">
          <div className="flex gap-2">
            <Input
              value={item.q}
              placeholder="Question"
              aria-label={`FAQ ${i + 1} question`}
              onChange={(e) => {
                const items = [...faq.items];
                items[i] = { ...item, q: e.target.value };
                setSettings({ ...settings, faq: { items } });
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-red-400 hover:text-red-300"
              aria-label={`Remove FAQ ${i + 1}`}
              onClick={() =>
                setSettings({
                  ...settings,
                  faq: { items: faq.items.filter((_, j) => j !== i) },
                })
              }
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          <Textarea
            rows={2}
            value={item.a}
            placeholder="Answer"
            aria-label={`FAQ ${i + 1} answer`}
            onChange={(e) => {
              const items = [...faq.items];
              items[i] = { ...item, a: e.target.value };
              setSettings({ ...settings, faq: { items } });
            }}
          />
        </div>
      ))}
      <SaveButton onSave={() => saveKey("faq", settings.faq)} />
    </div>
  );
}

/** Contact info + organizers. */
export function ContactSettingsEditor() {
  const { settings, setSettings } = useSettingsState();
  if (!settings) return <Loading />;
  const { contact, organizers } = settings;

  const fields: { key: keyof typeof contact; label: string }[] = [
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "address", label: "Address" },
    { key: "map_query", label: "Google Maps search query" },
    { key: "instagram", label: "Instagram URL" },
    { key: "youtube", label: "YouTube URL" },
    { key: "facebook", label: "Facebook URL" },
  ];

  return (
    <div className="space-y-8">
      <section className="glass-card space-y-4 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white">Contact details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className="space-y-2">
              <Label>{f.label}</Label>
              <Input
                value={contact[f.key]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...contact, [f.key]: e.target.value },
                  })
                }
              />
            </div>
          ))}
        </div>
        <SaveButton onSave={() => saveKey("contact", settings.contact)} />
      </section>

      <section className="glass-card space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Organizers</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setSettings({
                ...settings,
                organizers: {
                  items: [...organizers.items, { name: "", role: "", phone: "" }],
                },
              })
            }
          >
            <Plus className="size-4" /> Add
          </Button>
        </div>
        {organizers.items.map((o, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
            <Input
              value={o.name}
              placeholder="Name"
              aria-label={`Organizer ${i + 1} name`}
              onChange={(e) => {
                const items = [...organizers.items];
                items[i] = { ...o, name: e.target.value };
                setSettings({ ...settings, organizers: { items } });
              }}
            />
            <Input
              value={o.role}
              placeholder="Role"
              aria-label={`Organizer ${i + 1} role`}
              onChange={(e) => {
                const items = [...organizers.items];
                items[i] = { ...o, role: e.target.value };
                setSettings({ ...settings, organizers: { items } });
              }}
            />
            <Input
              value={o.phone}
              placeholder="Phone"
              aria-label={`Organizer ${i + 1} phone`}
              onChange={(e) => {
                const items = [...organizers.items];
                items[i] = { ...o, phone: e.target.value };
                setSettings({ ...settings, organizers: { items } });
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              className="text-red-400 hover:text-red-300"
              aria-label={`Remove organizer ${i + 1}`}
              onClick={() =>
                setSettings({
                  ...settings,
                  organizers: { items: organizers.items.filter((_, j) => j !== i) },
                })
              }
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
        <SaveButton onSave={() => saveKey("organizers", settings.organizers)} />
      </section>
    </div>
  );
}
