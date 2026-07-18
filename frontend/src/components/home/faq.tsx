import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/motion";
import type { FaqSettings } from "@/types/database";

export function Faq({ faq }: { faq: FaqSettings }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Fine print"
        title={
          <>
            Questions, <span className="text-gradient-blue">answered</span>
          </>
        }
      />

      <Reveal>
        <Accordion type="single" collapsible className="glass-card rounded-2xl px-6">
          {faq.items.map((item, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="border-white/5"
            >
              <AccordionTrigger className="text-left text-base hover:text-gold hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
