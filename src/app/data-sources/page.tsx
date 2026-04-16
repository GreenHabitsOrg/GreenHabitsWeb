import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DataSourcesPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="section-wrap">
          <div className="mx-auto max-w-4xl text-center">
            <p className="page-hero-kicker">METHODOLOGY</p>
            <h1 className="page-hero-title">Data Sources & Methodology</h1>
            <p className="page-hero-lead">Last updated: March 22, 2026</p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="section-wrap max-w-4xl">
          <div className="fun-surface p-6 sm:p-10">
          <p className="mb-8 text-muted-foreground">
            This page explains where GreenHabits workplace metrics come from and how they are
            calculated. We combine organizational activity data with emissions factors to estimate
            and report environmental impact in a consistent, transparent format.
          </p>

          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">1. Internal Activity Data</h2>
            <p className="mb-4 text-muted-foreground">
              Workplace indicators are primarily based on operational data shared by your
              organization, including energy consumption, waste volumes, transport usage, and
              sustainability program activity.
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Energy Data:</span> Utility or
                facility-level usage records (e.g., electricity and fuel consumption).
              </li>
              <li>
                <span className="font-medium text-foreground">Waste Data:</span> Reported waste
                generation, recycling rates, and hazardous waste handling.
              </li>
              <li>
                <span className="font-medium text-foreground">Operations Data:</span> Company
                activity logs used for sustainability KPIs and trend analysis.
              </li>
            </ul>
          </div>

          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">2. User and Team Contributions</h2>
            <p className="mb-4 text-muted-foreground">
              Individual and team actions inside the app contribute to selected dashboard indicators,
              such as completed habits, category performance, and engagement metrics.
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Task Completions:</span> Habits and
                sustainability actions completed by users.
              </li>
              <li>
                <span className="font-medium text-foreground">Program Metrics:</span> Aggregated
                participation and progress values shown in workplace summaries.
              </li>
            </ul>
          </div>

          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">3. Emissions Estimation</h2>
            <p className="mb-4 text-muted-foreground">
              Emissions values are calculated from activity inputs using standardized conversion
              factors. Scope 3 values shown in the workplace dashboard represent indirect emissions
              associated with value-chain activities reported to the platform.
            </p>
            <p className="text-muted-foreground">
              Estimates are intended for performance tracking and directional decision-making. They
              should not be treated as a certified inventory unless independently audited.
            </p>
          </div>

          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">4. Data Quality and Refresh</h2>
            <p className="mb-4 text-muted-foreground">
              Dashboard data is refreshed after new submissions and scheduled updates. Historical
              values may be recalculated if source data is corrected.
            </p>
            <ul className="list-inside list-disc space-y-2 text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Validation:</span> Inputs are checked
                for completeness and expected value ranges.
              </li>
              <li>
                <span className="font-medium text-foreground">Corrections:</span> Updated source
                records can adjust previously displayed totals and trends.
              </li>
            </ul>
          </div>

          <div className="mb-10">
            <h2 className="mb-4 text-2xl font-semibold">5. Contact</h2>
            <p className="mb-4 text-muted-foreground">
              If you need a detailed breakdown of methodology, data lineage, or source mapping for
              your organization, contact the GreenHabits team.
            </p>
            <Button asChild variant="link" className="h-auto p-0 text-primary">
              <Link href="/contact">Contact the GreenHabits Team</Link>
            </Button>
          </div>
          </div>
        </div>
      </section>

      <section className="pb-16 text-center">
        <div className="section-wrap">
          <Button asChild variant="outline" className="rounded-3xl">
            <Link href="/dashboard/workplace">Back to Workplace Overview</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
