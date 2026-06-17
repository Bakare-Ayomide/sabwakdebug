import { getConsultants } from "@/app/actions/consultants";
import { AddConsultantModal } from "./add-consultant-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stethoscope, Mail, Phone, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminConsultantsPage() {
  const result = await getConsultants();
  const consultants = result.consultants || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Consultant Roster</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage medical professionals and specialists on the platform.</p>
        </div>
        <AddConsultantModal />
      </div>

      {consultants.length === 0 ? (
        <Card className="border-dashed bg-muted/20">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Stethoscope className="w-16 h-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-bold">No Consultants Found</h3>
            <p className="text-muted-foreground mt-2 max-w-sm">You haven't onboarded any consultants yet. Add one to generate their setup link.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {consultants.map((consultant: any) => (
            <Card key={consultant.id} className="overflow-hidden hover:shadow-lg transition-shadow border-subtle">
              <CardHeader className="bg-primary/5 border-subtle border-b pb-6 text-center">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="outline" className="bg-background text-[10px] uppercase tracking-widest">
                    {consultant.department || "General"}
                  </Badge>
                  {consultant.contactVisible && (
                    <Badge variant="secondary" className="text-[10px] uppercase tracking-widest bg-green-500/10 text-green-600">
                      Public Profile
                    </Badge>
                  )}
                </div>
                
                <div className="w-20 h-20 mx-auto bg-background rounded-full border-2 border-primary/20 p-1 mb-3 overflow-hidden">
                  {consultant.avatarCloudinaryId ? (
                    <img 
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_200,h_200,c_fill,g_face/${consultant.avatarCloudinaryId}`} 
                      alt={consultant.user.name || ""} 
                      className="w-full h-full rounded-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full bg-primary/10 rounded-full flex items-center justify-center">
                      <Stethoscope className="w-8 h-8 text-primary/40" />
                    </div>
                  )}
                </div>

                <CardTitle className="text-xl font-bold truncate">
                  {consultant.user.name || "Pending Setup"}
                </CardTitle>
                <p className="text-sm font-semibold text-primary">{consultant.jobTitle}</p>
              </CardHeader>

              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">{consultant.user.email}</span>
                </div>
                {consultant.phoneNumber && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{consultant.phoneNumber}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <CalendarDays className="w-4 h-4 shrink-0" />
                  <span>{consultant.availabilities.length} schedule block(s)</span>
                </div>
                {!consultant.user.name && (
                  <div className="mt-4 pt-4 border-t border-dashed">
                    <p className="text-xs text-amber-600 font-medium bg-amber-500/10 p-2 rounded-lg flex items-center justify-center">
                      Pending Magic Link Setup
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
