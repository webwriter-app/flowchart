<!-- webwriter:metadata:start -->
# Flowchart (`@webwriter/flowchart@3.3.0`)
[License: MIT](LICENSE) · Version 3.3.0 · `npm install @webwriter/flowchart`

Create programming flowcharts with interactive tasks using standardized symbols for steps, loops, and branches.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
## Authoring notes

Use `<webwriter-flowchart>` for program flowcharts: to show an algorithm, to let students draw one, or to let them trace the path a program takes. Only paths are checked, never drawings. Ids are any unique strings; short ones such as `n1` for nodes and `a1` for arrows keep the data readable.

**Layout.** Nothing is laid out automatically: place every node yourself.
- In Courier New, the default font (drawn bold), a character is 0.6 × `fontsize` wide (9.6 px at 16). A box is the caption width + 60 wide, so a node centred on column c has x = c − (0.6 × fontsize × characters + 60) / 2. The other fonts are drawn regular and measured as drawn, about 0.5 × `fontsize` per character in Arial, 0.45 in Times_New_Roman and 0.55 in Verdana on average; use these in place of 0.6.
- Leave at least one box height (`fontsize` + 30) between rows, so rows are about 92 apart at size 16, and 40 between boxes side by side. An arrow caption sits on a white box in the middle of its arrow and hides a short one: leave the caption width + 40 between boxes joined sideways by a captioned arrow.
- Flow downwards from anchor 2 to anchor 0, send a second decision branch out at 1 or 3, and caption decision branches (yes/no, true/false). Arrows into the same anchor share their last stretch, so branches can meet at one node.
- A direct loop back from 3 into 3 of the condition runs 15 px left of the further-left of the two boxes and cuts through any wider box between them. Route it through a `connector` instead: from anchor 3 of the last body box to anchor 1 of a connector level with it (connector y = box y + `fontsize` / 2) whose right edge is 20 or more left of every box of the loop, the condition included; then from the connector's anchor 0 to anchor 3 of the condition. That arrow runs straight up and turns into the condition.

**View.** A point (x, y) appears on the canvas at ((x + `canvasoffsetx`) × `zoomlevel` / 100, (y + `canvasoffsety`) × `zoomlevel` / 100). The canvas is as wide as the widget (about 720 px in a default document) and `height` high; what lies outside is cut off, and with `disablestudentpan` students cannot pan to it. Buttons cover its top-left corner, 48 px high and up to about 180 px wide, and the node palette, shown to authors and to students who may edit, covers up to about 80 px at the bottom. With offsets 0, keep nodes at x ≥ 2000 / `zoomlevel` and y ≥ 2000 / `zoomlevel` (20 at zoom 100), a node with x < 18000 / `zoomlevel` at y ≥ 6000 / `zoomlevel` (clear of the buttons), and their bottoms (y + `fontsize` + 30) within `height` × 100 / `zoomlevel`. For a taller chart raise `height`, or lower `zoomlevel` to the largest step of 10 at which the chart fits: captions shrink with it, so a 16 px caption looks like 8 px at 50. A reader who sees none of the chart gets it fitted automatically.

**Tasks.** Under a task with a path, students press Select path, click the steps in order and press Check solution (the English labels). Say so in the task's `content`, including the final Check solution, and tell them to click the boxes and skip connectors: a click on an arrow or a connector adds a step, which makes the path wrong. Tasks and hints open from buttons on the canvas.

**Printing** draws the whole chart without grid and controls at 1.25 × its size (narrowed to the page width), followed by the tasks. Use `theme="s/w"` and a larger `fontsize` for paper.

**Using the chart.** The canvas is one tab stop: arrow keys move between nodes, Enter edits a caption or adds the node to the path, `a` walks along the node's arrows, `c` connects, Alt+arrows move, Shift+arrows pan, `+`/`-` zoom, `0` fits, Delete removes. On touch screens a long press opens the node menu, a double tap edits a caption, and two fingers pan and zoom.

