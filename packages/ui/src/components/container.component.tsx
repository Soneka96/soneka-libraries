import type { JSX, ReactNode } from 'react';

import styles from './container.module.css';

/** Props for {@link Container}. */
export interface ContainerProps {
    /** Content held to the page width. */
    children: ReactNode;
    /** Max-width tier. Absent or `undefined` takes `"standard"`. */
    width?: 'narrow' | 'standard' | 'wide' | undefined;
}

/**
 * Fluid, max-width-constrained wrapper that protects readable content on
 * ultrawide screens while remaining full-width on narrower viewports.
 */
export function Container({ children, width = 'standard' }: ContainerProps): JSX.Element {
    return <div className={`${styles.container} ${styles[width]}`}>{children}</div>;
}
