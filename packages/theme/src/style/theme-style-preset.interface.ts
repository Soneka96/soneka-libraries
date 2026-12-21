import type { ThemeFontFace } from './theme-font-face.interface.ts';
import type { ThemeSurfaceTone } from './theme-surface-tone.interface.ts';
import type { ThemeTextStyle } from './theme-text-style.interface.ts';

/**
 * Typography, geometry and surface treatment of one presentation style. Colors appear only as references to semantic
 * roles, so a style works with every theme definition.
 *
 * Each property name becomes the end of a CSS custom property name, so the `headlineLarge` text style is
 * `--text-headline-large`. A surface name becomes the end of a class name instead.
 */
export interface ThemeStylePreset {
    /** Font files that the preset serves itself. Only the faces of the published preset enter the build. */
    readonly fontFaces: readonly ThemeFontFace[];
    /** Spacing scale. */
    readonly space: Readonly<{
        /** First step of the scale. */
        1: string;
        /** Second step of the scale. */
        2: string;
        /** Third step of the scale. */
        3: string;
        /** Fourth step of the scale. */
        4: string;
        /** Fifth step of the scale. */
        5: string;
        /** Sixth step of the scale. */
        6: string;
        /** Seventh step of the scale. */
        7: string;
        /** Eighth step of the scale. */
        8: string;
    }>;
    /** Corner radii. */
    readonly radius: Readonly<{
        /** Buttons, inputs, tooltips and other controls. */
        control: string;
        /** Panels, dialogs, cards and photographs. */
        surface: string;
    }>;
    /** Maximum widths of page containers. */
    readonly containerWidth: Readonly<{
        /** Reading column. */
        narrow: string;
        /** Ordinary section. */
        standard: string;
        /** Wide editorial section. */
        wide: string;
    }>;
    /** Outline widths and offsets. */
    readonly outline: Readonly<{
        /** Width of borders and underlines. */
        borderWidth: string;
        /** Width of the focus indicator. */
        focusRingWidth: string;
        /** Distance of the focus indicator from its control. */
        focusRingOffset: string;
    }>;
    /** Shadow geometry, which the factory completes with the scrim color. */
    readonly elevation: Readonly<{
        /** Dialogs and overlay cards. */
        overlay: string;
        /** Raised controls. */
        raised: string;
        /** Raised controls under a pointer. */
        lifted: string;
    }>;
    /** Typography hierarchy. */
    readonly textTheme: Readonly<{
        /** Page headline. */
        displayLarge: ThemeTextStyle;
        /** Large status numeral of a message page. */
        displayNumeral: ThemeTextStyle;
        /** Section heading. */
        headlineLarge: ThemeTextStyle;
        /** Heading of a panel or a document section. */
        headlineSmall: ThemeTextStyle;
        /** A sentence set apart from its running text as a quotation. */
        pullQuote: ThemeTextStyle;
        /** Title of a list item or a disclosure. */
        titleMedium: ThemeTextStyle;
        /** Opening and editorial running text. */
        bodyLarge: ThemeTextStyle;
        /** Ordinary running text. */
        bodyMedium: ThemeTextStyle;
        /** Dense supporting text. */
        bodySmall: ThemeTextStyle;
        /** Buttons and other controls. */
        labelLarge: ThemeTextStyle;
        /** Eyebrows and navigation, set in capitals by their components. */
        labelMedium: ThemeTextStyle;
        /** Small capital headings and step numbers. */
        labelSmall: ThemeTextStyle;
    }>;
    /** Sizes that text-bearing controls share. */
    readonly control: Readonly<{
        /** Smallest target of an interactive control. */
        minHeight: string;
        /** Height of the main call to action and closing actions. */
        prominentHeight: string;
        /** Padding around the text of a button. */
        padding: string;
    }>;
    /** Page geometry that several screens share. */
    readonly layout: Readonly<{
        /** Horizontal padding of a page container. */
        pageGutter: string;
        /** Vertical padding of a content section. */
        sectionPadding: string;
        /** Gap between the items of a content grid. */
        gridGap: string;
        /** Gap between the two columns of an editorial section. */
        splitGap: string;
    }>;
    /** Appearance of text actions. */
    readonly button: Readonly<{
        /** Corner radius. */
        radius: string;
        /**
         * Corner radius of a main action as one length, which the shared recipe limits to half the action height. A
         * component with its own panel shape may replace it.
         */
        prominentRadius: string;
        /** Capitalization of the label. */
        textTransform: string;
        /** Letter spacing of the label. */
        letterSpacing: string;
        /** CSS `content` of the decorative mark after a main action, or `none`. */
        trailingContent: string;
        /**
         * CSS box shadow of a primary action, such as a soft glow, or `none`. Any color references a semantic color
         * variable.
         */
        shadow: string;
    }>;
    /** Tone of every surface of the application. */
    readonly surfaces: Readonly<{
        /** Ordinary surfaces, which the whole document starts from. */
        page: ThemeSurfaceTone;
        /** Brand tints, whose components paint the background from the `accentContainer` role. */
        brand: Readonly<Omit<ThemeSurfaceTone, 'fill'>>;
        /** Light reading surfaces. */
        inverse: ThemeSurfaceTone;
        /** Dialogs and their cards. */
        inverseElevated: ThemeSurfaceTone;
        /** Panel that holds the main call to action. */
        feature: ThemeSurfaceTone;
        /** Closing band of a landing page. */
        closing: ThemeSurfaceTone;
    }>;
    /** Geometry of decorative symbols and numbered step rings, whose colors each surface tone sets. */
    readonly marker: Readonly<{
        /** Width and height of a symbol. */
        iconSize: string;
        /** Width and height of the frame around a symbol. */
        iconFrameSize: string;
        /** Width of the ring around a symbol frame; zero draws none. */
        iconRingWidth: string;
        /** Width and height of a numbered step ring. */
        stepSize: string;
        /** Width of a step ring and of the line that joins the steps. */
        stepRingWidth: string;
        /** Corner radius of frames and rings. */
        radius: string;
    }>;
}