**Conversions.** Mermaid (`.mmd`) import and export leave out positions, tasks, hints and colors; on import the nodes are laid out in layers, subgraphs are refused, and repeated and self arrows are dropped. An `ol` or `ul` becomes a chain of process steps. The chart also exports as PNG, as an `img`, and as an `ol` of its captions.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/flowchart/dist/widgets/webwriter-flowchart.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/flowchart/dist/widgets/webwriter-flowchart.js"></script>
<webwriter-flowchart></webwriter-flowchart>
```

With a bundler, run `npm install @webwriter/flowchart` and import `@webwriter/flowchart/widgets/webwriter-flowchart.js`.

## `WebwriterFlowchart` (`<webwriter-flowchart>`)

Programming flowchart on a canvas: sequence, branches and loops in the standard symbols. Use it to show an algorithm, to let students draw one, or to let them trace the path a program takes and check it against a task. All content is in the data block, `<script type="application/json" slot="data">`: the nodes with their arrows, the tasks and the hints. Set `disablestudentedit` for a chart that students read or trace; otherwise they can change it.

| Name (Attribute Name) | Type | Description | Default |
| :-- | :-- | :-- | :-- |
| `canvasoffsetx` | `number` | Horizontal pan, added to every node `x` before zooming: positive moves the chart right. Changes when the chart is panned, zoomed or fitted. | `0` |
| `canvasoffsety` | `number` | Vertical pan, added to every node `y` before zooming: positive moves the chart down. Changes when the chart is panned, zoomed or fitted. | `0` |
| `height` | `number` | Canvas height in CSS pixels; the canvas is as wide as the widget. The handle under the canvas changes it, not below 400; in fullscreen the canvas fills the screen instead. | `400` |
| `zoomlevel` | `number` | Zoom in percent. At 100 one unit of the node coordinates is one CSS pixel. Changes when the chart is zoomed or fitted. From 50 to 200. Steps of 10. | `100` |
| `disablestudentedit` | `boolean` | Students cannot add, move, connect, caption or delete nodes; the node palette and the height handle are hidden. Authors can always edit. | - |
| `disablestudentpan` | `boolean` | Students cannot pan or zoom the canvas (wheel, drag, pinch, keys). Authors can always pan and zoom. | - |
| `font` | `"Arial" \| "Courier_New" \| "Times_New_Roman" \| "Verdana"` | Font of node and arrow captions; underscores stand for spaces. Courier New is drawn bold. | `"Courier_New"` |
| `fontsize` | `number` | Caption size in pixels; node boxes grow with it. On screen it scales with `zoomlevel`. From 8 to 40. Steps of 1. | `16` |
| `theme` | `"standard" \| "pastel" \| "mono" \| "s/w"` | Node fills: `standard` by type (red start/end, yellow process, blue decision, green I/O, grey sub/connector), `pastel` lighter, `mono` light blue, `s/w` white. Outlines, arrows and text are black. | `"standard"` |

**Data block:** The nodes with their arrows, the tasks with their expected paths, and the hints.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/flowchart@3/schemas/flowchart.schema.json",
  "title": "Flowchart",
  "description": "Everything a <webwriter-flowchart> shows: the nodes with their arrows, the tasks and the hints. A missing list is empty; unknown keys are kept. The widget rewrites the block on every change.",
  "type": "object",
  "properties": {
    "graphNodes": {
      "description": "The nodes, drawn in this order over the arrows. Arrows are stored in the nodes' connections.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/node"
      },
      "default": []
    },
    "taskList": {
      "description": "Tasks in the Tasks panel, printed under the chart. A task with a sequence lets students select a path and check it; one without is a plain instruction, such as \"Draw a flowchart for …\".",
      "type": "array",
      "items": {
        "$ref": "#/$defs/task"
      },
      "default": []
    },
    "helpList": {
      "description": "Hints in the Hints panel, shown to students as collapsed sections. Not printed.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/hint"
      },
      "default": []
    }
  },
  "$defs": {
    "node": {
      "description": "A node. Every type is drawn inside a box of caption width + 60 by fontsize + 30 (30 × 30 for an empty caption), with an anchor in the middle of each side.",
      "type": "object",
      "required": [
        "id",
        "node",
        "text",
        "x",
        "y"
      ],
      "properties": {
        "id": {
          "description": "Unique node id, any string. connectedToId and task steps refer to it.",
          "type": "string",
          "examples": [
            "n1"
          ]
        },
        "node": {
          "description": "Symbol: start and end (rounded box), op process (rectangle), decision (diamond), i/o input or output (parallelogram), sub subprogram (rectangle with double sides), connector (small circle where paths join, such as a loop's return; empty text), text comment (caption only, without outline or arrows).",
          "enum": [
            "start",
            "end",
            "op",
            "decision",
            "i/o",
            "sub",
            "connector",
            "text"
          ]
        },
        "text": {
          "description": "Caption: one line of plain text. Pad a decision with spaces (the editor adds two on each side) so that it fits the diamond.",
          "type": "string",
          "examples": [
            "sum = 0",
            "  x > 0?  ",
            ""
          ]
        },
        "x": {
          "description": "Left edge of the box in node coordinates (CSS pixels at zoomlevel 100).",
          "type": "number"
        },
        "y": {
          "description": "Top edge of the box in node coordinates.",
          "type": "number"
        },
        "connections": {
          "description": "The arrows at this node. Each arrow is stored on both of its nodes with the same arrowID: direction \"to\" on the start node, \"from\" on the target node; without the \"from\" entry it ends at the point 0, 0. At most one arrow per direction between two nodes; several arrows may share an anchor.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/connection"
          }
        }
      }
    },
    "connection": {
      "description": "One end of an arrow.",
      "type": "object",
      "required": [
        "anchor",
        "direction",
        "connectedToId",
        "arrowID"
      ],
      "properties": {
        "anchor": {
          "description": "Side of this node where the arrow leaves or enters: 0 top, 1 right, 2 bottom, 3 left. The arrow runs between the two anchors with right angles.",
          "enum": [
            0,
            1,
            2,
            3
          ]
        },
        "direction": {
          "description": "\"to\" on the arrow's start node, \"from\" on its target node.",
          "enum": [
            "to",
            "from"
          ]
        },
        "connectedToId": {
          "description": "id of the node at the other end: the target for \"to\", the start for \"from\".",
          "type": "string"
        },
        "arrowID": {
          "description": "Id of the arrow, the same in both entries and unique among arrows. Task steps of type \"arrow\" refer to it.",
          "type": "string",
          "examples": [
            "a1"
          ]
        },
        "text": {
          "description": "Caption of the arrow, such as \"yes\" on a decision branch, drawn on a white box in the middle of the arrow. Read only on the \"to\" entry.",
          "type": "string"
        }
      }
    },
    "task": {
      "description": "A task. One with neither titel nor content is removed when the author opens edit mode.",
      "type": "object",
      "properties": {
        "titel": {
          "description": "Heading of the task. The key is spelled titel, not title.",
          "type": "string"
        },
        "content": {
          "description": "Instruction, plain text.",
          "type": "string"
        },
        "sequence": {
          "description": "The expected path, which students click in order after \"Select path\"; \"Check solution\" compares it step by step by id and type. List only the nodes that run, without connectors, unless the task asks for arrows too. Each pass through a loop repeats its steps, so an id may appear several times. Leave the key out rather than empty: an empty path counts as correct.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/step"
          }
        }
      }
    },
    "step": {
      "description": "One step of a path: a click on a node or on an arrow.",
      "type": "object",
      "required": [
        "id",
        "type"
      ],
      "properties": {
        "id": {
          "description": "The node's id for type \"node\", the arrow's arrowID for type \"arrow\".",
          "type": "string"
        },
        "type": {
          "description": "What was clicked.",
          "enum": [
            "node",
            "arrow"
          ]
        },
        "order": {
          "description": "Position in the path, counting from 1. Written by the widget; not compared.",
          "type": "integer",
          "minimum": 1
        }
      }
    },
    "hint": {
      "description": "A hint. One with neither titel nor content is removed when the author opens edit mode.",
      "type": "object",
      "properties": {
        "titel": {
          "description": "Heading of the collapsed section, \"Hint\" when empty. The key is spelled titel, not title.",
          "type": "string"
        },
        "content": {
          "description": "Text shown when the section is opened; plain text, line breaks are not kept.",
          "type": "string"
        }
      }
    }
  }
}
```

