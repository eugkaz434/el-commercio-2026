import { getDb, mutateDb, type EventRegistrationRow } from "@/lib/local-db/store";
import { generateRegistrationId, volunteerRoleSummary } from "@/lib/constants";
import type { CommitteeMember, Participant } from "@/types/database";

/** High-level local-mode data operations mirroring the Supabase queries. */

export async function localGetEvents() {
  const db = await getDb();
  return db.events
    .filter((e) => e.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function localGetEventBySlug(slug: string) {
  const db = await getDb();
  return db.events.find((e) => e.slug === slug) ?? null;
}

function eventsFor(
  regs: EventRegistrationRow[],
  events: { id: string; title: string }[],
  key: "participant_id" | "committee_member_id",
  ownerId: string
) {
  return regs
    .filter((r) => r[key] === ownerId)
    .map((r) => ({
      events: events.find((e) => e.id === r.event_id)
        ? { title: events.find((e) => e.id === r.event_id)!.title }
        : null,
    }));
}

export async function localCreateParticipant(input: {
  name: string;
  school: string;
  email: string;
  gender: string;
  event_ids: string[];
  upi_reference?: string;
}) {
  return mutateDb((db) => {
    if (db.participants.some((p) => p.email === input.email)) {
      return { error: "This email is already registered." as string };
    }
    const total = db.events
      .filter((e) => input.event_ids.includes(e.id))
      .reduce((s, e) => s + Number(e.registration_fee), 0);

    const participant: Participant = {
      id: crypto.randomUUID(),
      registration_id: generateRegistrationId("participant"),
      name: input.name,
      school: input.school,
      state: "",
      phone: null,
      email: input.email,
      gender: input.gender,
      payment_status: total > 0 ? "pending" : "verified",
      created_at: new Date().toISOString(),
    };
    db.participants.unshift(participant);

    for (const eventId of input.event_ids) {
      db.event_registrations.push({
        id: crypto.randomUUID(),
        event_id: eventId,
        participant_type: "participant",
        committee_member_id: null,
        participant_id: participant.id,
        attended: false,
        attended_at: null,
        created_at: new Date().toISOString(),
      });
    }

    if (total > 0) {
      db.payments.unshift({
        id: crypto.randomUUID(),
        participant_id: participant.id,
        amount: total,
        upi_reference: input.upi_reference || null,
        screenshot_url: null,
        status: "pending",
        verified_at: null,
        notes: null,
        created_at: new Date().toISOString(),
      });
    }

    return { registration_id: participant.registration_id, amount: total };
  });
}

export async function localCreateCommittee(input: {
  name: string;
  email: string;
  gender: string;
  operations_bureau: string[];
  departments: string[];
  duties: string[];
  event_ids: string[];
  photo_url: string;
  processed_photo_url: string | null;
}) {
  return mutateDb((db) => {
    if (db.committee_members.some((m) => m.email === input.email)) {
      return { error: "This email is already registered as a volunteer." as string };
    }
    const member: CommitteeMember = {
      id: crypto.randomUUID(),
      registration_id: generateRegistrationId("committee"),
      name: input.name,
      email: input.email,
      gender: input.gender,
      operations_bureau: input.operations_bureau,
      departments: input.departments,
      duties: input.duties,
      photo_url: input.photo_url,
      processed_photo_url: input.processed_photo_url,
      status: "pending",
      assigned_committee: null,
      created_at: new Date().toISOString(),
    };
    db.committee_members.unshift(member);

    for (const eventId of input.event_ids) {
      db.event_registrations.push({
        id: crypto.randomUUID(),
        event_id: eventId,
        participant_type: "committee",
        committee_member_id: member.id,
        participant_id: null,
        attended: false,
        attended_at: null,
        created_at: new Date().toISOString(),
      });
    }

    if (input.processed_photo_url) {
      db.processed_images.unshift({
        id: crypto.randomUUID(),
        file_name: `${input.name.replaceAll(" ", "-").toLowerCase()}-id-photo.png`,
        original_url: input.photo_url,
        processed_url: input.processed_photo_url,
        source: "committee",
        committee_member_id: member.id,
        created_at: new Date().toISOString(),
      });
    }

    return { registration_id: member.registration_id };
  });
}

/** Participants with their event titles attached (for the admin list). */
export async function localListParticipants() {
  const db = await getDb();
  return db.participants.map((p) => ({
    ...p,
    event_registrations: eventsFor(
      db.event_registrations,
      db.events,
      "participant_id",
      p.id
    ),
  }));
}

export async function localListCommittee() {
  const db = await getDb();
  return db.committee_members.map((m) => ({
    ...m,
    event_registrations: eventsFor(
      db.event_registrations,
      db.events,
      "committee_member_id",
      m.id
    ),
  }));
}

export async function localUpdateParticipant(
  id: string,
  patch: Partial<Participant>
) {
  await mutateDb((db) => {
    const row = db.participants.find((p) => p.id === id);
    if (row) Object.assign(row, patch);
  });
}

export async function localDeleteParticipant(id: string) {
  await mutateDb((db) => {
    db.participants = db.participants.filter((p) => p.id !== id);
    db.event_registrations = db.event_registrations.filter(
      (r) => r.participant_id !== id
    );
    db.payments = db.payments.filter((p) => p.participant_id !== id);
  });
}

export async function localUpdateCommittee(
  id: string,
  patch: Partial<CommitteeMember>
) {
  await mutateDb((db) => {
    const row = db.committee_members.find((m) => m.id === id);
    if (row) Object.assign(row, patch);
  });
}

/** Registration lookup for the public /verify page. */
export async function localVerify(id: string) {
  const db = await getDb();
  const isCommittee = id.includes("-C-");
  if (isCommittee) {
    const m = db.committee_members.find((x) => x.registration_id === id);
    if (!m) return { valid: false as const, error: "Registration not found." };
    return {
      valid: true as const,
      type: "committee" as const,
      registration_id: m.registration_id,
      name: m.name,
      detail: volunteerRoleSummary(m),
      status: m.status,
      events: db.event_registrations
        .filter((r) => r.committee_member_id === m.id)
        .map((r) => ({
          title: db.events.find((e) => e.id === r.event_id)?.title ?? "",
          attended: r.attended,
        })),
    };
  }
  const p = db.participants.find((x) => x.registration_id === id);
  if (!p) return { valid: false as const, error: "Registration not found." };
  return {
    valid: true as const,
    type: "participant" as const,
    registration_id: p.registration_id,
    name: p.name,
    detail: p.school,
    status: p.payment_status,
    events: db.event_registrations
      .filter((r) => r.participant_id === p.id)
      .map((r) => ({
        title: db.events.find((e) => e.id === r.event_id)?.title ?? "",
        attended: r.attended,
      })),
  };
}

/** Certificate eligibility + events for the public /certificates page. */
export async function localCertificate(id: string) {
  const db = await getDb();
  const isCommittee = id.includes("-C-");
  let name: string, detail: string, eligible: boolean, ownerId: string;
  let key: "committee_member_id" | "participant_id";

  if (isCommittee) {
    const m = db.committee_members.find((x) => x.registration_id === id);
    if (!m) return { error: "Registration not found." as string };
    name = m.name;
    detail = "Committee Volunteer · Chavara Public School, Pala";
    eligible = m.status === "approved";
    ownerId = m.id;
    key = "committee_member_id";
  } else {
    const p = db.participants.find((x) => x.registration_id === id);
    if (!p) return { error: "Registration not found." as string };
    name = p.name;
    detail = p.school;
    eligible = p.payment_status === "verified";
    ownerId = p.id;
    key = "participant_id";
  }

  if (!eligible) {
    return {
      error: isCommittee
        ? "Certificates unlock once your committee registration is approved."
        : "Certificates unlock once your payment is verified by the team.",
    };
  }

  const events = db.event_registrations
    .filter((r) => r[key] === ownerId)
    .map((r) => db.events.find((e) => e.id === r.event_id)?.title)
    .filter((t): t is string => Boolean(t));

  if (events.length === 0) {
    return { error: "No event registrations found for this ID." as string };
  }
  return { registration_id: id, name, detail, events };
}

/** Mark every event registration for a person as attended (gate scanner). */
export async function localMarkAttendance(id: string) {
  return mutateDb((db) => {
    const isCommittee = id.includes("-C-");
    const person = isCommittee
      ? db.committee_members.find((x) => x.registration_id === id)
      : db.participants.find((x) => x.registration_id === id);
    if (!person) return { error: "Registration not found." as string };
    const key = isCommittee ? "committee_member_id" : "participant_id";
    let count = 0;
    for (const r of db.event_registrations) {
      if (r[key] === person.id) {
        r.attended = true;
        r.attended_at = new Date().toISOString();
        count++;
      }
    }
    return { name: person.name, count };
  });
}

export async function localGetStats() {
  const db = await getDb();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const isToday = (iso: string) => new Date(iso) >= todayStart;

  const revenue = db.payments
    .filter((p) => p.status === "verified")
    .reduce((s, p) => s + Number(p.amount), 0);
  const pendingRevenue = db.payments
    .filter((p) => p.status === "pending")
    .reduce((s, p) => s + Number(p.amount), 0);

  const activity = [
    ...db.participants.map((p) => ({
      kind: "participant" as const,
      title: p.name,
      detail: p.school,
      id: p.registration_id,
      at: p.created_at,
    })),
    ...db.committee_members.map((m) => ({
      kind: "committee" as const,
      title: m.name,
      detail: volunteerRoleSummary(m),
      id: m.registration_id,
      at: m.created_at,
    })),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 8);

  return {
    participants: db.participants.length,
    participantsToday: db.participants.filter((p) => isToday(p.created_at)).length,
    committee: db.committee_members.length,
    committeeToday: db.committee_members.filter((m) => isToday(m.created_at)).length,
    pendingCommittee: db.committee_members.filter((m) => m.status === "pending").length,
    revenue,
    pendingRevenue,
    pendingPayments: db.payments.filter((p) => p.status === "pending").length,
    images: db.processed_images.length,
    activity,
  };
}

export async function localGetCharts() {
  const db = await getDb();
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const daily: { date: string; label: string; count: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    daily.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      count: 0,
    });
  }
  for (const row of [...db.participants, ...db.committee_members]) {
    const day = daily.find((d) => d.date === row.created_at.slice(0, 10));
    if (day) day.count += 1;
  }

  const perEventMap = new Map<string, number>();
  for (const r of db.event_registrations) {
    const title = db.events.find((e) => e.id === r.event_id)?.title ?? "Unknown";
    perEventMap.set(title, (perEventMap.get(title) ?? 0) + 1);
  }

  return {
    daily,
    perEvent: [...perEventMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  };
}
