// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Container } from '#src/components/container.component.tsx';

/** Renders a container of one width tier and returns the class list of its element. */
function readClasses({ width }: { width?: 'narrow' | 'standard' | 'wide' }): string {
    const { container, unmount } = render(<Container {...(width === undefined ? {} : { width })}>content</Container>);
    const classes: string = container.firstElementChild?.className ?? '';
    unmount();

    return classes;
}

describe('Function Container() behaves correctly', () => {
    it('Function Container() renders its children in one element', () => {
        render(<Container>content</Container>);

        expect(screen.getByText('content').tagName).toBe('DIV');
    });

    it('Function Container() takes the standard width tier when width is omitted', () => {
        const defaultClasses: string = readClasses({});

        expect(defaultClasses).toBe(readClasses({ width: 'standard' }));
    });

    it('Function Container() gives each width tier its own classes', () => {
        const tiers: string[] = (['narrow', 'standard', 'wide'] as const).map((width) => readClasses({ width }));

        expect(new Set(tiers).size).toBe(3);
    });
});
