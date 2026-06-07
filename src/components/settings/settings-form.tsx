"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateAgencyProfile, updateOrganization, addCustomCategory } from "@/actions/settings";
import { Loader2 } from "lucide-react";

interface SettingsFormProps {
  profile: Awaited<ReturnType<typeof import("@/actions/settings").getAgencyProfile>>;
}

export function SettingsForm({ profile }: SettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [orgForm, setOrgForm] = useState({
    name: profile?.organization.name ?? "",
    website: profile?.organization.website ?? "",
    phone: profile?.organization.phone ?? "",
    email: profile?.organization.email ?? "",
  });
  const [agencyForm, setAgencyForm] = useState({
    serviceDescription: profile?.serviceDescription ?? "",
    offer: profile?.offer ?? "",
    pricing: profile?.pricing ?? "",
    agencyInfo: profile?.agencyInfo ?? "",
  });
  const [customCategory, setCustomCategory] = useState("");

  async function handleSaveAgency() {
    setLoading(true);
    await updateAgencyProfile(agencyForm);
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSaveOrg() {
    setLoading(true);
    await updateOrganization(orgForm);
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleAddCategory() {
    if (!customCategory.trim()) return;
    await addCustomCategory(customCategory);
    setCustomCategory("");
  }

  return (
    <Tabs defaultValue="agency">
      <TabsList>
        <TabsTrigger value="agency">AI Personalization</TabsTrigger>
        <TabsTrigger value="organization">Organization</TabsTrigger>
        <TabsTrigger value="categories">Custom Categories</TabsTrigger>
      </TabsList>

      <TabsContent value="agency" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Personalization Engine</CardTitle>
            <CardDescription>
              This information is used to generate personalized outreach messages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Service Description</Label>
              <Textarea
                value={agencyForm.serviceDescription}
                onChange={(e) => setAgencyForm({ ...agencyForm, serviceDescription: e.target.value })}
                rows={3}
                placeholder="We help local businesses grow with modern websites and digital marketing..."
              />
            </div>
            <div className="space-y-2">
              <Label>Your Offer</Label>
              <Textarea
                value={agencyForm.offer}
                onChange={(e) => setAgencyForm({ ...agencyForm, offer: e.target.value })}
                rows={2}
                placeholder="Free website audit and consultation..."
              />
            </div>
            <div className="space-y-2">
              <Label>Pricing</Label>
              <Input
                value={agencyForm.pricing}
                onChange={(e) => setAgencyForm({ ...agencyForm, pricing: e.target.value })}
                placeholder="Starting at $2,500 for website redesign"
              />
            </div>
            <div className="space-y-2">
              <Label>Agency Information</Label>
              <Textarea
                value={agencyForm.agencyInfo}
                onChange={(e) => setAgencyForm({ ...agencyForm, agencyInfo: e.target.value })}
                rows={3}
                placeholder="Award-winning agency with 10+ years experience..."
              />
            </div>
            <Button onClick={handleSaveAgency} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {saved ? "Saved!" : "Save Changes"}
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="organization" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={orgForm.name}
                onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={orgForm.website}
                  onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={orgForm.phone}
                  onChange={(e) => setOrgForm({ ...orgForm, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={orgForm.email}
                onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
              />
            </div>
            <Button onClick={handleSaveOrg} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save Organization
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="categories" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Custom Business Categories</CardTitle>
            <CardDescription>
              Add custom categories for business discovery searches
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g., Dental Clinics, Yoga Studios"
              />
              <Button onClick={handleAddCategory}>Add</Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
