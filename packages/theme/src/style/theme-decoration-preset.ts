import type { ThemeDecoration } from './theme-decoration.interface.ts';
import type { ThemeEdge } from './theme-edge.interface.ts';

/**
 * Shaped edges that replace straight section boundaries: the foot of an opening, which reaches down over the section
 * below, and the top of a closing band and of a footer, which reach up over the section above. An edge set to `null`
 * stays straight.
 */
export interface ThemeDecorationEdges {
    /** Foot of every opening section. */
    readonly opening: ThemeEdge | null;
    /** Top of a closing band. */
    readonly closing: ThemeEdge | null;
    /** Top of a footer. */
    readonly footer: ThemeEdge | null;
}

/**
 * The complete decoration decisions of one theme. Each slot that the application names is exposed by its components
 * through the `decoration-<slot>` class, spelled in kebab case. Every slot is required: a decoration draws on it, and
 * `null` deliberately draws nothing. No slot takes the decoration of another slot. The slot names must not include
 * `edges`.
 *
 * A mapped type is necessary because each application owns the names of its slots and the compiler must require a
 * decision for every one of them.
 */
export type ThemeDecorationPreset<Slot extends string> = Readonly<Record<Slot, ThemeDecoration | null>> & {
    /** Shaped edges of the theme. */
    readonly edges: ThemeDecorationEdges;
};
