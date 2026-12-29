/**
 * The document the WYSIWYG editor edits: what it can hold, and its way to and
 * from HTML. Internal: the public `utils` entry doesn't re-export any of it.
 */
import {
  DOMParser as DocumentParser,
  DOMSerializer,
  Schema,
  type Node,
  type NodeRange,
  type NodeType,
} from "prosemirror-model";
import { liftListItem, wrapInList } from "prosemirror-schema-list";
import type { Command, EditorState } from "prosemirror-state";

// A link to anywhere else, `javascript:` above all, is dropped
const SAFE_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"];

/** Whether an `href` leads to a page, an email address or a phone number. An
 * address on the site itself, such as `/apply`, does. */
export function isSafeHref(href: string) {
  try {
    const { protocol } = new URL(href, "https://site.invalid");
    return SAFE_PROTOCOLS.includes(protocol);
  } catch {
    return false;
  }
}

/** The `href` for what a person typed as a link's address, or `undefined` if
 * it isn't one. `gov.my` becomes `https://gov.my`. */
export function hrefFrom(typed: string) {
  const text = typed.trim();
  if (!text || /\s/.test(text)) return undefined;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)./i.test(text))
    return isSafeHref(text) ? text : undefined;
  if (/^[^@/:]+@[^@/:]+\.[^@/:]+$/.test(text)) return `mailto:${text}`;
  try {
    const { hostname, username } = new URL(`https://${text}`);
    return hostname.includes(".") && !username ? `https://${text}` : undefined;
  } catch {
    return undefined;
  }
}

const styled = (property: string, test: RegExp) => ({
  style: property,
  getAttrs: (value: string) => test.test(value) && null,
});

export const schema = new Schema({
  nodes: {
    doc: { content: "block+" },
    paragraph: {
      content: "inline*",
      group: "block",
      parseDOM: [{ tag: "p" }],
      toDOM: () => ["p", 0],
    },
    heading: {
      attrs: { level: { default: 1 } },
      content: "inline*",
      group: "block",
      defining: true,
      parseDOM: [1, 2, 3, 4, 5, 6].map((level) => ({
        tag: `h${level}`,
        attrs: { level },
      })),
      toDOM: ({ attrs }) => [`h${attrs.level}`, 0],
    },
    ordered_list: {
      attrs: { start: { default: 1 } },
      content: "list_item+",
      group: "block",
      parseDOM: [
        {
          tag: "ol",
          getAttrs: (list) => ({ start: (list as HTMLOListElement).start }),
        },
      ],
      toDOM: ({ attrs }) =>
        attrs.start === 1 ? ["ol", 0] : ["ol", { start: attrs.start }, 0],
    },
    bullet_list: {
      content: "list_item+",
      group: "block",
      parseDOM: [{ tag: "ul" }],
      toDOM: () => ["ul", 0],
    },
    list_item: {
      content: "(paragraph | heading) block*",
      defining: true,
      parseDOM: [{ tag: "li" }],
      toDOM: () => ["li", 0],
    },
    text: { group: "inline" },
    hard_break: {
      inline: true,
      group: "inline",
      selectable: false,
      parseDOM: [{ tag: "br" }],
      toDOM: () => ["br"],
    },
  },
  marks: {
    link: {
      attrs: { href: {} },
      inclusive: false,
      parseDOM: [
        {
          tag: "a[href]",
          getAttrs: (link) => {
            const href = (link as HTMLElement).getAttribute("href") ?? "";
            return isSafeHref(href) && { href };
          },
        },
      ],
      toDOM: ({ attrs }) => ["a", { href: attrs.href }, 0],
    },
    bold: {
      parseDOM: [
        { tag: "strong" },
        // Google Docs wraps what it copies in a `<b>` that isn't bold
        {
          tag: "b",
          getAttrs: (b) =>
            (b as HTMLElement).style.fontWeight !== "normal" && null,
        },
        styled("font-weight", /^(bold(er)?|[6-9]\d\d)$/),
      ],
      toDOM: () => ["strong", 0],
    },
    italic: {
      parseDOM: [{ tag: "em" }, { tag: "i" }, styled("font-style", /^italic$/)],
      toDOM: () => ["em", 0],
    },
    underline: {
      parseDOM: [{ tag: "u" }, styled("text-decoration", /underline/)],
      toDOM: () => ["u", 0],
    },
    strikethrough: {
      parseDOM: [
        { tag: "s" },
        { tag: "del" },
        { tag: "strike" },
        styled("text-decoration", /line-through/),
      ],
      toDOM: () => ["s", 0],
    },
  },
});

/** The document `html` holds, without anything the editor can't show: no
 * script of it runs, and no picture in it loads */
export function documentFrom(html: string): Node {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  return DocumentParser.fromSchema(schema).parse(body);
}

/** Whether the document has nothing in it but one empty paragraph */
export const isEmpty = (doc: Node) =>
  doc.childCount === 1 &&
  doc.firstChild?.type === schema.nodes.paragraph &&
  doc.firstChild.content.size === 0;

/** The document's HTML, "" when it's empty */
export function htmlFrom(doc: Node): string {
  if (isEmpty(doc)) return "";
  const holder = document.createElement("div");
  holder.append(
    DOMSerializer.fromSchema(schema).serializeFragment(doc.content),
  );
  return holder.innerHTML;
}

/** The type of the list the selection is in, the innermost one */
export function listAt({ selection }: EditorState): NodeType | undefined {
  const { $from, $to } = selection;
  const range: NodeRange | null = $from.blockRange($to);
  if (!range) return undefined;
  for (let depth = range.depth; depth > 0; depth--) {
    const { type } = $from.node(depth);
    if (type === schema.nodes.ordered_list || type === schema.nodes.bullet_list)
      return type;
  }
  return undefined;
}

/** Makes the selection a list of `type`, changes its list to one, or, when it
 * is one, takes it out of it */
export const toggleList =
  (type: NodeType): Command =>
  (state, dispatch) => {
    const current = listAt(state);
    if (current === type)
      return liftListItem(schema.nodes.list_item)(state, dispatch);
    if (!current) return wrapInList(type)(state, dispatch);
    const { $from } = state.selection;
    let depth = $from.depth;
    while ($from.node(depth).type !== current) depth--;
    dispatch?.(state.tr.setNodeMarkup($from.before(depth), type));
    return true;
  };

/** The link at `pos`, or on either side of it: where it starts and ends, and
 * its address */
export function linkAt(state: EditorState, pos: number) {
  const { link } = schema.marks;
  const { parent, parentOffset } = state.doc.resolve(pos);
  let { index, offset } = parent.childAfter(parentOffset);
  let mark = link.isInSet(parent.maybeChild(index)?.marks ?? []);
  if (!mark) {
    ({ index, offset } = parent.childBefore(parentOffset));
    mark = link.isInSet(parent.maybeChild(index)?.marks ?? []);
  }
  if (!mark) return undefined;
  const start = pos - parentOffset;
  let from = offset;
  let to = offset + parent.child(index).nodeSize;
  // One link is many nodes when part of it is bold
  for (let i = index - 1; i >= 0 && mark.isInSet(parent.child(i).marks); i--)
    from -= parent.child(i).nodeSize;
  for (
    let i = index + 1;
    i < parent.childCount && mark.isInSet(parent.child(i).marks);
    i++
  )
    to += parent.child(i).nodeSize;
  return {
    from: start + from,
    to: start + to,
    href: mark.attrs.href as string,
  };
}
