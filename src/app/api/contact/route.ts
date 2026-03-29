import { NextRequest, NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validators/contact";

const rateLimitMap = new Map<string, { count: number; firstRequestTime: number }>();

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAP_MAX_SIZE = 10_000; // prevent memory DoS

function cleanUpRateLimitEntries() {
  const now = Date.now();
  for (const [key, value] of rateLimitMap) {
    if (now - value.firstRequestTime > RATE_LIMIT_WINDOW_MS) {
      rateLimitMap.delete(key);
    }
  }
  // Hard cap: if still too large, clear oldest entries
  if (rateLimitMap.size > RATE_LIMIT_MAP_MAX_SIZE) {
    const entriesToDelete = rateLimitMap.size - RATE_LIMIT_MAP_MAX_SIZE;
    let deleted = 0;
    for (const key of rateLimitMap.keys()) {
      if (deleted >= entriesToDelete) break;
      rateLimitMap.delete(key);
      deleted++;
    }
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry) {
    rateLimitMap.set(ip, { count: 1, firstRequestTime: now });
    return false;
  }

  if (now - entry.firstRequestTime > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, firstRequestTime: now });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

export async function POST(request: NextRequest) {
  try {
    // Clean up old rate limit entries periodically
    cleanUpRateLimitEntries();

    // Get IP address from headers (prefer x-real-ip, fallback to x-forwarded-for)
    const realIp = request.headers.get("x-real-ip");
    const forwarded = request.headers.get("x-forwarded-for");
    const rawIp = realIp || (forwarded ? forwarded.split(",")[0] : "unknown");
    const ip = rawIp.trim().slice(0, 45); // limit length (IPv6 max ~45 chars)

    // Check rate limit
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Parse request body
    const body = await request.json();

    // Server-side Zod validation
    const result = contactFormSchema.safeParse(body);

    if (!result.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path.join(".");
        if (!fieldErrors[fieldName]) {
          fieldErrors[fieldName] = [];
        }
        fieldErrors[fieldName].push(issue.message);
      }

      return NextResponse.json(
        {
          message: "Validation failed. Please check your input.",
          errors: fieldErrors,
        },
        { status: 400 }
      );
    }

    // Simulate sending the message (log to console)
    console.log("Contact form submission received:", {
      name: result.data.name,
      email: result.data.email,
      subject: result.data.subject,
      message: result.data.message,
      timestamp: new Date().toISOString(),
      ip,
    });

    return NextResponse.json(
      { message: "Thank you for your message! We'll get back to you soon." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { message: "An unexpected error occurred. Please try again later." },
      { status: 500 }
    );
  }
}
