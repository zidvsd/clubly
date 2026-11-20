// Demo data for local/dev databases.
//
//   node scripts/seed-demo.mjs          insert demo data (idempotent, safe to re-run)
//   node scripts/seed-demo.mjs --reset  delete all demo_* users first (cascades to their
//                                       orgs, events, announcements, memberships, RSVPs)
//
// Every demo account can sign in with email + DEMO_PASSWORD.
// Only rows with ids starting with "demo_" are created or deleted, plus memberships /
// join requests / RSVPs of demo users inside the two existing orgs.

import { config } from "dotenv"
import postgres from "postgres"
import { hashPassword } from "better-auth/crypto"

config({ path: ".env.local", quiet: true })

const DEMO_PASSWORD = "Waddlr-demo-2026"
const SCHOOL = "City College of Calamba"

// existing orgs
const CS_ORG = "org_01k2x8m7q9v3"
const CSG_ORG = "org_01k2x9r4m8p7"

const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 1, onnotice: () => {} })

const now = new Date()
const at = (days, hour = 9, minute = 0) => {
  const d = new Date(now)
  d.setUTCDate(d.getUTCDate() + days)
  d.setUTCHours(hour - 8, minute, 0, 0) // hour given in Asia/Manila (UTC+8)
  return d
}
const logo = (bg, text) => `https://placehold.co/256x256/${bg}/ffffff/png?text=${encodeURIComponent(text)}`
const header = (bg) => `https://placehold.co/1200x320/${bg}/${bg}/png`

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------
const students = [
  ["01", "Bea Villanueva", "beavillanueva", "she/her", 2027, "Civil engineering student and bridge-design nerd."],
  ["02", "Carlo Dizon", "carlodizon", "he/him", 2028, "Mechanical engineering, robotics, and too much coffee."],
  ["03", "Andrea Lim", "andrealim", "she/her", 2027, "Electrical engineering student. Solar power advocate."],
  ["04", "Miguel Torres", "migueltorres", "he/him", 2029, "Environmental science major who organizes tree-planting drives."],
  ["05", "Kaye Bautista", "kayebautista", "she/her", 2028, "Photographer, theater kid, part-time barista."],
  ["06", "Paolo Navarro", "paolonavarro", "he/him", 2027, "Business administration student running a small print shop."],
  ["07", "Trisha Ramos", "trisharamos", "she/her", 2028, "Marketing student. Loves pitch competitions."],
  ["08", "Jerome Castillo", "jeromecastillo", "he/him", 2029, "Computer engineering freshman getting into hardware."],
  ["09", "Nicole Aquino", "nicoleaquino", "she/her", 2027, "Music and theater. Choir section leader."],
  ["10", "Rafael Domingo", "rafaeldomingo", "he/him", 2028, "Dancer and choreographer for the campus dance troupe."],
  ["11", "Isabel Fernandez", "isabelfernandez", "she/her", 2027, "Biology student and sustainability volunteer."],
  ["12", "Luis Pascual", "luispascual", "they/them", 2028, "Visual arts student. Film cameras and street photography."],
].map(([n, name, username, pronouns, year, bio]) => ({
  id: `demo_user_${n}`,
  name,
  email: `${username}@demo.waddlr.test`,
  username,
  pronouns,
  year,
  bio,
}))
const u = (n) => `demo_user_${n}`

