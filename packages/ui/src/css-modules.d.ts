/** CSS Modules that component files import. A bundler replaces each one with its generated class names. */
declare module '*.module.css' {
    /** Generated class name of each class that the stylesheet declares. */
    const classes: Readonly<Record<string, string>>;

    export default classes;
}
