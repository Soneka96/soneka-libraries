import type { Buffer } from 'node:buffer';

import { REGISTRY_URL } from './constants.ts';
import { isRecord } from './record.guard.ts';
import type { TarballReader } from './tarball.reader.ts';

/** Files that an archive may hold beside `dist`. */
const ALLOWED_ROOT_FILES: readonly string[] = ['package/package.json', 'package/README.md', 'package/LICENSE'];

/** Paths below `dist` that an archive never ships. */
const FORBIDDEN_DIST_PATTERNS: readonly RegExp[] = [
    /\.map$/,
    /\.tsbuildinfo$/,
    /\.(?:test|spec)\.[cm]?[jt]sx?$/,
    /(?:^|\/)\.[^/]+$/,
    /(?:^|\/)\.\.(?:\/|$)/,
];

/** Content that marks an obvious credential or local machine path, keyed by the label that a report shows. */
const SENSITIVE_PATTERNS: ReadonlyMap<string, RegExp> = new Map([
    ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
    ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/],
    ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
    ['registry credential', /_authToken\s*=|\/\/registry\.npmjs\.org\/:_auth/],
    ['local path', /[A-Za-z]:\\{1,2}Users\\|\/Users\/[^/\s]+\/|\/home\/[^/\s]+\//],
]);

/** Install lifecycle scripts that would run on a consumer machine. */
const INSTALL_SCRIPTS: readonly string[] = ['preinstall', 'install', 'postinstall'];

/** Dependency fields whose specifiers must name a registry version. */
const DEPENDENCY_FIELDS: readonly string[] = [
    'dependencies',
    'devDependencies',
    'peerDependencies',
    'optionalDependencies',
];

/** Specifier prefixes that only work on the machine of the author. */
const LOCAL_SPECIFIER_PREFIXES: readonly string[] = ['file:', 'link:', 'workspace:'];

/** One export target with the condition that selects it. */
interface ExportTarget {
    /** Condition name, or an empty string for a bare path. */
    condition: string;

    /** Package-relative path. */
    path: string;
}

/** Validates the contents and metadata of a packed archive before publication. */
export class ArchiveValidator {
    /** Reads the archive. */
    private readonly reader: TarballReader;

    /** Text of the repository license that every archive must match. */
    private readonly repositoryLicense: string;

    /** Creates a validator that compares each archive license with the repository license. */
    constructor(reader: TarballReader, repositoryLicense: string) {
        this.reader = reader;
        this.repositoryLicense = repositoryLicense;
    }

    /** Returns every problem of the archive, or an empty list when the archive may be published. */
    public validate(input: { archive: Buffer; name: string; version: string }): string[] {
        let entries: Map<string, Buffer>;
        try {
            entries = this.reader.read(input.archive);
        } catch (error) {
            return [`Archive is unreadable: ${error instanceof Error ? error.message : String(error)}`];
        }
        const problems: string[] = [...this.findUnexpectedFiles(entries), ...this.findSensitiveContent(entries)];
        problems.push(...this.checkLicense(entries));
        if (!entries.has('package/README.md')) {
            problems.push('README.md is missing.');
        }

        const manifestFile: Buffer | undefined = entries.get('package/package.json');
        if (manifestFile === undefined) {
            return [...problems, 'package.json is missing.'];
        }
        let parsed: unknown;
        try {
            parsed = JSON.parse(manifestFile.toString('utf8'));
        } catch {
            return [...problems, 'package.json is not valid JSON.'];
        }
        if (!isRecord(parsed)) {
            return [...problems, 'package.json is not an object.'];
        }

        return [
            ...problems,
            ...this.checkMetadata(parsed, input.name, input.version),
            ...this.checkExports(parsed, entries),
        ];
    }

    /** Lists files outside the allowed set and files below `dist` that must not ship. */
    private findUnexpectedFiles(entries: Map<string, Buffer>): string[] {
        const problems: string[] = [];
        for (const path of entries.keys()) {
            const distPath: string | null = path.startsWith('package/dist/')
                ? path.slice('package/dist/'.length)
                : null;
            if (distPath === null && !ALLOWED_ROOT_FILES.includes(path)) {
                problems.push(`Unexpected file: ${path}`);
            } else if (distPath !== null && FORBIDDEN_DIST_PATTERNS.some((pattern) => pattern.test(distPath))) {
                problems.push(`Forbidden file: ${path}`);
            }
        }

        return problems;
    }

    /** Names each file that holds a credential or local path pattern without repeating the match. */
    private findSensitiveContent(entries: Map<string, Buffer>): string[] {
        const problems: string[] = [];
        for (const [path, content] of entries) {
            const text: string = content.toString('utf8');
            for (const [label, pattern] of SENSITIVE_PATTERNS) {
                if (pattern.test(text)) {
                    problems.push(`Sensitive content (${label}) in ${path}`);
                }
            }
        }

        return problems;
    }

