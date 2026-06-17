import { getConsultantDashboard } from "@/app/actions/consultations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CalendarDays, Video, Clock } from "lucide-react";
import { ManageConsultationModal } from "./manage-consultation-modal";

export const dynamic = "force-dynamic";

export default async function ConsultantDashboard() {
  const result = await getConsultantDashboard();
  
  if (result.error || !result.profile) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Failed to load dashboard. Ensure your profile is properly set up.
      </div>
    );
  }

  const { profile } = result;
  
  const upcoming = profile.consultations.filter((c: any) => c.status === "SCHEDULED" || c.status === "RESCHEDULED");
  const past = profile.consultations.filter((c: any) => c.status === "COMPLETED" || c.status === "CANCELLED");

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Queue Management</h1>
        <p className="text-muted-foreground font-medium mt-1">
          Welcome back, {profile.jobTitle}. You have {upcoming.length} upcoming appointments.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase tracking-widest text-primary/80 border-b border-subtle pb-2">Upcoming Consultations</h2>
        {upcoming.length === 0 ? (
          <Card className="border-dashed bg-muted/20">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <CalendarDays className="w-12 h-12 mb-4 opacity-50" />
              <p>Your queue is empty right now.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map((consultation: any) => (
              <Card key={consultation.id} className="border-subtle shadow-md hover:shadow-xl transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary group-hover:w-2 transition-all" />
                <CardHeader className="bg-primary/5 pb-4">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="bg-background text-[10px] uppercase tracking-widest">
                      {consultation.status}
                    </Badge>
                    <Badge variant={consultation.paymentMethod === "COINS" ? "default" : "secondary"} className="text-[10px] uppercase tracking-widest">
                      {consultation.paymentMethod}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold mt-3">{consultation.patient.name || consultation.patient.email}</CardTitle>
                </CardHeader>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-semibold text-foreground">
                      {format(new Date(consultation.scheduledAt), "PPP 'at' p")}
                    </span>
                  </div>
                  {consultation.meetingLink ? (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Video className="w-4 h-4 text-blue-500 shrink-0" />
                      <a href={consultation.meetingLink} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline truncate">
                        {consultation.meetingLink}
                      </a>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-sm text-amber-600/80">
                      <Video className="w-4 h-4 shrink-0" />
                      <span>No meeting link added yet</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-subtle">
                    <ManageConsultationModal consultation={consultation} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
