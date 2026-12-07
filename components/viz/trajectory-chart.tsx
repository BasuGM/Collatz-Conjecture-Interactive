"use client";

import { axisBottom, axisLeft, line, scaleLinear, select, zoom, zoomIdentity, type ZoomTransform } from "d3";
import { useEffect, useId, useRef, useState } from "react";
import { chartCoordinate, isEvenDecimal } from "@/lib/collatz/format";

export type ChartSeries = {
  id: string;
  color: string;
  values: string[];
  cursor?: number;
};

export type ChartMarker = {
  index: number;
  label: string;
};

type Point = { index: number; value: string; y: number };

function samplePoints(points: Point[], maxPoints: number): Point[] {
  if (points.length <= maxPoints) return points;
  const stride = Math.ceil(points.length / maxPoints);
  const sampled = points.filter((_, index) => index % stride === 0);
  const last = points.at(-1);
  if (last && sampled.at(-1)?.index !== last.index) sampled.push(last);
  return sampled;
}

export function TrajectoryChart({
  series,
  scale,
  markers = [],
  height,
}: {
  series: ChartSeries[];
  scale: "linear" | "log";
  markers?: ChartMarker[];
  height?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomTransform>(zoomIdentity);
  const [width, setWidth] = useState(800);
  const clipId = useId().replace(/:/g, "");
  const dataKey = series.map((item) => `${item.id}:${item.values.length}:${item.cursor ?? "end"}`).join("|");
  const resolvedHeight = height ?? Math.round(Math.min(640, Math.max(280, width * 0.46)));

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width ?? 800;
      setWidth(Math.max(320, Math.floor(next)));
    });
    observer.observe(host);
    setWidth(Math.max(320, Math.floor(host.clientWidth)));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;
    const svg = select(svgElement);
    svg.selectAll("*").remove();

    const margin = { top: 20, right: 18, bottom: 42, left: 68 };
    const innerWidth = Math.max(40, width - margin.left - margin.right);
    const innerHeight = Math.max(40, resolvedHeight - margin.top - margin.bottom);
    const logarithmic = scale === "log" || series.some((item) => item.values.some((value) => value.length > 15));

    let yMin = Number.POSITIVE_INFINITY;
    let yMax = Number.NEGATIVE_INFINITY;
    let maxIndex = 1;
    for (const item of series) {
      maxIndex = Math.max(maxIndex, Math.max(0, item.values.length - 1));
      for (const value of item.values) {
        const y = chartCoordinate(value, logarithmic ? "log" : "linear");
        if (y == null) continue;
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      }
    }
    if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) return;

    const prepared = series.map((item) => {
      const end = item.cursor == null ? item.values.length : Math.min(item.values.length, item.cursor + 1);
      const points = item.values.slice(0, end).flatMap((value, index) => {
        const y = chartCoordinate(value, logarithmic ? "log" : "linear");
        return y == null ? [] : [{ index, value, y }];
      });
      return { ...item, points: samplePoints(points, 900) };
    });
    const x = scaleLinear().domain([0, maxIndex]).range([0, innerWidth]);
    const y = scaleLinear()
      .domain(logarithmic ? [Math.max(0, yMin - 0.25), yMax + 0.25] : [0, yMax * 1.08 || 1])
      .nice()
      .range([innerHeight, 0]);

    svg.attr("viewBox", `0 0 ${width} ${resolvedHeight}`);
    svg.append("defs").append("clipPath").attr("id", clipId).append("rect").attr("width", innerWidth).attr("height", innerHeight);

    const root = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const plot = root.append("g").attr("clip-path", `url(#${clipId})`);
    const colorByParity = series.length === 1;

    for (const item of prepared) {
      if (item.points.length < 2) continue;
      if (colorByParity) {
        for (let index = 1; index < item.points.length; index += 1) {
          const previous = item.points[index - 1];
          const current = item.points[index];
          if (!previous || !current) continue;
          plot
            .append("line")
            .attr("x1", x(previous.index))
            .attr("y1", y(previous.y))
            .attr("x2", x(current.index))
            .attr("y2", y(current.y))
            .attr("stroke", isEvenDecimal(previous.value) ? "#d4d4d8" : "#E50914")
            .attr("stroke-width", 1.8);
        }
      } else {
        const path = line<Point>()
          .x((point) => x(point.index))
          .y((point) => y(point.y));
        plot
          .append("path")
          .attr("d", path(item.points) ?? "")
          .attr("fill", "none")
          .attr("stroke", item.color)
          .attr("stroke-width", 1.8);
      }

      if (item.points.length <= 180) {
        for (const point of item.points) {
          plot
            .append("circle")
            .attr("cx", x(point.index))
            .attr("cy", y(point.y))
            .attr("r", point.index === item.cursor ? 4.5 : 2.2)
            .attr("fill", colorByParity ? (isEvenDecimal(point.value) ? "#f4f4f5" : "#E50914") : item.color);
        }
      } else {
        const last = item.points.at(-1);
        if (last) {
          plot.append("circle").attr("cx", x(last.index)).attr("cy", y(last.y)).attr("r", 4.5).attr("fill", item.color);
        }
      }
    }

    for (const marker of markers) {
      if (marker.index < 0 || marker.index > maxIndex) continue;
      plot
        .append("line")
        .attr("x1", x(marker.index))
        .attr("x2", x(marker.index))
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", "#E50914")
        .attr("stroke-dasharray", "3 4")
        .attr("opacity", 0.8);
      plot
        .append("text")
        .attr("x", x(marker.index) + 6)
        .attr("y", 14)
        .attr("fill", "#f4f4f5")
        .attr("font-size", 11)
        .text(marker.label);
    }

    const xAxis = axisBottom(x).ticks(6).tickSizeOuter(0);
    const yAxis = axisLeft(y)
      .ticks(6)
      .tickSizeOuter(0)
      .tickFormat((value) => (logarithmic ? `10^${Number(value).toFixed(1)}` : compact(Number(value))));
    root.append("g").attr("transform", `translate(0,${innerHeight})`).call(xAxis).attr("color", "#a1a1aa");
    root.append("g").call(yAxis).attr("color", "#a1a1aa");
    root
      .append("text")
      .attr("x", innerWidth)
      .attr("y", innerHeight + 34)
      .attr("fill", "#a1a1aa")
      .attr("text-anchor", "end")
      .attr("font-size", 11)
      .text("step");

    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 18])
      .translateExtent([
        [0, 0],
        [innerWidth, innerHeight],
      ])
      .extent([
        [0, 0],
        [innerWidth, innerHeight],
      ])
      .on("zoom", (event) => {
        zoomRef.current = event.transform;
        plot.attr("transform", event.transform.toString());
      });
    svg.call(behavior);
    svg.call(behavior.transform, zoomRef.current);
  }, [clipId, dataKey, markers, resolvedHeight, scale, series, width]);

  const summary = series
    .map((item) => `${item.id}: ${item.values.length} terms`)
    .join(", ");

  return (
    <div ref={hostRef} className="w-full rounded-md border border-line bg-black/40">
      <svg
        ref={svgRef}
        role="img"
        aria-label={`Collatz trajectory chart. ${summary}. ${scale === "log" ? "Logarithmic scale." : "Linear scale."}`}
        className="h-auto w-full font-mono"
        height={resolvedHeight}
      />
    </div>
  );
}

function compact(value: number): string {
  if (!Number.isFinite(value)) return "";
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
}
