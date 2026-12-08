import middleware from "next-auth/middleware";

export default middleware;

export const config = {
  // "/admin" alone was previously unprotected; login page stays public.
  matcher: ["/admin", "/admin/((?!login).*)"],
};