</details>

**Signals:**
- `pathCorrect` (boolean): True while the path last checked against a task was correct; false after a wrong path or when path selection ends.
- `selected` (string): Caption of the selected node without its padding, or an empty string.

**Properties:**
- `graphNodes`: The nodes of the data block (`graphNodes`), with their arrows as connections. Property only; assign a new array to change it, and the data block follows.
- `getGraphNodes`: Returns the current nodes (`graphNodes`).
- `getArrows`: Returns the current arrows, built from the connections of the nodes: `{id, from, to, points, text?}` with `from`/`to` node objects.
- `taskList`: The tasks of the data block (`taskList`). Property only; assign a new array to change it, and the data block follows.
- `helpList`: The hints of the data block (`helpList`). Property only; assign a new array to change it, and the data block follows.
- `allowStudentEdit`: Whether students may add, move, connect, caption and delete nodes: true unless `disablestudentedit` is set.
- `allowStudentPan`: Whether students may pan and zoom the canvas: true unless `disablestudentpan` is set.
- `getSelectedSequence`: Returns the path selected so far: steps `{id, order, type: 'node' | 'arrow'}` in click order.
- `isSelectingSequence`: Whether path-selection mode is active, in which clicks on nodes and arrows add steps to the path (`getSelectedSequence()`). Setting it only switches the mode; `selectSequence()` toggles it, clears the node selection and, when switching off, the path.
- `setSelectedSequence`: Replaces the selected path: steps `{id, order, type: 'node' | 'arrow'}`.

