"use client";

import { useState, useTransition } from "react";
import { Copy, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type DomainActionResult,
  makePrimaryDomainAction,
  removeDomainAction,
  verifyDomainAction,
} from "../server/actions";
import { isApexDomain, verificationRecordName } from "../schemas";
import type { StoreDomain } from "../server/queries";

interface DomainCardProps {
  slug: string;
  domain: StoreDomain;
  cnameTarget: string;
  serverIp?: string;
}

function copy(text: string) {
  navigator.clipboard.writeText(text).then(() => toast.success("Copied"));
}

export function DomainCard({ slug, domain, cnameTarget, serverIp }: DomainCardProps) {
  const [pending, start] = useTransition();
  const [confirmRemove, setConfirmRemove] = useState(false);

  function run(fn: () => Promise<DomainActionResult>) {
    start(async () => {
      const res = await fn();
      if ("error" in res) toast.error(res.error);
      else toast.success(res.message);
    });
  }

  const apex = isApexDomain(domain.hostname);
  const records = [
    { type: "TXT", name: verificationRecordName(domain.hostname), value: domain.verificationToken },
    apex
      ? { type: "A", name: domain.hostname, value: serverIp ?? "(server IP)" }
      : { type: "CNAME", name: domain.hostname, value: cnameTarget },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          <span className="break-all">{domain.hostname}</span>
          {domain.isPrimary && <Badge>Primary</Badge>}
          {domain.verifiedAt ? (
            <Badge variant="secondary">Verified</Badge>
          ) : (
            <Badge variant="outline">Pending verification</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!domain.verifiedAt && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Add these records at your domain provider, then click Verify.
            </p>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.type} className="border-t">
                      <td className="px-3 py-2 font-mono">{r.type}</td>
                      <td className="px-3 py-2 font-mono break-all">{r.name}</td>
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-1 font-mono break-all">
                          {r.value}
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Copy ${r.type} value`}
                            onClick={() => copy(r.value)}
                          >
                            <Copy />
                          </Button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {!domain.verifiedAt && (
            <Button
              size="sm"
              disabled={pending}
              onClick={() => run(() => verifyDomainAction(slug, domain.id))}
            >
              {pending && <Loader2 className="animate-spin" />}
              Verify
            </Button>
          )}
          {domain.verifiedAt && (
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<a href={`https://${domain.hostname}`} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink />
              Open
            </Button>
          )}
          {!domain.isPrimary && (
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => run(() => makePrimaryDomainAction(slug, domain.id))}
            >
              Make primary
            </Button>
          )}
          <Button
            size="sm"
            variant={confirmRemove ? "destructive" : "ghost"}
            className={confirmRemove ? undefined : "text-destructive"}
            disabled={pending}
            onClick={() => {
              if (confirmRemove) run(() => removeDomainAction(slug, domain.id));
              else setConfirmRemove(true);
            }}
            onBlur={() => setConfirmRemove(false)}
          >
            {confirmRemove ? "Click again to remove" : "Remove"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
