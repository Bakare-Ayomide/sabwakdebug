import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(req, path);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return handleRequest(req, path);
}

async function handleRequest(req: NextRequest, path: string[]) {
  const searchParams = req.nextUrl.searchParams.toString();
  const posthogPath = path.join("/");
  const url = `https://us.i.posthog.com/${posthogPath}${
    searchParams ? `?${searchParams}` : ""
  }`;

  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("connection");

  try {
    const response = await fetch(url, {
      method: req.method,
      headers: headers,
      body: req.method === "POST" ? await req.blob() : undefined,
      duplex: "half",
    } as any);

    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete("content-encoding");

    return new NextResponse(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[POSTHOG_PROXY_ERROR]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
