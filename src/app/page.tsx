import Link from "next/link";
import {
  Sparkles,
  Search,
  Mail,
  BarChart3,
  FileText,
  Globe,
  ArrowRight,
  Check,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PLAN_FEATURES } from "@/types";

const features = [
  {
    icon: Search,
    title: "Business Discovery",
    description: "Find local businesses by location and category using Google Maps integration.",
  },
  {
    icon: Zap,
    title: "AI Website Audits",
    description: "Automatically analyze websites and identify sales opportunities.",
  },
  {
    icon: Mail,
    title: "Personalized Outreach",
    description: "AI-generated unique messages for every prospect with campaign automation.",
  },
  {
    icon: BarChart3,
    title: "Sales Analytics",
    description: "Track conversions, reply rates, and revenue with advanced dashboards.",
  },
  {
    icon: FileText,
    title: "Proposal Generator",
    description: "Create professional PDF proposals in seconds with AI assistance.",
  },
  {
    icon: Globe,
    title: "Website Demos",
    description: "Generate stunning website mockups to show prospects before they buy.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">LocalReach AI</span>
          </div>
          <nav className="hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground">
              Features
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm">
            <Sparkles className="h-4 w-4 text-brand-500" />
            AI-Powered Lead Generation Platform
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Find Local Businesses.{" "}
            <span className="gradient-text">Close More Deals.</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
            The all-in-one platform for agencies, freelancers, and consultants to discover
            businesses, run AI outreach campaigns, and automate your entire sales pipeline.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/register">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">View Demo</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="features" className="border-t bg-muted/30 py-24">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold">Everything you need to grow</h2>
            <p className="text-muted-foreground">
              From discovery to close — automate your entire outreach workflow
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 bg-background shadow-sm">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10">
                    <feature.icon className="h-5 w-5 text-brand-500" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold">Simple, transparent pricing</h2>
            <p className="text-muted-foreground">Start free, scale as you grow</p>
          </div>
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {(["FREE", "PRO", "AGENCY"] as const).map((plan) => {
              const info = PLAN_FEATURES[plan];
              return (
                <Card
                  key={plan}
                  className={plan === "PRO" ? "border-brand-500 shadow-lg" : ""}
                >
                  <CardHeader>
                    <CardTitle>{info.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">${info.price}</span>
                      {info.price > 0 && (
                        <span className="text-muted-foreground">/month</span>
                      )}
                    </div>
                    <CardDescription>
                      {info.leads === Infinity ? "Unlimited" : info.leads.toLocaleString()} leads/month
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {info.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-brand-500" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="mt-6 w-full"
                      variant={plan === "PRO" ? "default" : "outline"}
                      asChild
                    >
                      <Link href="/register">Get Started</Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-500" />
            <span className="font-semibold">LocalReach AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} LocalReach AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
