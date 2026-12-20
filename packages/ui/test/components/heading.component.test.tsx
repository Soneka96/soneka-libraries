// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Heading } from '#src/components/heading.component.tsx';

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
});
