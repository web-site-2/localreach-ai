export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/discovery/:path*",
    "/leads/:path*",
    "/campaigns/:path*",
    "/proposals/:path*",
    "/demos/:path*",
    "/analytics/:path*",
    "/team/:path*",
    "/billing/:path*",
    "/settings/:path*",
  ],
};
