"use server";

/**
 * Server-side actions to fetch data from PostHog API
 */

const POSTHOG_API_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://app.posthog.com";
const PERSONAL_API_KEY = process.env.POSTHOG_PERSONAL_API_KEY;
const PROJECT_ID = process.env.POSTHOG_PROJECT_ID;

async function postHogFetch(endpoint: string) {
  if (!PERSONAL_API_KEY || !PROJECT_ID || PERSONAL_API_KEY.includes("your")) {
    throw new Error("POSTHOG_NOT_CONFIGURED");
  }

  const response = await fetch(`${POSTHOG_API_HOST}/api/projects/${PROJECT_ID}/${endpoint}`, {
    headers: {
      Authorization: `Bearer ${PERSONAL_API_KEY}`,
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`PostHog API error: ${response.statusText}`);
  }

  return response.json();
}

export async function getAdminAnalytics() {
  try {
    if (!PERSONAL_API_KEY || PERSONAL_API_KEY.includes("your")) return null;

    // Fetch Trends for specific events
    // In a new project, these might be 0, which is "True"
    const trends = await postHogFetch(`insights/trend/?insight=TRENDS&interval=month&date_from=-30d&events=[{"id":"$pageview"},{"id":"Order Completed"},{"id":"Consultation Booked"}]`);
    
    const results = trends.result || [];
    
    return {
      activeUsers: results[0]?.count || 0,
      stickiness: 0, // Requires more complex query
      topEvents: [
        { name: "Page Views", count: results[0]?.count || 0 },
        { name: "Orders", count: results[1]?.count || 0 },
        { name: "Consultations", count: results[2]?.count || 0 }
      ]
    };
  } catch (error) {
    console.error("Admin Analytics Error:", error);
    return null;
  }
}

export async function getEngineerAnalytics() {
  try {
    if (!PERSONAL_API_KEY || PERSONAL_API_KEY.includes("your")) return null;

    // Get total event volume for last 24h as a proxy for live telemetry
    const stats = await postHogFetch(`insights/trend/?insight=TRENDS&interval=hour&date_from=-24h`);
    
    const totalVolume = stats.result?.[0]?.count || 0;

    return {
      eventVolume: totalVolume,
      errorRate: 0, // Would need to track $exception events specifically
      p95Latency: 0, // Requires posthog-node property aggregation which is complex
      activeFlags: 0
    };
  } catch (error) {
    console.error("Engineer Analytics Error:", error);
    return null;
  }
}

