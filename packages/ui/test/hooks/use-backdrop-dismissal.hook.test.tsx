// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi, type Mock } from 'vitest';

import { useBackdropDismissal, type BackdropDismissal } from '#src/hooks/use-backdrop-dismissal.hook';
import { DialogElementStub } from '#testing/dialog-element.stub';

/** A point inside the synthetic dialog box. */
const INSIDE: { clientX: number; clientY: number } = { clientX: 150, clientY: 150 };
/** A point on the backdrop of the synthetic dialog box. */
const OUTSIDE: { clientX: number; clientY: number } = { clientX: 20, clientY: 20 };

/** A dialog that the backdrop dismisses, with one control inside it. */
function DismissibleDialog({ onClose }: { onClose: () => void }): JSX.Element {
    const backdropDismissal: BackdropDismissal = useBackdropDismissal();

    return (
        <dialog aria-label="Synthetic dialog" onClose={onClose} {...backdropDismissal}>
            <button type="button">Inside control</button>
        </dialog>
    );
}

/** Mounts the open dialog with a box between 100 and 200 in both directions. */
function mountDismissibleDialog(): { dialog: HTMLDialogElement; closeCallback: Mock<() => void> } {
    const closeCallback: Mock<() => void> = vi.fn<() => void>();
    render(<DismissibleDialog onClose={closeCallback} />);
    const dialog: HTMLDialogElement = screen.getByRole<HTMLDialogElement>('dialog', { hidden: true });
    vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 100, 100));
    dialog.showModal();

    return { dialog, closeCallback };
}

/** Removes the dialog stub after each test. */
let restoreDialog: () => void;

beforeEach(() => {
    restoreDialog = DialogElementStub.install();
});

afterEach(() => {
    restoreDialog();
});

describe('Function useBackdropDismissal() behaves correctly', () => {
    it('Function useBackdropDismissal() closes the dialog when a press starts and ends on the backdrop', () => {
        const { dialog, closeCallback } = mountDismissibleDialog();

        fireEvent.pointerDown(dialog, OUTSIDE);
        fireEvent.click(dialog, OUTSIDE);

        expect(dialog.open).toBe(false);
        expect(closeCallback).toHaveBeenCalledOnce();
    });

    it.each([
        ['inside the box and ends on the backdrop', INSIDE, OUTSIDE],
        ['on the backdrop and ends inside the box', OUTSIDE, INSIDE],
        ['and ends on the padding of the dialog', INSIDE, INSIDE],
    ])('Function useBackdropDismissal() keeps the dialog open when a press starts %s', (_, start, end) => {
        const { dialog } = mountDismissibleDialog();

        fireEvent.pointerDown(dialog, start);
        fireEvent.click(dialog, end);

        expect(dialog.open).toBe(true);
    });

    it('Function useBackdropDismissal() keeps the dialog open when a control inside it is activated', () => {
        const { dialog } = mountDismissibleDialog();
        const control: HTMLElement = screen.getByRole('button', { name: 'Inside control' });

        fireEvent.pointerDown(control, OUTSIDE);
        fireEvent.click(control, OUTSIDE);

        expect(dialog.open).toBe(true);
    });

    it('Function useBackdropDismissal() keeps a reopened dialog open on a click without a new press', () => {
        const { dialog } = mountDismissibleDialog();
        fireEvent.pointerDown(dialog, OUTSIDE);
        fireEvent.click(dialog, OUTSIDE);
        dialog.showModal();

        fireEvent.click(dialog, OUTSIDE);

        expect(dialog.open).toBe(true);
    });

    it('Function useBackdropDismissal() keeps the dialog open on a click that no backdrop press started', () => {
        const { dialog } = mountDismissibleDialog();

        fireEvent.click(dialog, OUTSIDE);

        expect(dialog.open).toBe(true);
    });

    it('Function useBackdropDismissal() returns handlers that only a dialog element can take', () => {
        const backdropDismissal: BackdropDismissal = { onPointerDown: () => {}, onClick: () => {} };

        expectTypeOf(useBackdropDismissal).returns.toEqualTypeOf<BackdropDismissal>();
        expectTypeOf<BackdropDismissal>().toHaveProperty('onClick').toBeFunction();
        // @ts-expect-error The handlers close a dialog, so they do not fit a div.
        const notADialog: JSX.Element = <div {...backdropDismissal} />;
        // @ts-expect-error A returned handler is not replaced by the caller.
        backdropDismissal.onClick = () => {};

        expect(notADialog).toBeDefined();
    });
});
