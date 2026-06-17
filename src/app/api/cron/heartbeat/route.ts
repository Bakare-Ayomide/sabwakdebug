import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  return handleHeartbeat(req);
}

export async function POST(req: NextRequest) {
  return handleHeartbeat(req);
}

async function handleHeartbeat(req: NextRequest) {

  // Optional: check for cron authorization secret
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const start = performance.now();
  let status = "Healthy";
  let latency = 0;
  
  try {
    // Simple query to check database connectivity
    await prisma.$queryRaw`SELECT 1`;
    latency = Math.round(performance.now() - start);

    if (latency > 1000) {
      status = "Degraded";
    }

    // Persist successful heartbeat
    await prisma.siteHeartbeat.create({
      data: {
        dbOk: true,
        notes: `Latency: ${latency}ms`
      }
    });

  } catch (error: any) {
    status = "Down";
    
    // Persist failed heartbeat
    await prisma.siteHeartbeat.create({
      data: {
        dbOk: false,
        notes: `ERROR: ${error.message}`
      }
    }).catch(e => console.error("Could not save failed heartbeat to DB:", e));
    
    // Attempt to send an alert email

    if (process.env.ADMIN_ALERT_EMAIL) {
      await sendEmail({
        to: process.env.ADMIN_ALERT_EMAIL,
        subject: "CRITICAL: SabiWaka Database Connection Failed",
        html: `
          <h2 style="color: red;">Database Connection Error</h2>
          <p>The DB Heartbeat cron job failed to connect to the database.</p>
          <p><strong>Error details:</strong> ${error.message}</p>
          <p>Time: ${new Date().toISOString()}</p>
        `,
      });
    }

    return NextResponse.json(
      { status, error: error.message },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status,
    latencyMs: latency,
    timestamp: new Date().toISOString(),
  });
}
