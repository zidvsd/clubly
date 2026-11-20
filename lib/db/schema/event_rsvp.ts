import {
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core"
import { user } from "./auth"
import { event } from "./event"

// "Not going" is the absence of a row.
export const rsvpStatusEnum = pgEnum("rsvp_status", ["going", "interested"])

export const eventRsvp = pgTable(
  "event_rsvp",
  {
    eventId: text("event_id")
      .notNull()
      .references(() => event.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: rsvpStatusEnum("status").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.eventId, table.userId] }),
    // "what am I going to" lookups
    index("event_rsvp_user_id_idx").on(table.userId),
  ]
).enableRLS()
