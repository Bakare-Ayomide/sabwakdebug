import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProfileForm } from "./profile-form";

export default async function ConsumerProfilePage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, bio: true, email: true }
  });

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Profile Settings</h1>
          <p className="text-muted-foreground font-medium">Update your personal information and bio.</p>
        </div>
      </div>

      <ProfileForm initialData={user} />
    </div>
  );
}
