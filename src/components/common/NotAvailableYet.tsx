import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function NotAvailableYet({ feature }: { feature: string }) {
  return (
    <div className="max-w-xl mx-auto py-12">
      <Card className="glass border-border/60">
        <CardHeader>
          <CardTitle>{feature}</CardTitle>
          <CardDescription>Not available yet in this MVP release.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/compute">
            <Button variant="outline" size="sm">
              Go to Workloads
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
