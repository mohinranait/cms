import Link from "next/link";
import { CircleCheck, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { StoreDetails } from "../types";

interface Step {
  title: string;
  description: string;
  done: boolean;
  href?: string;
}

/** Onboarding steps shown on the store home page. */
export function SetupChecklist({
  store,
  themeChosen,
  domainConnected,
}: {
  store: StoreDetails;
  /** A theme was chosen for the store */
  themeChosen: boolean;
  /** A custom domain is verified */
  domainConnected: boolean;
}) {
  const steps: Step[] = [
    {
      title: "Connect AMS",
      description: "Add your AMS public and private keys so the store can load products and take orders.",
      done: !!store.settings?.amsConnectedAt,
      href: `/admin/${store.slug}/settings`,
    },
    {
      title: "Choose your theme",
      description: "Pick a design, then customize its colors and home page sections.",
      done: themeChosen,
      href: `/admin/${store.slug}/theme`,
    },
    {
      title: "Connect your domain",
      description: "Point your own domain to your store. Until then it's on its free subdomain.",
      done: domainConnected,
      href: `/admin/${store.slug}/domains`,
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set up your store</CardTitle>
        <CardDescription>
          {doneCount} of {steps.length} steps completed
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y">
        {steps.map((step) => {
          const body = (
            <div className="flex items-start gap-3 py-3">
              {step.done ? (
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              ) : (
                <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-medium">
                  {step.title}
                  {!step.href && !step.done && <Badge variant="secondary">Coming soon</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          );
          return step.href ? (
            <Link key={step.title} href={step.href} className="block rounded-md hover:bg-muted/50">
              {body}
            </Link>
          ) : (
            <div key={step.title}>{body}</div>
          );
        })}
      </CardContent>
    </Card>
  );
}