**CSS parts:**
- `canvas`: The drawing surface with the chart.
- `workspace`: The area that holds the canvas and the overlay controls.

**CSS properties:**
- `--ww-text-color`: Text color of the controls and dialogs. Defaults to the inherited color.
- `--ww-font-family`: Font of the controls and dialogs. Defaults to the inherited font.
- `--ww-theme-accent-1`: Color of the canvas grid, the keyboard focus ring and the focus outline. Defaults to #104e8b.

**Methods:**
- `isEditable()`: Returns whether the widget is currently in an editable state based on the `contenteditable` attribute.
- `selectSequence()`: Toggle path-selection mode for solution checking. When turning off the mode, clears the current selected sequence, ends a running task recording and drops any selected node/arrow/rectangle, then triggers a redraw.
- `checkSolution(task)`: Compares the selected path with the task's `sequence`, step by step by `id` and `type` (`order` is not compared), and opens a dialog saying whether it is correct. Also sets the `pathCorrect` signal.
- `addTask()`: Append a new task with default title and content to the task list.
- `addHelp()`: Append a new hint with default title and content to the help list.
- `addGraphNode(node, text)`: Adds a node of the given type near the middle of the visible canvas, without connections. The node is appended to `graphNodes`, which updates the data block, and drawn.
- `fitToView()`: Zoom and pan so that the whole chart is in view.
- `deleteSelection()`: Removes the selected node(s) or arrow. Runs from Delete and Backspace while focus is in the widget (not in a text field or dialog). With nothing selected it declines the key, which then goes on to the page.

**Other methods:** `importMermaid([file])`, `exportMermaid()`, `exportPng()`

**Editing config:** `label: Flowchart`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Flowchart Basics: <code>&lt;webwriter-flowchart&gt;</code></summary>

