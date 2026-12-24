"use client";
import { useEffect, useState } from "react";
import "../content.css";
const empty = { title: "", type: "Academic", startDate: "", endDate: "", program: "", session: "2026-27", description: "" };
const labels = { title: "Event title *", startDate: "Start date *", endDate: "End date", program: "Program (e.g. B.Tech)", session: "Session", description: "Details" };

export default function CalendarAdmin() {
  const [list, setList] = useState([]);
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");
  const load = () => fetch("/api/calendar").then((r) => r.json()).then((d) => Array.isArray(d) ? setList(d) : setMsg(d.error));
  useEffect(() => { load(); }, []);
  async function send(method, url, body) {
    const r = await fetch(url, { method, body: body && JSON.stringify(body) });
    if (!r.ok) return setMsg((await r.json()).error);
    setMsg("Saved"); setF(empty); load();
  }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="cm">
      <h1>Academic Calendar</h1>
      {Object.entries(labels).map(([k, l]) => (
        <label key={k}>{l}<input type={k.endsWith("Date") ? "date" : "text"} value={f[k] || ""} onChange={set(k)} /></label>
      ))}
      <label>Type<select value={f.type} onChange={set("type")}>{["Academic", "Exam", "Holiday", "Event", "Admission"].map((t) => <option key={t}>{t}</option>)}</select></label>
      <button onClick={() => f.title && f.startDate ? send(f._id ? "PUT" : "POST", f._id ? `/api/calendar/${f._id}` : "/api/calendar", f) : setMsg("Title and start date are required")}>{f._id ? "Update" : "Add event"}</button>
      <button className="red" onClick={() => setF(empty)}>Clear</button> {msg}
      {list.map((e) => (
        <div className="row" key={e._id}>
          <span><b>{e.title}</b> · {e.startDate} · {e.type}</span>
          <span><button onClick={() => setF({ ...empty, ...e })}>Edit</button><button className="red" onClick={() => confirm("Delete?") && send("DELETE", `/api/calendar/${e._id}`)}>Delete</button></span>
        </div>
      ))}
    </div>
  );
}
