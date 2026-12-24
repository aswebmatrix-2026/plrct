import { dbConnect } from "@/lib/mongodb";
import CalendarEvent from "@/models/CalendarEvent";
import "../blog/blog.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Academic Calendar | Pt. L.R. College of Technology", description: "Semester dates, examinations, holidays and events." };
const date = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function AcademicCalendar() {
  await dbConnect();
  const events = await CalendarEvent.find().sort({ startDate: 1 }).lean();
  const months = Object.groupBy(events, (e) => new Date(e.startDate).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }));
  return (
    <main className="pb">
      <header className="pb-hero"><h1>Academic Calendar</h1><p>Semester dates, examinations, holidays and events</p></header>
      <div className="pb-wrap">
        {!events.length && <p>The calendar will be published soon.</p>}
        {Object.entries(months).map(([month, list]) => (
          <section key={month}>
            <h2>{month}</h2>
            {list.map((e) => (
              <article className="pb-card" key={String(e._id)}>
                <span className="pb-date">{date(e.startDate)}{e.endDate && e.endDate !== e.startDate && ` – ${date(e.endDate)}`}</span>
                <h3>{e.title}</h3>
                <p>{[e.type, e.program, e.session].filter(Boolean).join(" · ")}</p>
                <p>{e.description}</p>
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