// ---------------------------------------------------------------------------
// Organizations (owner is always also an organization_admin member)
// ---------------------------------------------------------------------------
const orgs = [
  {
    id: "demo_org_eng",
    name: "Engineering Society",
    slug: "engineering-society",
    description:
      "The home organization of engineering students. We run design challenges, industry talks, and review sessions for board exams.",
    color: "1d4ed8",
    abbr: "ES",
    visibility: "public",
    joinPolicy: "open",
    owner: u("01"),
    officers: [u("02"), u("03")],
    members: [u("04"), u("06"), u("08"), "user_dummy_003"],
  },
  {
    id: "demo_org_arts",
    name: "Performing Arts Guild",
    slug: "performing-arts-guild",
    description:
      "Theater, choir, and dance under one roof. Auditions every semester, two major productions a year.",
    color: "9d174d",
    abbr: "PAG",
    visibility: "public",
    joinPolicy: "approval_required",
    owner: u("09"),
    officers: [u("10")],
    members: [u("02"), u("05"), u("11"), u("12"), "user_dummy_002"],
  },
  {
    id: "demo_org_biz",
    name: "Young Entrepreneurs Circle",
    slug: "young-entrepreneurs-circle",
    description:
      "For students who want to start something. Pitch nights, mentorship with local founders, and a campus market every quarter.",
    color: "b45309",
    abbr: "YEC",
    visibility: "public",
    joinPolicy: "approval_required",
    owner: u("06"),
    officers: [u("07")],
    members: [u("01"), u("09"), u("12"), "user_dummy_005"],
  },
  {
    id: "demo_org_green",
    name: "Green Campus Initiative",
    slug: "green-campus-initiative",
    description:
      "Student-led sustainability projects: campus recycling, tree planting, and a monthly clean-up of the lake shore.",
    color: "15803d",
    abbr: "GCI",
    visibility: "public",
    joinPolicy: "open",
    owner: u("11"),
    officers: [u("04")],
    members: [u("03"), u("08"), u("10"), "user_dummy_001", "user_dummy_004"],
  },
  {
    id: "demo_org_photo",
    name: "Lens & Light Photography Club",
    slug: "lens-and-light",
    description: "A small, invite-only club for film and digital photographers. Photo walks every other Saturday.",
    color: "334155",
    abbr: "L&L",
    visibility: "unlisted",
    joinPolicy: "invite_only",
    owner: u("12"),
    officers: [u("05")],
    members: [u("07"), u("10")],
  },
]

// demo students joining the two existing orgs
const existingOrgMembers = [
  [CSG_ORG, u("03"), "officer"],
  [CSG_ORG, u("07"), "officer"],
  [CSG_ORG, u("01"), "member"],
  [CSG_ORG, u("02"), "member"],
  [CSG_ORG, u("04"), "member"],
  [CSG_ORG, u("06"), "member"],
  [CSG_ORG, u("09"), "member"],
  [CSG_ORG, u("11"), "member"],
  [CS_ORG, u("02"), "member"],
  [CS_ORG, u("08"), "member"],
]

const joinRequests = [
  ["demo_jr_01", u("10"), "demo_org_eng", "pending", "I want to join the robotics design challenge team."],
  ["demo_jr_02", u("03"), "demo_org_arts", "pending", "I sang in my high school choir and would love to audition."],
  ["demo_jr_03", u("08"), "demo_org_biz", "pending", "I have an idea for a campus delivery service."],
  ["demo_jr_04", u("02"), "demo_org_biz", "rejected", "Interested in the campus market."],
  ["demo_jr_05", u("12"), CSG_ORG, "pending", null],
  ["demo_jr_06", u("05"), CSG_ORG, "pending", "I'd like to help document student government events."],
  ["demo_jr_07", u("04"), CS_ORG, "pending", "Learning Python on my own and want to join the workshops."],
]