```html
<webwriter-flowchart height="400" zoomlevel="50" canvasoffsetx="-112" canvasoffsety="-80" font="Courier_New" fontsize="16" theme="standard"><script type="application/json" slot="data">{"graphNodes":[{"id":"n1","node":"start","text":"Drawing connections","x":282,"y":182,"connections":[{"anchor":2,"direction":"to","connectedToId":"n2","arrowID":"a1"}]},{"id":"n2","node":"op","text":"Click on me","x":321,"y":278,"connections":[{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a2","text":"Drag from one of the blue triangles"},{"anchor":0,"direction":"from","connectedToId":"n1","arrowID":"a1"}]},{"id":"n3","node":"op","text":"Double-click on me","x":740,"y":375,"connections":[{"anchor":0,"direction":"from","connectedToId":"n9","arrowID":"a3"},{"anchor":2,"direction":"to","connectedToId":"n4","arrowID":"a4","text":"or on me"}]},{"id":"n4","node":"end","text":"End","x":812,"y":511,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a4"}]},{"id":"n5","node":"op","text":"Release over a node","x":282,"y":414,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a2"},{"anchor":2,"direction":"to","connectedToId":"n6","arrowID":"a5","text":"The anchor point is the nearest edge midpoint"}]},{"id":"n6","node":"op","text":"The arrow can be moved again","x":239,"y":543,"connections":[{"anchor":0,"direction":"from","connectedToId":"n5","arrowID":"a5"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a6","text":"Click on me and drag the circle at the tip"}]},{"id":"n7","node":"end","text":"End","x":359,"y":667,"connections":[{"anchor":0,"direction":"from","connectedToId":"n6","arrowID":"a6"}]},{"id":"n8","node":"end","text":"End","x":1232,"y":561,"connections":[{"anchor":0,"direction":"from","connectedToId":"n11","arrowID":"a7"}]},{"id":"n9","node":"start","text":"Change text","x":774,"y":278,"connections":[{"anchor":2,"direction":"to","connectedToId":"n3","arrowID":"a3"}]},{"id":"n10","node":"start","text":"Delete","x":1217,"y":219,"connections":[{"anchor":2,"direction":"to","connectedToId":"n12","arrowID":"a8"}]},{"id":"n11","node":"op","text":"'Clear chart' in the toolbox","x":1112,"y":464,"connections":[{"anchor":0,"direction":"from","connectedToId":"n12","arrowID":"a9"},{"anchor":2,"direction":"to","connectedToId":"n8","arrowID":"a7"}]},{"id":"n12","node":"op","text":"Right-click an element","x":1140,"y":319,"connections":[{"anchor":0,"direction":"from","connectedToId":"n10","arrowID":"a8"},{"anchor":2,"direction":"to","connectedToId":"n11","arrowID":"a9","text":"or via the keys: 'delete' and 'backspace'"}]}],"taskList":[],"helpList":[]}</script></webwriter-flowchart>
```

</details>

<details>
<summary>For Loop: <code>&lt;webwriter-flowchart&gt;</code></summary>

```html
<webwriter-flowchart height="400" zoomlevel="50" canvasoffsetx="-8" canvasoffsety="-33" font="Courier_New" fontsize="16" theme="standard"><script type="application/json" slot="data">{"graphNodes":[{"id":"n1","node":"start","text":"Start","x":559,"y":49,"connections":[{"anchor":2,"direction":"to","connectedToId":"n2","arrowID":"a1"}]},{"id":"n2","node":"op","text":"i = start value","x":511,"y":129,"connections":[{"anchor":0,"direction":"from","connectedToId":"n1","arrowID":"a1"},{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a2"}]},{"id":"n3","node":"op","text":"Statements...","x":520,"y":328,"connections":[{"anchor":0,"direction":"from","connectedToId":"n5","arrowID":"a3"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a4"}]},{"id":"n4","node":"connector","text":"","x":382,"y":334,"connections":[{"anchor":2,"direction":"from","connectedToId":"n7","arrowID":"a5"},{"anchor":0,"direction":"to","connectedToId":"n5","arrowID":"a6"}]},{"id":"n5","node":"decision","text":" i \u003c end value? ","x":506,"y":228,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a2"},{"anchor":1,"direction":"to","connectedToId":"n6","arrowID":"a7","text":"false"},{"anchor":2,"direction":"to","connectedToId":"n3","arrowID":"a3","text":"true"},{"anchor":3,"direction":"from","connectedToId":"n4","arrowID":"a6"}]},{"id":"n6","node":"i/o","text":"Output: 'Loop finished'","x":790,"y":419,"connections":[{"anchor":0,"direction":"from","connectedToId":"n5","arrowID":"a7"},{"anchor":2,"direction":"to","connectedToId":"n8","arrowID":"a8"}]},{"id":"n7","node":"op","text":"i = i + step value","x":496,"y":419,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a4"},{"anchor":2,"direction":"to","connectedToId":"n4","arrowID":"a5"}]},{"id":"n8","node":"end","text":"End","x":568,"y":568,"connections":[{"anchor":0,"direction":"from","connectedToId":"n6","arrowID":"a8"}]}],"taskList":[],"helpList":[]}</script></webwriter-flowchart>
```

