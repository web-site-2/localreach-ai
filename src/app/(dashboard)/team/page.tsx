import { getTeamMembers } from "@/actions/team";
import { TeamManagement } from "@/components/team/team-management";

export default async function TeamPage() {
  const members = await getTeamMembers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
        <p className="text-muted-foreground">
          Manage team members, roles, and permissions
        </p>
      </div>
      <TeamManagement members={members} />
    </div>
  );
}