// ---------------------------------------------------------------------------
// Events: [id, org, title, description, location, startDays, startHour, hours, status, createdBy]
// negative days = already happened
// ---------------------------------------------------------------------------
const events = [
  ["demo_ev_eng_1", "demo_org_eng", "Bridge Building Challenge", "Teams of four build popsicle-stick bridges. Heaviest load wins. Materials provided.", "Engineering Building Lobby", 9, 13, 4, "published", u("01")],
  ["demo_ev_eng_2", "demo_org_eng", "Board Exam Review: Mathematics", "Saturday review session covering calculus and differential equations.", "Room E-204", 16, 8, 4, "published", u("02")],
  ["demo_ev_eng_3", "demo_org_eng", "Industry Talk: Careers in Renewable Energy", "Engineers from a local solar company share what their day-to-day looks like.", "Audio Visual Room", -12, 14, 2, "published", u("03")],
  ["demo_ev_eng_4", "demo_org_eng", "Engineering Week Planning", "Officer-only planning meeting for Engineering Week.", "Org Office", 30, 15, 2, "draft", u("01")],

  ["demo_ev_arts_1", "demo_org_arts", "Winter Showcase", "Our end-of-semester showcase featuring the choir, dance troupe, and a one-act play. Free admission.", "College Auditorium", 22, 18, 3, "published", u("09")],
  ["demo_ev_arts_2", "demo_org_arts", "Open Auditions: Spring Production", "Prepare a one-minute monologue or 16 bars of a song.", "Music Room", 40, 13, 5, "published", u("10")],
  ["demo_ev_arts_3", "demo_org_arts", "Dance Workshop: Contemporary Basics", "Beginner-friendly. Wear comfortable clothes.", "Gymnasium", -5, 16, 2, "published", u("10")],
  ["demo_ev_arts_4", "demo_org_arts", "Outdoor Choir Concert", "Cancelled due to the typhoon forecast. We'll announce a new date soon.", "Campus Grounds", 3, 17, 2, "cancelled", u("09")],

  ["demo_ev_biz_1", "demo_org_biz", "Pitch Night", "Five minutes, three slides, one panel of local founders. Winner gets seed funding for a campus pop-up.", "Business Building Room B-101", 12, 17, 3, "published", u("06")],
  ["demo_ev_biz_2", "demo_org_biz", "Campus Holiday Market", "Student-run booths selling food, crafts, and prints. Booth slots are first come, first served.", "Main Quadrangle", 25, 10, 8, "published", u("07")],
  ["demo_ev_biz_3", "demo_org_biz", "Workshop: Pricing Your Product", "How to price something you make, with real examples from student businesses.", "Room B-203", -20, 15, 2, "published", u("06")],

  ["demo_ev_green_1", "demo_org_green", "Lake Shore Clean-Up", "Monthly clean-up. Gloves and sacks provided; bring water and a hat.", "Meet at the Main Gate", 7, 6, 4, "published", u("11")],
  ["demo_ev_green_2", "demo_org_green", "Tree Planting Drive", "Planting 200 native seedlings with the city environment office.", "Barangay Reforestation Site", 35, 7, 5, "published", u("04")],
  ["demo_ev_green_3", "demo_org_green", "Recycling Station Launch", "We set up sorting stations in every building. Thanks to everyone who came!", "Student Center", -9, 10, 2, "published", u("11")],

  ["demo_ev_photo_1", "demo_org_photo", "Photo Walk: Old Town", "Golden-hour walk through the old town plaza. Any camera welcome, phones included.", "Town Plaza", 5, 15, 3, "published", u("12")],
  ["demo_ev_photo_2", "demo_org_photo", "Darkroom Night", "Develop your own black-and-white film. Limited to 8 people.", "Fine Arts Studio", 19, 18, 3, "draft", u("05")],

  ["demo_ev_csg_1", CSG_ORG, "Student Council Town Hall", "Open forum on the proposed library hours extension and the new student ID system.", "College Auditorium", 10, 14, 2, "published", u("03")],
  ["demo_ev_csg_2", CSG_ORG, "Leadership Training Seminar", "For class representatives and org officers: running meetings, budgets, and events.", "Conference Room A", 28, 9, 6, "published", u("07")],
  ["demo_ev_csg_3", CSG_ORG, "Foundation Day Celebration", "A day of games, food stalls, and performances from every organization.", "Main Quadrangle", -15, 8, 9, "published", u("03")],
]

