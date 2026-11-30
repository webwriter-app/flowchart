import { GraphNode } from "./graph-node";

/** An arrow at runtime, built from the `to` connection of its start node. Not stored as such: the data block keeps connections. */
export interface Arrow {
   id: string;
   from: GraphNode;
   to: GraphNode;
   points: { x: number; y: number }[];
   text?: string;
}