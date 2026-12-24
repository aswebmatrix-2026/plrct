import { crud } from "@/lib/crud";
import M from "@/models/Blog";
import { cleanBlog } from "@/lib/blogClean";
export const { GET, POST } = crud(M, cleanBlog);
