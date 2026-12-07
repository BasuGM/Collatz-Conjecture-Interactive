"use client";

import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { hierarchy, tree as d3Tree } from "d3-hierarchy";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatInteger, isEvenDecimal, parsePositiveInteger } from "@/lib/collatz/format";
import { DEFAULT_LIMITS } from "@/lib/collatz/limits";
import { predecessors } from "@/lib/collatz/reverse";
import { explainTransition, iterate, statusCopy } from "@/lib/collatz/sequence";
import "@xyflow/react/dist/style.css";

type Branch = "even" | "odd" | "root";

type GraphNode = {
  id: string;
  value: string;
  branch: Branch;
  parentId: string | null;
  depth: number;
  expanded: boolean;
};

type NodeData = { label: string; branch: Branch; highlighted: boolean };
type FlowNode = Node<NodeData, "collatz">;

const MAX_NODES = DEFAULT_LIMITS.maxTreeNodes;

function CollatzNodeView({ data }: NodeProps<FlowNode>) {
  return (
    <div
      className={`rounded-full border px-3 py-1 font-mono text-xs ${
        data.highlighted ? "border-accent bg-accent text-white" : data.branch === "odd" ? "border-accent/70 bg-card" : "border-zinc-500 bg-card"
      }`}
    >
      {formatInteger(data.label)}
    </div>
  );
}

const nodeTypes = { collatz: CollatzNodeView };

function grow(depth: number): { nodes: GraphNode[]; truncated: boolean } {
  const nodes: GraphNode[] = [
    { id: "1", value: "1", branch: "root", parentId: null, depth: 0, expanded: depth > 0 },
  ];
  const queue = ["1"];
  let truncated = false;
  while (queue.length > 0) {
    const id = queue.shift();
    const node = nodes.find((item) => item.id === id);
    if (!node) continue;
    if (node.depth >= depth) {
      node.expanded = false;
      continue;
    }
    const children = predecessors(BigInt(node.value));
    node.expanded = true;
    for (const child of children) {
      const childId = child.value.toString();
      if (nodes.some((item) => item.id === childId)) continue;
      if (nodes.length >= MAX_NODES) {
        truncated = true;
        node.expanded = false;
        break;
      }
      nodes.push({
        id: childId,
        value: childId,
        branch: child.branch,
        parentId: node.id,
        depth: node.depth + 1,
        expanded: false,
      });
      queue.push(childId);
    }
  }
  return { nodes, truncated };
}

function descendantIds(nodes: GraphNode[], id: string): Set<string> {
  const children = new Map<string, string[]>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    children.set(node.parentId, [...(children.get(node.parentId) ?? []), node.id]);
  }
  const collected = new Set<string>();
  const walk = (current: string) => {
    for (const child of children.get(current) ?? []) {
      collected.add(child);
      walk(child);
    }
  };
  walk(id);
  return collected;
}

function layoutNodes(nodes: GraphNode[], highlighted: Set<string>): FlowNode[] {
  const byParent = new Map<string, GraphNode[]>();
  for (const node of nodes) {
    if (!node.parentId) continue;
    byParent.set(node.parentId, [...(byParent.get(node.parentId) ?? []), node]);
  }
  const build = (id: string): { id: string; children?: { id: string }[] } => ({
    id,
    children: (byParent.get(id) ?? []).map((child) => build(child.id)),
  });
  const root = d3Tree<{ id: string }>().nodeSize([88, 120])(hierarchy(build("1")));
  const positions = new Map<string, { x: number; y: number }>();
  root.each((node) => positions.set(node.data.id, { x: node.x, y: node.y }));
  return nodes.map((node) => ({
    id: node.id,
    type: "collatz",
    position: {
      x: (positions.get(node.id)?.x ?? 0) - 28,
      y: positions.get(node.id)?.y ?? node.depth * 120,
    },
    data: { label: node.value, branch: node.branch, highlighted: highlighted.has(node.id) },
  }));
}

export function CollatzTree({ initialDepth, initialPath }: { initialDepth: number; initialPath: string }) {
  return (
    <ReactFlowProvider>
      <TreeCanvas initialDepth={initialDepth} initialPath={initialPath} />
    </ReactFlowProvider>
  );
}