    /** Requires the archive license to be the repository MIT license without a pending marker. */
    private checkLicense(entries: Map<string, Buffer>): string[] {
        const license: Buffer | undefined = entries.get('package/LICENSE');
        if (license === undefined) {
            return ['LICENSE is missing.'];
        }
        const text: string = normalizeText(license.toString('utf8'));
        const problems: string[] = [];
        if (!text.startsWith('MIT License') || !/^Copyright \(c\) \d{4} \S/m.test(text) || /PENDING/i.test(text)) {
            problems.push('LICENSE is not the MIT license with a named copyright holder.');
        }
        if (text !== normalizeText(this.repositoryLicense)) {
            problems.push('LICENSE differs from the repository LICENSE.');
        }

        return problems;
    }

    /** Checks identity, licensing, public access and the approved source repository. */
    private checkMetadata(manifest: Record<string, unknown>, name: string, version: string): string[] {
        const problems: string[] = [];
        if (manifest['name'] !== name || manifest['version'] !== version) {
            problems.push(`package.json identity is not ${name}@${version}.`);
        }
        if (manifest['license'] !== 'MIT') {
            problems.push('package.json license is not MIT.');
        }
        if (manifest['type'] !== 'module') {
            problems.push('package.json type is not module.');
        }
        if (!isRecord(manifest['engines']) || !Array.isArray(manifest['files'])) {
            problems.push('package.json lacks engines or files.');
        }
        const publishConfig: unknown = manifest['publishConfig'];
        if (
            !isRecord(publishConfig) ||
            publishConfig['access'] !== 'public' ||
            publishConfig['registry'] !== REGISTRY_URL
        ) {
            problems.push('package.json publishConfig is not public access on the npm registry.');
        }
        const repository: unknown = manifest['repository'];
        if (
            !isRecord(repository) ||
            repository['type'] !== 'git' ||
            repository['url'] !== 'git+https://github.com/Soneka96/soneka-libraries.git'
        ) {
            problems.push('package.json repository must identify the approved public Soneka Libraries source.');
        }
        const scripts: unknown = manifest['scripts'];
        for (const script of INSTALL_SCRIPTS) {
            if (isRecord(scripts) && script in scripts) {
                problems.push(`package.json defines the ${script} script.`);
            }
        }
        for (const field of DEPENDENCY_FIELDS) {
            const dependencies: unknown = manifest[field];
            for (const [dependency, specifier] of isRecord(dependencies) ? Object.entries(dependencies) : []) {
                if (
                    typeof specifier !== 'string' ||
                    LOCAL_SPECIFIER_PREFIXES.some((prefix) => specifier.startsWith(prefix))
                ) {
                    problems.push(`${field} entry ${dependency} is not a registry specifier.`);
                }
            }
        }

        return problems;
    }

    /** Requires every export target, its declaration and any required stylesheet to exist in the archive. */
    private checkExports(manifest: Record<string, unknown>, entries: Map<string, Buffer>): string[] {
        const exports: unknown = manifest['exports'];
        if (!isRecord(exports) || Object.keys(exports).length === 0) {
            return ['package.json declares no exports.'];
        }
        const problems: string[] = [];
        for (const [subpath, value] of Object.entries(exports)) {
            const targets: ExportTarget[] = collectTargets(value, '');
            if (targets.length === 0) {
                problems.push(`Export ${subpath} has no target.`);
            }
            for (const target of targets) {
                if (!target.path.startsWith('./dist/') || !entries.has(`package/${target.path.slice(2)}`)) {
                    problems.push(`Export ${subpath} target ${target.path} is not in the archive dist.`);
                }
                if (target.condition === 'types' && !target.path.endsWith('.d.ts')) {
                    problems.push(`Export ${subpath} types target ${target.path} is not a declaration.`);
                }
            }
            const hasScript: boolean = targets.some((target) => /\.[cm]?js$/.test(target.path));
            const hasDeclaration: boolean = targets.some((target) => target.condition === 'types');
            if (hasScript && !hasDeclaration) {
                problems.push(`Export ${subpath} has no declaration.`);
            }
        }
        const sideEffects: unknown = manifest['sideEffects'];
        const needsStylesheet: boolean = Array.isArray(sideEffects) && sideEffects.includes('**/*.css');
        if (
            needsStylesheet &&
            ![...entries.keys()].some((path) => path.startsWith('package/dist/') && path.endsWith('.css'))
        ) {
            problems.push('The package declares CSS side effects but ships no stylesheet.');
        }

        return problems;
    }
}

/** Flattens an export value into its string targets with their conditions. */
function collectTargets(value: unknown, condition: string): ExportTarget[] {
    if (typeof value === 'string') {
        return [{ condition, path: value }];
    }
    if (!isRecord(value)) {
        return [];
    }

    return Object.entries(value).flatMap(([key, nested]) => collectTargets(nested, key));
}

/** Normalizes line endings and surrounding whitespace so that equal text compares equal. */
function normalizeText(text: string): string {
    return text.replace(/\r\n/g, '\n').trim();
}
