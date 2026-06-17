import { getConsultants } from "@/app/actions/consultants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stethoscope, User, MapPin, Star, CalendarCheck } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ConsultationDirectoryPage() {
  const result = await getConsultants();
  const consultants = result.consultants || [];

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      <div className="bg-primary py-20 text-primary-foreground">
        <div className="container mx-auto px-4 text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">Professional Network</h1>
          <p className="text-lg md:text-xl font-medium opacity-80 max-w-2xl mx-auto">
            Book private sessions with our certified health professionals and wellness specialists.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {consultants.length === 0 ? (
            <Card className="col-span-full border-subtle p-20 text-center space-y-4 bg-background">
              <Stethoscope className="w-16 h-16 mx-auto text-muted-foreground opacity-20" />
              <h2 className="text-2xl font-bold uppercase tracking-tight">No Specialists Available</h2>
              <p className="text-muted-foreground max-w-sm mx-auto">
                We are currently expanding our professional network. Please check back soon.
              </p>
            </Card>
          ) : (
            consultants.map((consultant: any) => (
              <Card key={consultant.id} className="border-subtle overflow-hidden hover:shadow-2xl transition-all duration-300 group bg-background">
                <div className="h-2 bg-primary/20" />
                <CardHeader className="pt-8 pb-4 px-8 text-center space-y-4">
                  <div className="w-24 h-24 bg-primary/10 rounded-full mx-auto flex items-center justify-center border-4 border-background shadow-lg overflow-hidden">
                    {consultant.avatarCloudinaryId ? (
                      <img 
                        src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_300,h_300,c_fill,g_face/${consultant.avatarCloudinaryId}`} 
                        alt={consultant.user.name || ""} 
                        className="w-full h-full object-cover" 
                      />
                    ) : consultant.user.image ? (
                      <img src={consultant.user.image} alt={consultant.user.name || ""} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-primary" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <Badge className="bg-primary/10 text-primary text-[10px] uppercase tracking-widest border-none">
                      {consultant.department || "Consultant"}
                    </Badge>
                    <CardTitle className="text-2xl font-black uppercase tracking-tight group-hover:text-primary transition-colors">
                      {consultant.user.name || "Specialist"}
                    </CardTitle>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                      {consultant.jobTitle}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="px-8 pb-8 space-y-6">
                  <div className="flex items-center justify-center gap-4 py-4 border-y border-subtle">
                    <div className="text-center">
                      <p className="text-lg font-black">5.0</p>
                      <p className="text-[10px] font-black uppercase text-muted-foreground">Rating</p>
                    </div>
                    <div className="w-px h-8 bg-subtle" />
                    <div className="text-center">
                      <p className="text-lg font-black">120+</p>
                      <p className="text-[10px] font-black uppercase text-muted-foreground">Sessions</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                      <MapPin className="w-3 h-3 text-primary" />
                      <span>Remote / Virtual Clinic</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                      <CalendarCheck className="w-3 h-3 text-primary" />
                      <span>{consultant.availabilities.length} days active / week</span>
                    </div>
                  </div>

                  <Button render={<Link href={`/consultations/${consultant.id}`} />} className="w-full h-14 rounded-xl font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                    Book Session
                  </Button>
                </CardContent>
              </Card>
            ))
          )}

        </div>
      </div>
    </div>
  );
}
