/** One step of a recorded path: a node or an arrow in order. `type` is 'node' or 'arrow', `order` counts from 1 and is not compared. */
export type SequenceStep = { id: string; order: number; type: string };

/** A task of `taskList` or a hint of `helpList` in the data block. */
export interface ItemList {
   /** Heading. The key is spelled `titel`. */
   titel: string;
   /** Plain text body. */
   content: string;
   /** Tasks only: the expected path, compared step by step by `id` and `type` with the path a student selects. */
   sequence?: SequenceStep[];
}