// [id, org, title, body, eventId|null, createdBy, daysAgo]
const announcements = [
  ["demo_ann_eng_1", "demo_org_eng", "Bridge Building Challenge registration is open", "Form a team of four and register at the org office before Friday. Each team gets a materials kit on the day of the challenge.", "demo_ev_eng_1", u("01"), 2],
  ["demo_ann_eng_2", "demo_org_eng", "Thank you for coming to the renewable energy talk", "Slides from the talk are posted in the group chat. We'll invite the speakers back next semester for a site visit.", "demo_ev_eng_3", u("03"), 11],
  ["demo_ann_eng_3", "demo_org_eng", "Review sessions every Saturday", "Starting this month we run board exam review sessions every Saturday morning. Open to all engineering students, not just members.", "demo_ev_eng_2", u("02"), 4],

  ["demo_ann_arts_1", "demo_org_arts", "Winter Showcase rehearsal schedule", "Full cast rehearsals are Tuesdays and Thursdays, 5 to 8 PM, in the auditorium. Attendance is required for everyone performing.", "demo_ev_arts_1", u("09"), 3],
  ["demo_ann_arts_2", "demo_org_arts", "Outdoor concert cancelled", "Because of the typhoon forecast, the outdoor choir concert is cancelled. We'll share a new date once the weather clears.", "demo_ev_arts_4", u("09"), 1],

  ["demo_ann_biz_1", "demo_org_biz", "Pitch Night: submissions close soon", "Send your three-slide deck to the officers by Wednesday. Five teams will be shortlisted to pitch live.", "demo_ev_biz_1", u("07"), 2],
  ["demo_ann_biz_2", "demo_org_biz", "Holiday Market booth slots", "We have 24 booth slots. Reserve one through the officers; priority goes to members who haven't had a booth this year.", "demo_ev_biz_2", u("06"), 6],

  ["demo_ann_green_1", "demo_org_green", "Recycling stations are live", "Every building now has a sorting station for paper, plastic, and cans. Please rinse bottles before dropping them in.", "demo_ev_green_3", u("11"), 8],
  ["demo_ann_green_2", "demo_org_green", "Volunteers needed for the tree planting drive", "We need 40 volunteers. Transport from campus is provided. Sign up by replying to this post or messaging an officer.", "demo_ev_green_2", u("04"), 1],

  ["demo_ann_photo_1", "demo_org_photo", "Photo walk this weekend", "Meet at the town plaza fountain. We'll end at the cafe on the corner for a print swap.", "demo_ev_photo_1", u("12"), 1],

  ["demo_ann_csg_1", CSG_ORG, "Town Hall: library hours extension", "The council is proposing to keep the library open until 10 PM during finals. Come to the town hall and tell us what you think.", "demo_ev_csg_1", u("03"), 3],
  ["demo_ann_csg_2", CSG_ORG, "Foundation Day recap", "Thank you to every organization that set up a booth. Photos are up on the council page.", "demo_ev_csg_3", u("07"), 14],

  ["demo_ann_cs_1", CS_ORG, "Study group for data structures", "A few members are starting a weekly study group for data structures. Join us Wednesdays in Computer Laboratory 2.", null, "user_dummy_002", 5],
]

// ---------------------------------------------------------------------------

