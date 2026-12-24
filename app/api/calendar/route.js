import { crud } from "@/lib/crud";
import M from "@/models/CalendarEvent";

export const { GET, POST } = crud(M);
