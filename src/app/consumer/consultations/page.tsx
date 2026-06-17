import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CalendarDays, Video, Clock, User } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ConsumerConsultationsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session) return null;

  const consultations = await prisma.consultation.findMany({
    where: { patientId: session.user.id },
    include: {
      consultant: {
        include: {
          user: { select: { name: true, image: true } }
        }
      }
    },
    orderBy: { scheduledAt: 'desc' }
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Your Sessions</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Access your upcoming medical consultations and specialist meetings.
          </p>
        </div>
        <Button variant="outline" className="rounded-xl font-bold uppercase tracking-widest text-xs h-12">
          <Link href="/consultations">Browse Network</Link>
        </Button>
      </div>

      {consultations.length === 0 ? (
        <Card className="border-dashed bg-muted/20">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <CalendarDays className="w-16 h-16 text-muted-foreground opacity-20" />
            <h3 className="text-xl font-bold uppercase tracking-tight">No Appointments Yet</h3>
            <p className="text-muted-foreground max-w-sm">
              You haven't booked any consultations. Connect with our specialists to start your wellness journey.
            </p>
            <Button className="rounded-xl">
              <Link href="/consultations">View Available Consultants</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {consultations.map((consultation) => (
            <Card key={consultation.id} className="border-subtle shadow-lg hover:shadow-xl transition-all relative overflow-hidden group bg-background">
              <div className={`absolute top-0 left-0 w-1 h-full transition-all group-hover:w-2 ${
                consultation.status === 'SCHEDULED' ? 'bg-primary' : 
                consultation.status === 'COMPLETED' ? 'bg-green-500' : 'bg-muted-foreground'
              }`} />
              <CardHeader className="bg-muted/10 pb-4 px-6 border-b border-subtle/50">
                <div className="flex justify-between items-start mb-3">
                  <Badge variant="outline" className="bg-background text-[10px] uppercase tracking-widest border-subtle">
                    {consultation.status}
                  </Badge>
                  <p className="text-[10px] font-black text-muted-foreground">#{consultation.id.slice(-6).toUpperCase()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-subtle">
                    {consultation.consultant.user.image ? (
                      <img src={consultation.consultant.user.image} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-base font-black uppercase tracking-tight">
                      {consultation.consultant.user.name}
                    </CardTitle>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                      {consultation.consultant.jobTitle}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-bold">{format(new Date(consultation.scheduledAt), "PPP")}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground pl-7">
                    <span className="font-medium bg-muted px-2 py-0.5 rounded text-xs uppercase tracking-tighter">
                      at {format(new Date(consultation.scheduledAt), "p")}
                    </span>
                  </div>
                </div>

                {consultation.meetingLink ? (
                  <Button className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20 h-11 p-0">
                    <a href={consultation.meetingLink} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full h-full">
                      <Video className="w-4 h-4" />
                      Join Video Call
                    </a>
                  </Button>
                ) : consultation.status === 'SCHEDULED' ? (
                  <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-center">
                    <p className="text-[10px] font-black uppercase text-amber-600">Waiting for Specialist</p>
                    <p className="text-[9px] font-medium text-amber-600/80">Link will appear here before session</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
