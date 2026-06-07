import { getAgencyProfile } from "@/actions/settings";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const profile = await getAgencyProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your agency profile and AI personalization
        </p>
      </div>
      <SettingsForm profile={profile} />
    </div>
  );
}