</details>

<details>
<summary>If–Else: <code>&lt;webwriter-flowchart&gt;</code></summary>

```html
<webwriter-flowchart height="400" zoomlevel="70" canvasoffsetx="-70" canvasoffsety="-66" font="Courier_New" fontsize="16" theme="standard"><script type="application/json" slot="data">{"graphNodes":[{"id":"n1","node":"start","text":"Start","x":440,"y":77,"connections":[{"anchor":2,"direction":"to","connectedToId":"n2","arrowID":"a1"}]},{"id":"n2","node":"decision","text":" Is ___ true? ","x":397,"y":180,"connections":[{"anchor":0,"direction":"from","connectedToId":"n1","arrowID":"a1"},{"anchor":2,"direction":"to","connectedToId":"n3","arrowID":"a2","text":"Yes"},{"anchor":1,"direction":"to","connectedToId":"n4","arrowID":"a3","text":"No"}]},{"id":"n3","node":"op","text":"Then ___","x":425,"y":311,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a2"},{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a4"}]},{"id":"n4","node":"op","text":"Else ____","x":623,"y":311,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a3"},{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a5"}]},{"id":"n5","node":"end","text":"End","x":449,"y":467,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a4"},{"anchor":0,"direction":"from","connectedToId":"n4","arrowID":"a5"}]}],"taskList":[],"helpList":[]}</script></webwriter-flowchart>
```

</details>

<details>
<summary>Switch–Case: <code>&lt;webwriter-flowchart&gt;</code></summary>

```html
<webwriter-flowchart height="400" zoomlevel="50" canvasoffsetx="15" canvasoffsety="-56" font="Courier_New" fontsize="16" theme="standard"><script type="application/json" slot="data">{"graphNodes":[{"id":"n1","node":"start","text":"Start","x":586,"y":72,"connections":[{"anchor":2,"direction":"to","connectedToId":"n2","arrowID":"a1"}]},{"id":"n2","node":"i/o","text":"Input: x","x":572,"y":160,"connections":[{"anchor":0,"direction":"from","connectedToId":"n1","arrowID":"a1"},{"anchor":2,"direction":"to","connectedToId":"n3","arrowID":"a2"}]},{"id":"n3","node":"decision","text":"switch: x","x":567,"y":235,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a2"},{"anchor":2,"direction":"to","connectedToId":"n4","arrowID":"a3","text":"x == 0?"},{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a4","text":"x == 1?"},{"anchor":2,"direction":"to","connectedToId":"n6","arrowID":"a5","text":"default"}]},{"id":"n4","node":"op","text":"y = \"Zero\"","x":361,"y":325,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a3"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a6"}]},{"id":"n5","node":"op","text":"y = \"One\"","x":567,"y":365,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a4"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a7"}]},{"id":"n6","node":"op","text":"y = \"x is not 0 or 1\"","x":785,"y":325,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a5"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a8"}]},{"id":"n7","node":"i/o","text":"Output: y","x":567,"y":484,"connections":[{"anchor":0,"direction":"from","connectedToId":"n4","arrowID":"a6"},{"anchor":0,"direction":"from","connectedToId":"n5","arrowID":"a7"},{"anchor":0,"direction":"from","connectedToId":"n6","arrowID":"a8"},{"anchor":2,"direction":"to","connectedToId":"n8","arrowID":"a9"}]},{"id":"n8","node":"end","text":"End","x":596,"y":568,"connections":[{"anchor":0,"direction":"from","connectedToId":"n7","arrowID":"a9"}]}],"taskList":[],"helpList":[]}</script></webwriter-flowchart>
```

</details>

