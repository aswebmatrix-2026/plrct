import { crud } from "@/lib/crud";
import M from "@/models/CalendarEvent";

export const { PUT, DELETE } = crud(M);
