import { getConsultantDashboard } from "@/app/actions/consultations";
import { AvailabilityForm } from "./availability-form";

export const dynamic = "force-dynamic";

export default async function AvailabilityPage() {
  const result = await getConsultantDashboard();
  
  if (result.error || !result.profile) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Failed to load availability settings.
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Availability Matrix</h1>
        <p className="text-muted-foreground font-medium mt-1">
          Define your recurring weekly schedule. Patients will only see these slots as bookable.
        </p>
      </div>

      <AvailabilityForm initialAvailabilities={result.profile.availabilities} />
    </div>
  );
}
