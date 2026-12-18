import { checkFileSize } from '@webwriter/widget/messages/shared';
import { LitElementWw, computed, signal } from '@webwriter/lit';
import { jsonData } from '@webwriter/lit/data';
import { localizer } from '@webwriter/lit/localize';
import { Permissions } from '@webwriter/lit/permissions';
import { Settings } from '@webwriter/lit/settings';
import { Shortcuts } from '@webwriter/lit/shortcuts';
import { html, LitElement, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { MsgFn } from "@lit/localize";

import { GraphNode } from '../model/graph-node';
import { Arrow } from '../model/arrow';
import { ItemList, type SequenceStep } from '../model/item-list';
import { sequencesMatch, type NodeType } from '../model/graph-edit';
import { createArrowsFromGraphNodes, reconnectArrows } from '../model/preset-helper';

import { addNodeInView, removeSelection } from '../components/canvas/node-edit';
import { CanvasPointer } from '../components/canvas/canvas-pointer';
import { CanvasKeyboard } from '../components/canvas/canvas-keyboard';
import { CanvasView } from '../components/canvas/canvas-view';
import { renderActionMenu, renderNodePalette, renderResizeHandle } from '../components/ui/toolbar';
import { renderDialogs, renderPrintView } from '../components/ui/dialogs';
import { exportImage, exportList, exportMermaid, exportPng, importList, importMermaid } from '../components/exchange';
import { TextPrompt } from '../components/ui/text-prompt';
import { papWidgetStyles } from '../components/flowchart.styles';

import "@webwriter/lit/shoelace.css";

import SlAlert from "@shoelace-style/shoelace/dist/components/alert/alert.component.js";
import SlButton from "@shoelace-style/shoelace/dist/components/button/button.component.js";
import SlDetails from "@shoelace-style/shoelace/dist/components/details/details.component.js";
import SlDialog from "@shoelace-style/shoelace/dist/components/dialog/dialog.component.js";
import SlIcon from "@shoelace-style/shoelace/dist/components/icon/icon.component.js";
import SlIconButton from "@shoelace-style/shoelace/dist/components/icon-button/icon-button.component.js";
import SlInput from "@shoelace-style/shoelace/dist/components/input/input.component.js";
import SlMenu from "@shoelace-style/shoelace/dist/components/menu/menu.component.js";
import SlMenuItem from "@shoelace-style/shoelace/dist/components/menu-item/menu-item.component.js";
import SlTextarea from "@shoelace-style/shoelace/dist/components/textarea/textarea.component.js";
import SlTooltip from "@shoelace-style/shoelace/dist/components/tooltip/tooltip.component.js";

import { sourceLocale, targetLocales } from "../../localization/generated/locale-codes.js";

/** What a drawer text reads from the widget: its catalog. */
type DrawerTexts = { msg: MsgFn };

/**
 * Programming flowchart on a canvas: sequence, branches and loops in the standard symbols. Use it to show an algorithm, to let students draw one, or to let them trace the path a program takes and check it against a task. All content is in the data block, `<script type="application/json" slot="data">`: the nodes with their arrows, the tasks and the hints. Set `disablestudentedit` for a chart that students read or trace; otherwise they can change it.
 *
 * @summary Create programming flowcharts with interactive tasks, using the standard symbols for steps, loops and branches.
 *
 * @tag webwriter-flowchart
 * @tagname webwriter-flowchart
 *
 * @data {schemas/flowchart.schema.json} - The nodes with their arrows, the tasks with their expected paths, and the hints.
 *
 * @attr {number} [canvasoffsetx=0] - Horizontal pan, added to every node `x` before zooming: positive moves the chart right. Changes when the chart is panned, zoomed or fitted.
 * @attr {number} [canvasoffsety=0] - Vertical pan, added to every node `y` before zooming: positive moves the chart down. Changes when the chart is panned, zoomed or fitted.
 *
 * @part canvas - The drawing surface with the chart.
 * @part workspace - The area that holds the canvas and the overlay controls.
 *
 * @cssprop --ww-text-color - Text color of the controls and dialogs. Defaults to the inherited color.
 * @cssprop --ww-font-family - Font of the controls and dialogs. Defaults to the inherited font.
 * @cssprop --ww-theme-accent-1 - Color of the canvas grid, the keyboard focus ring and the focus outline. Defaults to #104e8b.
 */
@customElement('webwriter-flowchart')
export class WebwriterFlowchart extends Settings(LitElementWw, {
    /** Zoom in percent. At 100 one unit of the node coordinates is one CSS pixel. Changes when the chart is zoomed or fitted. */
    zoomLevel: { type: "number", default: 100, min: 50, max: 200, step: 10, attribute: 'zoomlevel', label: (widget: DrawerTexts) => ({ _: widget.msg('Zoom') }) },
    /** Students cannot add, move, connect, caption or delete nodes; the node palette and the height handle are hidden. Authors can always edit. */
    disableStudentEdit: { type: "checkbox", attribute: 'disablestudentedit', label: (widget: DrawerTexts) => ({ _: widget.msg('Disable student editing') }) },
    /** Students cannot pan or zoom the canvas (wheel, drag, pinch, keys). Authors can always pan and zoom. */
    disableStudentPan: { type: "checkbox", attribute: 'disablestudentpan', label: (widget: DrawerTexts) => ({ _: widget.msg('Disable student panning') }) },
    /** Font of node and arrow captions; underscores stand for spaces. Courier New is drawn bold. */
    font: { type: 'select', default: 'Courier_New', attribute: 'font', label: (widget: DrawerTexts) => ({ _: widget.msg('Font') }), options: [
        { value: 'Arial', label: (widget: DrawerTexts) => ({ _: widget.msg('Arial') }) },
        { value: 'Courier_New', label: (widget: DrawerTexts) => ({ _: widget.msg('Courier New') }) },
        { value: 'Times_New_Roman', label: (widget: DrawerTexts) => ({ _: widget.msg('Times New Roman') }) },
        { value: 'Verdana', label: (widget: DrawerTexts) => ({ _: widget.msg('Verdana') }) },
    ] },
    /** Caption size in pixels; node boxes grow with it. On screen it scales with `zoomlevel`. */
    fontSize: { type: "number", default: 16, min: 8, max: 40, step: 1, attribute: 'fontsize', label: (widget: DrawerTexts) => ({ _: widget.msg('Font size') }) },
    /** Node fills: `standard` by type (red start/end, yellow process, blue decision, green I/O, grey sub/connector), `pastel` lighter, `mono` light blue, `s/w` white. Outlines, arrows and text are black. */
    theme: { type: 'select', default: 'standard', attribute: 'theme', label: (widget: DrawerTexts) => ({ _: widget.msg('Theme') }), options: [
        { value: 'standard', label: (widget: DrawerTexts) => ({ _: widget.msg('Standard') }) },
        { value: 'pastel', label: (widget: DrawerTexts) => ({ _: widget.msg('Pastel') }) },
        { value: 'mono', label: (widget: DrawerTexts) => ({ _: widget.msg('Mono') }) },
        { value: 's/w', label: (widget: DrawerTexts) => ({ _: widget.msg('Black/White') }) },
    ] },
} as const) {
    get options() {
        return {
            ...super.options,
            importMermaid: { type: "file" as const, accept: ".mmd", label: { _: "Import Mermaid", de: "Mermaid importieren" } },
            exportMermaid: { type: "button" as const, label: { _: "Export Mermaid", de: "Mermaid exportieren" } },
            exportPng: { type: "button" as const, label: { _: "Export PNG", de: "PNG exportieren" } },
            deleteSelection: { type: "button" as const, label: { _: 'Delete' }, shortcut: ['Delete', 'Backspace'], hidden: true },
            fitToView: { type: "button" as const, label: this.msg('Fit to view') },
            clearAll: {
                type: "button" as const,
                label: this.msg('Clear chart'),
                intent: 'danger' as const,
                confirm: this.msg('Are you sure, that you want to delete everything?'),
            },
        };
    }

    static conversions = {
        ol: { from: importList, to: exportList },
        ul: { from: importList },
        img: { to: exportImage },
    };
    async importMermaid([file]: File[]) {
        await checkFileSize(this, file);
        return importMermaid.call(this, file)
    }
    exportMermaid() { return exportMermaid.call(this) }
    exportPng() { return exportPng.call(this) }

    /** @internal Component style (provided by papWidgetStyles). */
    static styles = papWidgetStyles;

    /** @internal Scoped child elements used by the widget. */
    static scopedElements = {
        'sl-alert': SlAlert,
        'sl-button': SlButton,
        'sl-details': SlDetails,
        'sl-dialog': SlDialog,
        'sl-icon': SlIcon,
        'sl-icon-button': SlIconButton,
        'sl-input': SlInput,
        'sl-menu': SlMenu,
        'sl-menu-item': SlMenuItem,
        'sl-textarea': SlTextarea,
        'sl-tooltip': SlTooltip
    };

    /** @internal Focus delegation for better keyboard support. */
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    // The widget's catalogs. The drawer labels above are asked again by Settings when the language changes.
    localize = localizer(this, { sourceLocale, targetLocales, drawer: true, load: (locale) => import(`../../localization/generated/${locale}.ts`) });
    readonly msg = this.localize.msg;

    /** @internal Edit-mode answer of the Permissions module. */
    #permissions = new Permissions(this);

    /** @internal Runs `deleteSelection` for its declared keys. */
    #shortcuts = new Shortcuts(this);

    /** @internal The JSON data block: nodes, tasks and hints. Rewritten whenever one of them changes. */
    #data = jsonData(this, {
        defaults: { graphNodes: [] as GraphNode[], taskList: [] as ItemList[], helpList: [] as ItemList[] },
        changed: (value) => this.adoptData(value),
    });

    /** The nodes of the data block (`graphNodes`), with their arrows as connections. Property only; assign a new array to change it, and the data block follows. */
    @property({ type: Array, attribute: false }) accessor graphNodes: GraphNode[] = [];

    /** @internal Backs the published signals. */
    readonly #pathCorrect = signal(false);
    readonly #selected = signal('');

    /** Signals that other widgets read as `#id[name]`. They describe the reader's session and are not stored in the document. */
    readonly signals = {
        /** True while the path last checked against a task was correct; false after a wrong path or when path selection ends. */
        pathCorrect: { signal: computed(() => this.#pathCorrect.get()), shape: 'boolean', label: 'Path correct' },
        /** Caption of the selected node without its padding, or an empty string. */
        selected: { signal: computed(() => this.#selected.get()), shape: 'string', label: 'Selected node' },
    };

    /** @internal Currently selected/focused node. */
    @property({ type: Object }) accessor selectedNode: GraphNode | undefined = undefined;

    /**
     * @internal Arrows between nodes, built from the `to` connections of `graphNodes` on every load and change.
     * Runtime state with node object references, not content: arrows are authored as connections in the data block.
     */
    @property({ type: Array }) accessor arrows: Arrow[] = [];

    /** @internal Currently selected/focused arrow. */
    @property({ type: Object }) accessor selectedArrow: Arrow | undefined = undefined;

    /** Returns the current nodes (`graphNodes`). */
    getGraphNodes = () => this.graphNodes;

    /** Returns the current arrows, built from the connections of the nodes: `{id, from, to, points, text?}` with `from`/`to` node objects. */
    getArrows = () => this.arrows;

    /** The tasks of the data block (`taskList`). Property only; assign a new array to change it, and the data block follows. */
    @property({ type: Array, attribute: false }) accessor taskList: ItemList[] = [];

    /** The hints of the data block (`helpList`). Property only; assign a new array to change it, and the data block follows. */
    @property({ type: Array, attribute: false }) accessor helpList: ItemList[] = [];

    /** @internal Take over a data block that changed from outside (load, remote update, undo). */
    private adoptData(data: { graphNodes: GraphNode[]; taskList: ItemList[]; helpList: ItemList[] }) {
        if (JSON.stringify(data.graphNodes) !== JSON.stringify(this.graphNodes)) this.graphNodes = structuredClone(data.graphNodes);
        if (JSON.stringify(data.taskList) !== JSON.stringify(this.taskList)) this.taskList = structuredClone(data.taskList);
        if (JSON.stringify(data.helpList) !== JSON.stringify(this.helpList)) this.helpList = structuredClone(data.helpList);
        this.arrows = createArrowsFromGraphNodes(this.arrows, this.graphNodes);
        reconnectArrows(this.arrows, this.graphNodes);
        if (this.canvas && this.ctx) this.view.redrawCanvas();
    }

    /** Canvas height in CSS pixels; the canvas is as wide as the widget. The handle under the canvas changes it, not below 400; in fullscreen the canvas fills the screen instead. */
    @property({ type: Number, reflect: true, attribute: true }) accessor height: number = 400;

    /** @internal Runtime canvas height; tracks drag-resize/fullscreen. */
    @property({ type: Number }) accessor currentHeight: number = this.height;

    /** @internal Rendering settings handed to the drawers; derived from the options so that changing one takes effect on the next redraw. */
    get graphSettings(): { font: string; fontSize: number; theme: string } {
        return { font: this.fontFamily, fontSize: Number(this.fontSize), theme: this.theme };
    }

    /** @internal CSS font family for the selected `font` option. */
    private get fontFamily(): string {
        return this.font.replace(/_/g, ' ');
    }

    /** @internal Horizontal pan. Documented in the class comment as the `canvasoffsetx` attribute, since the manifest analyzer would name it `canvasOffsetX` while Lit lowercases it. */
    @property({ type: Number, reflect: true, attribute: true }) accessor canvasOffsetX: number = 0;

    /** @internal Vertical pan. Documented in the class comment as the `canvasoffsety` attribute, since the manifest analyzer would name it `canvasOffsetY` while Lit lowercases it. */
    @property({ type: Number, reflect: true, attribute: true }) accessor canvasOffsetY: number = 0;

    /** Whether students may add, move, connect, caption and delete nodes: true unless `disablestudentedit` is set. */
    get allowStudentEdit(): boolean {
        return !this.disableStudentEdit;
    }

    /** Whether students may pan and zoom the canvas: true unless `disablestudentpan` is set. */
    get allowStudentPan(): boolean {
        return !this.disableStudentPan;
    }

    /** @internal Whether the widget is in fullscreen mode; follows the document's fullscreen element, not set by authors. */
    @property({ type: Boolean }) accessor fullscreen = false;

    /** @internal Text prompt for node and arrow captions. */
    readonly prompt = new TextPrompt(this);

    /** @internal Edit-mode answer of the previous update, to notice entering edit mode. */
    #wasEditing = false;

    /** @internal Drawing, zoom, size and fullscreen of the canvas. */
    readonly view = new CanvasView(this);

    /** @internal Keyboard input on the canvas. */
    readonly keyboard = new CanvasKeyboard(this);

    /** @internal Screen reader announcement for the node the keyboard moved to. */
    @state() accessor announcement = '';

    /** @internal Mouse, touch and pen input on the canvas. */
    readonly pointer = new CanvasPointer(this);

    /** @internal Keeps the canvas in sync with the host box (fullscreen, window resize). */
    private resizeObserver = new ResizeObserver(() => this.view.syncLayout());

    /** @internal Canvas element reference. */
    canvas!: HTMLCanvasElement;

    /** @internal 2D drawing context for the canvas. */
    ctx!: CanvasRenderingContext2D;

    /** @internal Canvas panning (grab) state. */
    @state() accessor isGrabbing = false;

    /** @internal Path selection mode (for solution checking). */
    private _isSelectingSequence = false;

    /** @internal Currently selected path sequence. */
    selectedSequence: SequenceStep[] = [];

    /** Returns the path selected so far: steps `{id, order, type: 'node' | 'arrow'}` in click order. */
    getSelectedSequence = () => this.selectedSequence;

    /** Whether path-selection mode is active, in which clicks on nodes and arrows add steps to the path (`getSelectedSequence()`).
     * Setting it only switches the mode; `selectSequence()` toggles it, clears the node selection and, when switching off, the path.
     * @returns {boolean} */
    get isSelectingSequence() {
        return this._isSelectingSequence;
    }

    /** Whether path-selection mode is active, in which clicks on nodes and arrows add steps to the path (`getSelectedSequence()`).
     * Setting it only switches the mode; `selectSequence()` toggles it, clears the node selection and, when switching off, the path.
     * @param {boolean} value */
    set isSelectingSequence(value: boolean) {
        const oldValue = this._isSelectingSequence;
        this._isSelectingSequence = value;
        if (oldValue !== value) {
            this.requestUpdate();
        }
    }

    /** @internal Which of the mutually exclusive side panels is open. */
    @state() accessor openMenu: 'task' | 'help' | null = null;

    /** @internal Whether the node palette at the bottom is expanded. */
    @state() accessor flowMenuOpen = true;

    /** @internal Whether the height handle is being dragged, drives its highlight. */
    @state() accessor resizing = false;

    /** @internal Widget-relative position of the context menu, or null when closed. */
    @state() accessor contextMenuAt: { x: number; y: number } | null = null;

    /**
     * @internal Index of the task whose path is currently being recorded, or null.
     * Drives the "Cancel"/"Save path" buttons that used to be toggled via `style.display`.
     */
    @state() accessor sequenceEditIndex: number | null = null;

    /** @internal Node/arrow whose caption is being edited, or null when the dialog is closed. */
    @state() accessor textPrompt: { type: 'node' | 'arrow'; index: number; value: string } | null = null;

    /** @internal Whether the "delete everything" confirmation is open. */
    @state() accessor confirmOpen = false;

    /** @internal Whether the last checked path was correct; picks the solution alert's variant. */
    @state() accessor solutionCorrect = false;

    /** @internal Message of the solution dialog, set by `checkSolution()`. */
    @property({ type: String }) accessor solutionMessage: string = '';

    /** @internal Whether the solution dialog is open, set by `checkSolution()`. */
    @property({ type: Boolean }) accessor showSolution: boolean = false;

    /** @internal Multi-select of nodes (drag box). */
    @property({ type: Array }) accessor selectedNodes: GraphNode[] = [];

    /**
     * Returns whether the widget is currently in an editable state
     * based on the `contenteditable` attribute.
     * @returns {boolean}
     */
    public isEditable(): boolean {
        return this.#permissions.editing;
    }

    /** @internal Lit lifecycle: canvas setup, zoom/apply, initial redraw. */
    firstUpdated() {
        this.canvas = this.shadowRoot?.querySelector('canvas') as HTMLCanvasElement;
		const dpi = window.devicePixelRatio || 1;
        this.canvas.width = this.clientWidth * dpi;
        this.canvas.height = this.currentHeight * dpi;
        const workspace = this.shadowRoot?.querySelector('.workspace') as HTMLElement;
        workspace.style.setProperty('--widget-height', `${this.currentHeight}px`);

        this.ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
        this.view.updateCanvasOffset(); // Update the offset

        this.arrows = createArrowsFromGraphNodes(this.arrows, this.graphNodes);

        this.view.applyZoom();
        this.view.redrawCanvas();
        this.view.updateTouchAction();

        if(this.allowStudentPan && !this.allowStudentEdit && !this.isEditable()){
            this.isGrabbing = true
        }
    }

    /** @internal Releases document and print listeners when the chart detaches. */
    #documentListeners?: AbortController;

    /** @internal Lifecycle: wire global listeners and custom events. */
    connectedCallback() {
        super.connectedCallback();

        this.#documentListeners = new AbortController();
        const { signal } = this.#documentListeners;
        this.ownerDocument.defaultView?.addEventListener('beforeprint', this.view.beginPrint, { signal });
        this.ownerDocument.defaultView?.addEventListener('afterprint', this.view.endPrint, { signal });

        this.ownerDocument.addEventListener('ww-themechange', () => {
            if (this.canvas && this.ctx) this.view.redrawCanvas();
        }, { signal });
        this.resizeObserver.observe(this);
        this.addEventListener('fullscreenchange', this.view.syncLayout);
        this.addEventListener('startSelectSequence', this.selectSequence);
    }

    /** @internal Lifecycle: teardown listeners. */
    disconnectedCallback() {
        this.#documentListeners?.abort();
        this.view.endPrint();
        this.pointer.cancelLongPress();
        this.resizeObserver.disconnect();
        this.removeEventListener('fullscreenchange', this.view.syncLayout);
        this.removeEventListener('startSelectSequence', this.selectSequence);
        super.disconnectedCallback();
    }

    /**
     * @internal Lit lifecycle: take over `height` before drawing. `currentHeight` starts at the default, before the
     * authored attribute is read, and would otherwise size the canvas wrongly first and resize it from the ResizeObserver.
     */
    willUpdate(changedProperties: PropertyValues<this>) {
        super.willUpdate(changedProperties);
        if (changedProperties.has('height') && !this.resizing && !this.fullscreen) this.currentHeight = this.height;
    }

    /** @internal Lit lifecycle: auto-delete empty items on entering edit mode. */
    updated(changedProperties: PropertyValues<this>) {
        // A height set from outside (undo, a remote change) resizes the canvas; the first one is sized by firstUpdated.
        if (changedProperties.has('height') && changedProperties.get('height') !== undefined) this.view.syncLayout();
        const dataChanged = (['graphNodes', 'taskList', 'helpList'] as const).some((name) => changedProperties.has(name));
        if (dataChanged) {
            // Copies, because the canvas edits the nodes in place and the data block must not follow before this write.
            this.#data.set({ graphNodes: structuredClone(this.graphNodes), taskList: structuredClone(this.taskList), helpList: structuredClone(this.helpList) });
        }
        const editing = this.isEditable();
        const enteredEditMode = editing && !this.#wasEditing;
        this.#wasEditing = editing;
        if (enteredEditMode) {
            this.taskList = this.taskList.filter((task) => task.titel?.trim() || task.content?.trim());
            this.helpList = this.helpList.filter((help) => help.titel?.trim() || help.content?.trim());
        }
        if (changedProperties.has('selectedNode')) this.#selected.set(this.selectedNode?.text.trim() ?? '');
        this.view.updateTouchAction();
        this.view.applyOptionChanges(changedProperties);
    }

    /**
     * Toggle path-selection mode for solution checking.
     * When turning off the mode, clears the current selected sequence, ends a running
     * task recording and drops any selected node/arrow/rectangle, then triggers a redraw.
     *
     * @returns {void}
     */
    selectSequence() {
        this.isSelectingSequence = !this.isSelectingSequence;

        if (!this.isSelectingSequence) {
            this.selectedSequence = [];
            this.#pathCorrect.set(false);
            // Without the selection mode no task can record.
            this.sequenceEditIndex = null;
        }

        // Deselect all selected graph elements
        this.selectedNode = undefined;
        this.selectedArrow = undefined;
        this.pointer.selectionRectangle = undefined;

        this.view.redrawCanvas();
    }

    /**
     * Compares the selected path with the task's `sequence`, step by step by `id` and `type` (`order` is not compared),
     * and opens a dialog saying whether it is correct. Also sets the `pathCorrect` signal.
     * @param task - A task of `taskList`: `{titel, content, sequence?}`.
     */
    checkSolution(task: ItemList) {
        if (sequencesMatch(this.selectedSequence, task.sequence)) {
            this.showSolutionWithMessage(this.msg('The selected path is correct!'), true);
        } else {
            this.showSolutionWithMessage(this.msg('Unfortunately, the selected path is wrong!'));
        }
    }

    /** @internal Show or hide one of the overlay menus and move focus to the host. */
    toggleMenu(menu: 'task' | 'flow' | 'context' | 'preset' | 'help') {
        switch (menu) {
            case 'flow':
                this.flowMenuOpen = !this.flowMenuOpen;
                break;
            case 'context':
                this.contextMenuAt = null;
                break;
            case 'task':
            case 'help':
                // The side panels are mutually exclusive, so opening one closes the others.
                this.openMenu = this.openMenu === menu ? null : menu;
                break;
            case 'preset':
                // Preset menu is not built yet; nothing to toggle.
                break;
        }
        this.focus();
    }

    /** Replaces the selected path: steps `{id, order, type: 'node' | 'arrow'}`. */
    setSelectedSequence = (sequence: SequenceStep[]) => {
        this.selectedSequence = sequence;
    };

    /** Append a new task with default title and content to the task list. */
    addTask() {
        this.taskList = [...this.taskList, { titel: this.msg('Title'), content: this.msg('Task') }];
    }

    /** Append a new hint with default title and content to the help list. */
    addHelp() {
        this.helpList = [...this.helpList, { titel: this.msg('Title'), content: this.msg('Hint') }];
    }

    /** @internal The path check is offered while a path is being selected, a task has one recorded and the author is not editing. */
    get showSolutionMenu(): boolean {
        return this.isSelectingSequence && this.taskList.some((task) => task.sequence?.length) && !this.isEditable();
    }

    /** @internal Toggle canvas panning ("grab") mode and clear the node selection. */
    grabCanvas = () => {
        this.isGrabbing = !this.isGrabbing;
        this.selectedNode = undefined;
    }

    /** @internal Cyclic index used by `addGraphNode()` to stagger the placement of quickly inserted nodes. */
    private addGraphNodeIndex = 0;

    /**
     * Adds a node of the given type near the middle of the visible canvas, without connections.
     * The node is appended to `graphNodes`, which updates the data block, and drawn.
     * @param {'start'|'end'|'op'|'decision'|'connector'|'i/o'|'sub'|'text'} node - Node type.
     * @param {string} text - Initial text label for the node.
     * @returns {void}
     */
    addGraphNode(node: NodeType, text: string) {
        addNodeInView(this, node, text, this.addGraphNodeIndex);
        this.addGraphNodeIndex = (this.addGraphNodeIndex + 1) % 3;
    }

    /** Zoom and pan so that the whole chart is in view. */
    fitToView() {
        this.view.fitToContent();
    }

    /** @internal Clear all nodes and arrows and reset the selection. */
    clearAll() {
        this.graphNodes = [];
        this.selectedNode = undefined;
        this.arrows = [];
        this.pointer.arrowStart = undefined;
        this.view.redrawCanvas();
    }

    /** @internal Delete selected node(s) or arrow; maintain connections; redraw. */
    deleteSelectedObject() {
        removeSelection(this);
        this.toggleMenu('context');
        this.view.redrawCanvas();
    }

    /**
     * Removes the selected node(s) or arrow. Runs from Delete and Backspace while focus is in the widget (not in a text field or dialog).
     * With nothing selected it declines the key, which then goes on to the page.
     */
    deleteSelection() {
        if (this.textPrompt || this.confirmOpen) return;
        if (!this.selectedNodes?.length && !this.selectedNode && !this.selectedArrow) return false;
        this.deleteSelectedObject();
    }

    /** @internal Keep `openMenu` in sync when a panel is dismissed via Escape or the overlay. */
    handleMenuHide = (event: Event) => {
        if (event.target === event.currentTarget) {
            this.openMenu = null;
        }
    };

    /** @internal Show solution overlay with a message. */
    showSolutionWithMessage(message: string, correct = false) {
        this.solutionMessage = message;
        this.solutionCorrect = correct;
        this.#pathCorrect.set(correct);
        this.showSolution = true;
    }

    /** @internal Close the solution overlay. */
    closeSolution = () => {
        this.showSolution = false;
    };

    render() {
        return html`
            <div class="workspace" part="workspace" @scroll="${this.view.handleScroll}" @dragstart="${this.view.handleWorkspaceDragStart}">
                <canvas
                    part="canvas"
                    tabindex="0"
                    role="application"
                    aria-label="${this.msg('Flowchart')}"
                    aria-describedby="canvas-help"
                    @keydown="${this.keyboard.handleKeyDown}"
                    @focus="${this.keyboard.handleFocus}"
                    @blur="${this.keyboard.handleBlur}"
                    @pointerdown="${this.pointer.handlePointerDown}"
                    @pointerup="${this.pointer.handlePointerUp}"
                    @pointermove="${this.pointer.handlePointerMove}"
                    @pointercancel="${this.pointer.handlePointerCancel}"
                    @dblclick="${this.pointer.handleNativeDoubleClick}"
                    @click="${this.pointer.handleNativeClick}"
                    @contextmenu="${this.pointer.handleContextMenu}"
                    @wheel="${this.view.handleWheel}"
                ></canvas>
                <p id="canvas-help" class="visually-hidden">${this.msg('Arrow keys select a node. Enter edits it or adds it to the path. A selects its arrows, C connects it to another node, Alt and arrow keys move it, Shift and arrow keys pan, plus and minus zoom, 0 fits the chart.')}</p>
                <div class="visually-hidden" role="status" aria-live="polite">${this.announcement}</div>
                ${renderActionMenu(this)}
                ${renderNodePalette(this)}
                ${renderDialogs(this)}
            </div>
            ${renderResizeHandle(this)}
            ${renderPrintView(this)}
        `;
    }
}
