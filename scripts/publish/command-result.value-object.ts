/** Holds the exit status and captured output of one finished command. */
export class CommandResult {
    /** Exit status, or `null` when the process did not start or a signal ended it. */
    public readonly status: number | null;

    /** Standard output of the command. */
    public readonly stdout: string;

    /** Standard error of the command. */
    public readonly stderr: string;

    /** Creates a result from the captured process data. */
    constructor(input: { status: number | null; stdout: string; stderr: string }) {
        this.status = input.status;
        this.stdout = input.stdout;
        this.stderr = input.stderr;
    }

    /** Whether the command exited with status zero. */
    public get succeeded(): boolean {
        return this.status === 0;
    }

    /** Standard output and standard error joined for diagnostics. */
    public get output(): string {
        return `${this.stdout}\n${this.stderr}`.trim();
    }
}