async function main() {
  const reset = process.argv.includes("--reset")
  const passwordHash = await hashPassword(DEMO_PASSWORD)

  await sql.begin(async (tx) => {
    if (reset) {
      const r = await tx`delete from "user" where id like 'demo\_%'`
      console.log(`reset: deleted ${r.count} demo users (and everything they owned)`)
    }

    await tx`insert into "user" ${tx(
      students.map((s) => ({ id: s.id, name: s.name, email: s.email, email_verified: true, role: "user" }))
    )} on conflict do nothing`

    await tx`insert into account ${tx(
      students.map((s) => ({
        id: `demo_acct_${s.id.slice(-2)}`,
        account_id: s.id,
        provider_id: "credential",
        user_id: s.id,
        password: passwordHash,
        updated_at: now,
      }))
    )} on conflict do nothing`

    await tx`insert into profile ${tx(
      students.map((s) => ({
        user_id: s.id,
        username: s.username,
        display_name: s.name,
        bio: s.bio,
        pronouns: s.pronouns,
        school: SCHOOL,
        graduation_year: s.year,
        onboarding_completed: true,
      }))
    )} on conflict do nothing`

    await tx`insert into organization ${tx(
      orgs.map((o) => ({
        id: o.id,
        name: o.name,
        slug: o.slug,
        description: o.description,
        logo_url: logo(o.color, o.abbr),
        header_url: header(o.color),
        visibility: o.visibility,
        join_policy: o.joinPolicy,
        owner_id: o.owner,
      }))
    )} on conflict do nothing`

    const memberships = [
      ...orgs.flatMap((o) => [
        [o.id, o.owner, "organization_admin"],
        ...o.officers.map((id) => [o.id, id, "officer"]),
        ...o.members.map((id) => [o.id, id, "member"]),
      ]),
      ...existingOrgMembers,
    ]
    await tx`insert into organization_member ${tx(
      memberships.map(([orgId, userId, role], i) => ({
        id: `demo_mem_${String(i + 1).padStart(3, "0")}`,
        user_id: userId,
        organization_id: orgId,
        role,
        joined_at: at(-60 + i),
      }))
    )} on conflict do nothing`

    await tx`insert into organization_join_request ${tx(
      joinRequests.map(([id, userId, orgId, status, message]) => ({
        id,
        user_id: userId,
        organization_id: orgId,
        status,
        message,
        reviewed_by_id: status === "pending" ? null : orgs.find((o) => o.id === orgId)?.owner ?? null,
        reviewed_at: status === "pending" ? null : at(-2),
      }))
    )} on conflict do nothing`

    await tx`insert into event ${tx(
      events.map(([id, orgId, title, description, location, days, hour, hours, status, createdBy]) => ({
        id,
        organization_id: orgId,
        title,
        description,
        location,
        starts_at: at(days, hour),
        ends_at: at(days, hour + hours),
        status,
        created_by: createdBy,
        created_at: at(Math.min(days, 0) - 14),
      }))
    )} on conflict do nothing`

    await tx`insert into announcement ${tx(
      announcements.map(([id, orgId, title, body, eventId, createdBy, daysAgo]) => ({
        id,
        organization_id: orgId,
        title,
        body,
        event_id: eventId,
        created_by: createdBy,
        created_at: at(-daysAgo, 10),
        updated_at: at(-daysAgo, 10),
      }))
    )} on conflict do nothing`

    // RSVPs: members of each org RSVP to its published events
    const memberIds = new Map()
    for (const [orgId, userId] of memberships) {
      if (!memberIds.has(orgId)) memberIds.set(orgId, [])
      memberIds.get(orgId).push(userId)
    }
    const rsvps = events
      .filter((e) => e[8] === "published")
      .flatMap((e, ei) =>
        (memberIds.get(e[1]) ?? [])
          .filter((_, mi) => (mi + ei) % 3 !== 0) // not everyone responds
          .map((userId, mi) => ({ event_id: e[0], user_id: userId, status: (mi + ei) % 4 === 0 ? "interested" : "going" }))
      )
    await tx`insert into event_rsvp ${tx(rsvps)} on conflict do nothing`

    // Data fix: these two student-government posts were filed under the CS org
    // and written by someone who isn't a CS member.
    await tx`update announcement set organization_id = ${CSG_ORG}
             where id in ('announcement_01k2x9r4m11', 'announcement_01k2x9r4m12') and organization_id = ${CS_ORG}`
  })

  const [c] = await sql`
    select (select count(*) from "user" where id like 'demo\_%') users,
           (select count(*) from organization) orgs,
           (select count(*) from organization_member) members,
           (select count(*) from organization_join_request) join_requests,
           (select count(*) from event) events,
           (select count(*) from announcement) announcements,
           (select count(*) from event_rsvp) rsvps`
  console.log("totals:", c)
  console.log(`\nDemo login: any ${students[0].email.replace(/^[^@]+/, "<username>")} / ${DEMO_PASSWORD}`)
  console.log(`e.g. ${students[0].email} (owner of Engineering Society)`)
}

main()
  .catch((e) => {
    console.error("seed failed, nothing was written:", e.message)
    process.exitCode = 1
  })
  .finally(() => sql.end())
