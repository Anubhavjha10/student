import type { NextRequest } from "next/server";

const BACKEND_BASE_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");

const SSO_COOKIE_NAME = "dualedge_access_token";

export async function GET(request: NextRequest): Promise<Response> {
  const authHeader = request.headers.get("authorization");
  const cookieToken = request.cookies.get(SSO_COOKIE_NAME)?.value;
  const bearerToken =
    authHeader || (cookieToken ? `Bearer ${decodeURIComponent(cookieToken)}` : "");

  if (!bearerToken) {
    return Response.json(
      { message: "Not authenticated" },
      { status: 401 }
    );
  }

  try {
    const upstream = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/me`, {
      method: "GET",
      headers: {
        authorization: bearerToken,
        accept: "application/json",
      },
      cache: "no-store",
    });

    const contentType = upstream.headers.get("content-type");
    const body = await upstream.arrayBuffer();
    return new Response(body, {
      status: upstream.status,
      headers: contentType ? { "content-type": contentType } : undefined,
    });
  } catch (err) {
    return Response.json(
      {
        message:
          err instanceof Error
            ? `Unable to reach auth server: ${err.message}`
            : "Unable to reach auth server.",
      },
      { status: 502 }
    );
  }
}
