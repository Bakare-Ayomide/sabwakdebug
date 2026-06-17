import { getConsultantDashboard } from "@/app/actions/consultations";
import { ConsultantProfileForm } from "@/app/consultant/profile/profile-form";


export const dynamic = "force-dynamic";

export default async function ConsultantProfilePage() {
  const result = await getConsultantDashboard();
  
  if (result.error || !result.profile) {
    return <div className="p-8 text-center text-muted-foreground">Failed to load profile.</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Professional Identity</h1>
        <p className="text-muted-foreground font-medium mt-1">
          Manage your public-facing specialist profile and credentials.
        </p>
      </div>

      <ConsultantProfileForm profile={result.profile} />
    </div>
  );
}
