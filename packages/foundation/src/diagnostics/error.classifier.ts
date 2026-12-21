import { TRUSTED_ERROR_KINDS } from '#src/constants/constants';
import { ErrorClassification } from '#src/constants/enums';

/** Describes an unexpected failure by its kind alone. */
export class ErrorClassifier {
    /**
     * Chooses a classification from the kind of the error, without reading its name, message or stack.
     *
     * @returns The classification of the first trusted kind that the error is an instance of, or
     * {@link ErrorClassification.Error} for any other Error.
     */
    public static classify(error: Error): ErrorClassification {
        const trusted: (typeof TRUSTED_ERROR_KINDS)[number] | undefined = TRUSTED_ERROR_KINDS.find(
            ([kind]) => error instanceof kind,
        );

        return trusted?.[1] ?? ErrorClassification.Error;
    }
}
