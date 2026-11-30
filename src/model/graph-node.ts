/**
 * One node of the chart, as stored in `graphNodes` of the data block.
 * Its box is the caption width + 60 wide and the font size + 30 high (30 × 30 for an empty caption).
 * Every node type is drawn inside this box, and the anchors sit at the middles of its sides.
 */
export interface GraphNode {
   /** Unique id; arrows and recorded paths refer to it. */
   id: string;
   /** Node type: 'start' | 'end' | 'op' (process) | 'decision' | 'i/o' | 'sub' (subprogram) | 'connector' | 'text' (comment). */
   node: string;
   /** Caption. Decisions are padded with two spaces on each side so the diamond has room; connectors have none. */
   text: string;
   /** Left edge of the box in node coordinates. */
   x: number;
   /** Top edge of the box in node coordinates. */
   y: number;
   /**
    * Arrows at this node. Each arrow is stored twice with the same `arrowID`: `direction: 'to'` on its start node
    * (`connectedToId` is the target; `text` is the arrow's caption) and `direction: 'from'` on its target node
    * (`connectedToId` is the start). `anchor` is the side the arrow leaves or enters: 0 top, 1 right, 2 bottom, 3 left.
    */
   connections?: { anchor: number; direction: string, connectedToId: string, arrowID: string, text?: string }[];
}