// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';

import { Heading, type HeadingProps } from '#src/components/heading.component.tsx';

describe('Function Heading() behaves correctly', () => {
    it.each([1, 2, 3] as const)('Function Heading() renders a heading element of level %s', (level) => {
        render(<Heading level={level}>Fly private</Heading>);

        expect(screen.getByRole('heading', { level, name: 'Fly private' })).toBeTruthy();
    });

    it('Function Heading() sets the id that another element refers to', () => {
        render(
            <Heading level={2} id="preview-heading">
                Preview
            </Heading>,
        );

        expect(screen.getByRole('heading', { name: 'Preview' }).id).toBe('preview-heading');
    });

    it('Function Heading() sets no id when none is given', () => {
        render(<Heading level={3}>Preview</Heading>);

        expect(screen.getByRole('heading', { name: 'Preview' }).hasAttribute('id')).toBe(false);
    });

    it('Function Heading() accepts only the supported levels and an id that may be absent', () => {
        expectTypeOf<HeadingProps['level']>().toEqualTypeOf<1 | 2 | 3>();
        expectTypeOf<{ children: string; level: 1; id: undefined }>().toExtend<HeadingProps>();
        // @ts-expect-error Level 4 has no tag or text style.
        const unsupportedLevel: JSX.Element = <Heading level={4}>Preview</Heading>;
        // @ts-expect-error A heading needs a level.
        const missingLevel: JSX.Element = <Heading>Preview</Heading>;

        expect([unsupportedLevel, missingLevel]).toHaveLength(2);
    });
});
