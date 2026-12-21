import { spawnSync } from 'node:child_process';
import process from 'node:process';

import { CommandResult } from './command-result.value-object.ts';

/** Maximum bytes of output that one command may produce. */
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

/** Maximum milliseconds that one command may run. */
const COMMAND_TIMEOUT_MS = 10 * 60 * 1000;

/** Runs the npm command line and captures its output. */
export class NpmCommand {
    /** Executable that starts npm. */
    private readonly executable: string;

    /** Creates a runner for the npm executable of the current platform. */
    constructor(executable: string = process.platform === 'win32' ? 'npm.cmd' : 'npm') {
        this.executable = executable;
    }

    /** Runs npm with the arguments in the working directory and never throws for a failing exit status. */
    public run(args: readonly string[], workingDirectory: string): CommandResult {
        const onWindows: boolean = process.platform === 'win32';
        const commandArgs: string[] = onWindows ? args.map((arg) => `"${arg}"`) : [...args];
        const completed = spawnSync(this.executable, commandArgs, {
            cwd: workingDirectory,
            encoding: 'utf8',
            maxBuffer: MAX_OUTPUT_BYTES,
            timeout: COMMAND_TIMEOUT_MS,
            shell: onWindows,
        });

        return new CommandResult({
            status: completed.status,
            stdout: completed.stdout,
            stderr: completed.error === undefined ? completed.stderr : String(completed.error),
        });
    }
}