function TreeCanvas({ initialDepth, initialPath }: { initialDepth: number; initialPath: string }) {
  const router = useRouter();
  const [depth, setDepth] = useState(initialDepth);
  const [graph, setGraph] = useState(() => grow(initialDepth));
  const [selected, setSelected] = useState("1");
  const [pathInput, setPathInput] = useState(initialPath);
  const [highlighted, setHighlighted] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const flowNodes = useMemo(
    () => layoutNodes(graph.nodes, new Set(highlighted)),
    [graph.nodes, highlighted],
  );
  const edges: Edge[] = graph.nodes.flatMap((node) =>
    node.parentId
      ? [
          {
            id: `${node.parentId}-${node.id}`,
            source: node.parentId,
            target: node.id,
            style: { stroke: node.branch === "odd" ? "#E50914" : "#d4d4d8", strokeWidth: 1.4 },
          },
        ]
      : [],
  );
  const selectedNode = graph.nodes.find((node) => node.id === selected) ?? graph.nodes[0];

  function publish(nextDepth: number, path: string) {
    const params = new URLSearchParams({ depth: String(nextDepth) });
    if (path) params.set("n", path);
    router.replace(`/tree?${params.toString()}`, { scroll: false });
  }

  function expand(id: string) {
    setGraph((current) => {
      const nodes = current.nodes.map((node) => ({ ...node }));
      const node = nodes.find((item) => item.id === id);
      if (!node) return current;
      if (node.expanded) {
        const remove = descendantIds(nodes, id);
        node.expanded = false;
        return { nodes: nodes.filter((item) => !remove.has(item.id)), truncated: current.truncated };
      }
      const children = predecessors(BigInt(node.value));
      let truncated = current.truncated;
      node.expanded = true;
      for (const child of children) {
        const childId = child.value.toString();
        if (nodes.some((item) => item.id === childId)) continue;
        if (nodes.length >= MAX_NODES) {
          truncated = true;
          break;
        }
        nodes.push({
          id: childId,
          value: childId,
          branch: child.branch,
          parentId: node.id,
          depth: node.depth + 1,
          expanded: false,
        });
      }
      return { nodes, truncated };
    });
  }

  function showPath() {
    const parsed = parsePositiveInteger(pathInput);
    if (!parsed) {
      setNotice("Enter a positive integer to highlight its path down to 1.");
      return;
    }
    const result = iterate(parsed, { maxSteps: 20_000, maxBits: 4096 });
    if (result.status !== "reached-1") {
      setHighlighted([]);
      setNotice(statusCopy(result).detail);
      return;
    }
    const path = [...result.steps].reverse().map((step) => step.value);
    setGraph((current) => {
      const nodes = current.nodes.map((node) => ({ ...node }));
      let truncated = current.truncated;
      for (let index = 1; index < path.length; index += 1) {
        const target = path[index];
        const parentId = path[index - 1];
        if (!target || !parentId) continue;
        if (nodes.some((node) => node.id === target)) continue;
        if (nodes.length >= MAX_NODES) {
          truncated = true;
          break;
        }
        const parent = nodes.find((node) => node.id === parentId);
        const branch = predecessors(BigInt(parentId)).find((item) => item.value.toString() === target)?.branch ?? "even";
        if (!parent) break;
        parent.expanded = true;
        nodes.push({
          id: target,
          value: target,
          branch,
          parentId,
          depth: parent.depth + 1,
          expanded: false,
        });
      }
      return { nodes, truncated };
    });
    setHighlighted(path);
    setSelected(parsed.toString());
    setNotice(`Highlighted ${path.length} terms from ${formatInteger(parsed.toString())} down to 1.`);
    publish(depth, parsed.toString());
  }

  const forward = selectedNode
    ? explainTransition(
        {
          value: selectedNode.value,
          parity: isEvenDecimal(selectedNode.value) ? "even" : "odd",
          applied: selectedNode.value === "1" ? null : isEvenDecimal(selectedNode.value) ? "half" : "linear",
        },
        selectedNode.value === "1"
          ? null
          : applyNext(selectedNode.value),
        { multiplier: 3n, addend: 1n },
      )
    : "";

  return (
    <div className="grid gap-6 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_300px] sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <div className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <label className="block flex-1 text-xs uppercase tracking-[0.16em] text-muted">
            Depth from 1: {depth}
            <Slider
              className="mt-3"
              min={1}
              max={DEFAULT_LIMITS.maxTreeDepth}
              step={1}
              value={[depth]}
              onValueChange={(value) => {
                const next = value[0] ?? 1;
                setDepth(next);
                setGraph(grow(next));
                setHighlighted([]);
                publish(next, "");
              }}
            />
          </label>
          <form
            className="flex flex-1 gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              showPath();
            }}
          >
            <label className="block flex-1 text-xs uppercase tracking-[0.16em] text-muted">
              Path from
              <input
                value={pathInput}
                inputMode="numeric"
                onChange={(event) => setPathInput(event.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, ""))}
                className="mt-2 w-full rounded-md border border-line bg-black/40 px-3 py-2 font-mono"
              />
            </label>
            <Button type="submit" className="self-end">
              Highlight
            </Button>
          </form>
        </div>
        {graph.truncated ? (
          <p className="text-sm text-zinc-300">The drawing stops at {MAX_NODES} nodes so the tree stays readable. Expand a branch, or highlight one path.</p>
        ) : null}
        {notice ? <p className="text-sm text-zinc-200">{notice}</p> : null}
        <div className="h-[58vh] min-h-80 overflow-hidden rounded-md border border-line bg-black/40 sm:h-[68vh] lg:min-h-[520px]">
          <ReactFlow
            nodes={flowNodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => setSelected(node.id)}
            fitView
            proOptions={{ hideAttribution: false }}
          >
            <Background color="#2a2a2a" gap={18} />
            <Controls />
            <Fit token={`${graph.nodes.length}-${depth}`} />
          </ReactFlow>
        </div>
        <p className="text-sm text-zinc-400">
          Pale edges are the even step, the number doubled. Red edges are the odd inverse, an odd integer that the rule 3n + 1 sends here. The loop from 1 back to 4 is omitted.
        </p>
      </div>
      {selectedNode ? (
        <aside className="space-y-4 rounded-md border border-line bg-card p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">{selectedNode.branch === "root" ? "Root" : `${selectedNode.branch} branch`}</p>
          <p className="font-mono text-3xl">{formatInteger(selectedNode.value)}</p>
          <p className="text-sm leading-6 text-zinc-200">{forward}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => expand(selectedNode.id)}>
              {selectedNode.expanded ? "Collapse" : "Expand"}
            </Button>
            <Button type="button" variant="secondary" asChild>
              <Link href={`/studio?n=${selectedNode.value}`}>Open in studio</Link>
            </Button>
          </div>
        </aside>
      ) : null}
    </div>
  );
}

function applyNext(value: string): string {
  const parsed = BigInt(value);
  return (parsed % 2n === 0n ? parsed / 2n : parsed * 3n + 1n).toString();
}

function Fit({ token }: { token: string }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void fitView({ padding: 0.2, duration: 0 });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [fitView, token]);
  return null;
}
