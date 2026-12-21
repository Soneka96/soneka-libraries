import { useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react';

/** Handlers that a dismissible native modal dialog spreads onto its element. */
export interface BackdropDismissal {
    /** Notes whether a press starts on the backdrop. */
    readonly onPointerDown: (event: PointerEvent<HTMLDialogElement>) => void;
    /** Closes the dialog when a press that started on the backdrop also ends there. */
    readonly onClick: (event: MouseEvent<HTMLDialogElement>) => void;
}

/**
 * Closes a native modal dialog when the visitor clicks or taps its backdrop. A press counts only when it starts and ends
 * outside the dialog box, so selecting text, dragging a control or scrolling never dismisses the dialog. Each dialog
 * closes itself alone; the browser keeps the dialogs below it inert and gives Escape to the topmost one.
 *
 * A surface that may hold unsaved input, or that fills the screen, does not use it.
 */
export function useBackdropDismissal(): BackdropDismissal {
    const startedOnBackdropRef: RefObject<boolean> = useRef<boolean>(false);

    return {
        onPointerDown: (event) => {
            startedOnBackdropRef.current = isOnBackdrop(event);
        },
        onClick: (event) => {
            const isDismissal: boolean = startedOnBackdropRef.current && isOnBackdrop(event);
            startedOnBackdropRef.current = false;
            if (isDismissal) event.currentTarget.close();
        },
    };
}

/**
 * Tells whether a pointer event falls on the backdrop: the browser reports the dialog itself as its target, at a point
 * outside the dialog box. The box test keeps presses on the dialog's own padding and scrollbar.
 */
function isOnBackdrop(event: MouseEvent<HTMLDialogElement>): boolean {
    if (event.target !== event.currentTarget) return false;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();

    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}
