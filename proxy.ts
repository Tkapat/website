import { NextResponse, type NextRequest } from "next/server";

/** Legacy /Projects URL -> /projects, without touching the canonical route. */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/Projects") {
    const url = request.nextUrl.clone();
    url.pathname = "/projects";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/Projects",
};
