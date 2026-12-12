"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { formatDate } from "@/lib/time";
import { useI18n } from "./i18n";

export function TrendChart({ data }: { data: { week: string; value: number }[] }) {
  const { t, intl } = useI18n();
  const config = { value: { label: t.overview.trendSeries, color: "var(--chart-1)" } } satisfies ChartConfig;
  const short = (date: string) => formatDate(date, intl, { day: "numeric", month: "short" });

  if (data.every((d) => d.value === 0)) {
    return <p className="px-4 py-16 text-center text-sm text-muted-foreground">{t.overview.trendEmpty}</p>;
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="week" tickFormatter={short} tickLine={false} axisLine={false} tickMargin={10} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} />
        <ChartTooltip
          cursor={{ fill: "var(--muted)" }}
          content={
            <ChartTooltipContent
              labelFormatter={(_, items) => `${t.overview.weekOf} ${short(items[0]?.payload.week)}`}
            />
          }
        />
        <Bar
          dataKey="value"
          fill="var(--color-value)"
          radius={[4, 4, 0, 0]}
          maxBarSize={44}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}
