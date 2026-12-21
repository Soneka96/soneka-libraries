import type { JSX, ReactNode } from 'react';

import { HEADING_LEVEL_TAGS } from '#src/constants/constants';

import styles from './heading.module.css';

/** Props for {@link Heading}. */
export interface HeadingProps {
    /** Text of the heading. */
    children: ReactNode;
    /** Anchor of the heading, when another element refers to it. Absent or `undefined` sets none. */
    id?: string | undefined;
    /** Semantic heading level. Determines the rendered tag. */
    level: keyof typeof HEADING_LEVEL_TAGS;
}

/** Heading of one semantic level, which also selects its shared text style. */
export function Heading({ children, id, level }: HeadingProps): JSX.Element {
    const Tag: 'h1' | 'h2' | 'h3' = HEADING_LEVEL_TAGS[level];

    return (
        <Tag id={id} className={styles.heading}>
            {children}
        </Tag>
    );
}