<details>
<summary>Flowchart Example: <code>&lt;webwriter-flowchart&gt;</code></summary>

```html
<webwriter-flowchart height="480" zoomlevel="50" canvasoffsetx="-90" canvasoffsety="-24" font="Courier_New" fontsize="16" theme="standard"><script type="application/json" slot="data">{"graphNodes":[{"id":"n1","node":"start","text":"Start","x":745,"y":36,"connections":[{"anchor":2,"direction":"to","connectedToId":"n2","arrowID":"a1"}]},{"id":"n2","node":"i/o","text":"Input: guess = \"heads\" or \"tails\"","x":610,"y":104,"connections":[{"anchor":0,"direction":"from","connectedToId":"n1","arrowID":"a1"},{"anchor":2,"direction":"to","connectedToId":"n3","arrowID":"a2"}]},{"id":"n3","node":"op","text":"Random number = (randomly 0 or 1)","x":610,"y":190,"connections":[{"anchor":0,"direction":"from","connectedToId":"n2","arrowID":"a2"},{"anchor":2,"direction":"to","connectedToId":"n4","arrowID":"a3"}]},{"id":"n4","node":"decision","text":" Random number == 0? ","x":668,"y":266,"connections":[{"anchor":0,"direction":"from","connectedToId":"n3","arrowID":"a3"},{"anchor":2,"direction":"to","connectedToId":"n5","arrowID":"a4","text":"Yes"},{"anchor":2,"direction":"to","connectedToId":"n6","arrowID":"a5","text":"No"}]},{"id":"n5","node":"op","text":"Side = \"heads\"","x":524,"y":372,"connections":[{"anchor":0,"direction":"from","connectedToId":"n4","arrowID":"a4"},{"anchor":2,"direction":"to","connectedToId":"n11","arrowID":"a6"}]},{"id":"n6","node":"op","text":"Side = \"tails\"","x":894,"y":372,"connections":[{"anchor":0,"direction":"from","connectedToId":"n4","arrowID":"a5"},{"anchor":2,"direction":"to","connectedToId":"n11","arrowID":"a7"}]},{"id":"n7","node":"end","text":"End","x":754,"y":722,"connections":[{"anchor":0,"direction":"from","connectedToId":"n9","arrowID":"a8"},{"anchor":0,"direction":"from","connectedToId":"n8","arrowID":"a9"}]},{"id":"n8","node":"i/o","text":"Output: \"Lost\"","x":910,"y":619,"connections":[{"anchor":0,"direction":"from","connectedToId":"n10","arrowID":"a10"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a9"}]},{"id":"n9","node":"i/o","text":"Output: \"Won\"","x":512,"y":619,"connections":[{"anchor":0,"direction":"from","connectedToId":"n10","arrowID":"a11"},{"anchor":2,"direction":"to","connectedToId":"n7","arrowID":"a8"}]},{"id":"n10","node":"decision","text":" Side == guess? ","x":692,"y":553,"connections":[{"anchor":0,"direction":"from","connectedToId":"n11","arrowID":"a12"},{"anchor":3,"direction":"to","connectedToId":"n9","arrowID":"a11","text":"Yes"},{"anchor":1,"direction":"to","connectedToId":"n8","arrowID":"a10","text":"No"}]},{"id":"n11","node":"i/o","text":"Output: side","x":711,"y":476,"connections":[{"anchor":0,"direction":"from","connectedToId":"n5","arrowID":"a6"},{"anchor":0,"direction":"from","connectedToId":"n6","arrowID":"a7"},{"anchor":2,"direction":"to","connectedToId":"n10","arrowID":"a12"}]}],"taskList":[],"helpList":[]}</script></webwriter-flowchart>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Flowchart Basics (`@webwriter/flowchart/snippets/Erklaerung.html`), For Loop (`@webwriter/flowchart/snippets/For-Schleife.html`), If–Else (`@webwriter/flowchart/snippets/If-Else.html`), Switch–Case (`@webwriter/flowchart/snippets/Switch.html`), Flowchart Example (`@webwriter/flowchart/snippets/Kontextbeispiel.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@2.0.0*
