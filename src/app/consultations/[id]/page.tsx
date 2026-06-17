import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, ShieldCheck, Clock, Coins, CalendarCheck } from "lucide-react";
import { BookingForm } from "@/app/consultations/[id]/booking-form";
import { getWallet } from "@/app/actions/wallet";

export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: { id: string } }) {
  const consultant = await prisma.consultantProfile.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          image: true,
          bio: true,
        }
      },
      availabilities: true,
    }
  });

  if (!consultant) {
    notFound();
  }

  const walletResult = await getWallet();
  const balance = walletResult.wallet ? Number(walletResult.wallet.coinBalance) : 0;

  // Pricing logic: For now, fixed price per session
  const sessionPrice = consultant.consultationFee ? Number(consultant.consultationFee) : 500;

  return (
    <div className="min-h-screen bg-muted/20 py-20">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Profile Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-subtle shadow-xl overflow-hidden rounded-3xl">
              <div className="h-24 bg-primary" />
              <CardContent className="pt-0 -mt-12 text-center pb-8 px-6">
                <div className="w-24 h-24 bg-background rounded-full mx-auto flex items-center justify-center border-4 border-background shadow-lg overflow-hidden mb-4">
                  {consultant.avatarCloudinaryId ? (
                    <img 
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_300,h_300,c_fill,g_face/${consultant.avatarCloudinaryId}`} 
                      alt={consultant.user.name || ""} 
                      className="w-full h-full object-cover" 
                    />
                  ) : consultant.user.image ? (
                    <img src={consultant.user.image || ""} alt={consultant.user.name ?? undefined} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-muted-foreground" />
                  )}
                </div>

                <h1 className="text-2xl font-black uppercase tracking-tight">{consultant.user.name}</h1>
                <p className="text-sm font-bold text-primary uppercase tracking-widest mt-1">{consultant.jobTitle}</p>
                <Badge variant="secondary" className="mt-4 bg-primary/10 text-primary border-none text-[10px] uppercase tracking-widest">
                  {consultant.department || "Consultant"}
                </Badge>
                
                <div className="mt-8 text-left space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <ShieldCheck className="w-3 h-3" />
                      About the Specialist
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground font-medium">
                      {consultant.user.bio || "No biography provided yet. This specialist is a certified member of our professional network."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-subtle rounded-3xl bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-black uppercase tracking-widest text-primary/60">Your Balance</p>
                  <Coins className="w-4 h-4 text-primary" />
                </div>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-black text-primary">{balance}</p>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60">Coins</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Booking Form */}
          <div className="lg:col-span-2">
            <Card className="border-subtle shadow-xl rounded-3xl">
              <CardHeader className="border-b border-subtle p-8 bg-muted/10">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary/10 rounded-2xl">
                    <CalendarCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-black uppercase tracking-tight">Schedule Your Session</CardTitle>
                    <p className="text-sm text-muted-foreground font-medium">Choose your preferred time slot and confirm booking.</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <BookingForm 
                  consultantId={consultant.id} 
                  availabilities={consultant.availabilities}
                  price={sessionPrice}
                  balance={balance}
                />
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
