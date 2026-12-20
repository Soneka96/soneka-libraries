// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { Container, type ContainerProps } from '#src/components/container.component.tsx';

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

    it('Function Container() accepts only a supported width tier, or none, and requires its children', () => {
        expectTypeOf<{ children: string; width: undefined }>().toExtend<ContainerProps>();
        // @ts-expect-error A width outside the three tiers has no class.
        const unsupportedWidth: JSX.Element = <Container width="huge">content</Container>;
        // @ts-expect-error A container without content is a mistake.
        const missingChildren: JSX.Element = <Container />;

        expect([unsupportedWidth, missingChildren]).toHaveLength(2);
    });
});
