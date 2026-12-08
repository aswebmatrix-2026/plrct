"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DatesheetForm from "@/components/admin/DatesheetForm";

export default function EditDatesheetPage() {
  const { id } = useParams();
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(`/api/datesheets/${id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        if (j.success) setDoc(j.data);
        else setError(j.message || "Datesheet not found");
      })
      .catch(() => alive && setError("Failed to load datesheet"));
    return () => { alive = false; };
  }, [id]);

  if (error) {
    return (
      <div className="syl-form-page">
        <p role="alert">{error}</p>
        <Link href="/admin/datesheet">← Back to datesheets</Link>
      </div>
    );
  }
  if (!doc) return <div className="syl-form-page"><p>Loading…</p></div>;
  return <DatesheetForm initial={doc} />;
}
