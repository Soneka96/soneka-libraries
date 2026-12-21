import { describe, expect, expectTypeOf, it } from 'vitest';

import { ErrorClassification } from '#src/constants/enums';
import { ErrorClassifier } from '#src/diagnostics/error.classifier';
import { NonErrorThrownError } from '#src/diagnostics/non-error-thrown.error';

/** An Error class that no classification names. */
class CustomError extends Error {}

/** A subclass of a trusted kind. */
class RefinedTypeError extends TypeError {}

describe('Method classify() behaves correctly', () => {
    it.each([
        [new AggregateError([]), ErrorClassification.AggregateError],
        [new EvalError(), ErrorClassification.EvalError],
        [new RangeError(), ErrorClassification.RangeError],
        [new ReferenceError(), ErrorClassification.ReferenceError],
        [new SyntaxError(), ErrorClassification.SyntaxError],
        [new TypeError(), ErrorClassification.TypeError],
        [new URIError(), ErrorClassification.UriError],
    ])('Method classify() returns the classification of the trusted kind %s', (error, classification) => {
        expect(ErrorClassifier.classify(error)).toBe(classification);
    });

    it('Method classify() returns NonError for NonErrorThrownError', () => {
        expect(ErrorClassifier.classify(new NonErrorThrownError())).toBe(ErrorClassification.NonError);
    });

    it('Method classify() returns the trusted kind of a subclass', () => {
        expect(ErrorClassifier.classify(new RefinedTypeError())).toBe(ErrorClassification.TypeError);
    });

    it.each([new Error('plain'), new CustomError('custom')])(
        'Method classify() returns Error for the untrusted kind %s',
        (error) => {
            expect(ErrorClassifier.classify(error)).toBe(ErrorClassification.Error);
        },
    );

    it('Method classify() ignores the name and message of the error', () => {
        const error: Error = new CustomError('TypeError');
        error.name = 'RangeError';

        expect(ErrorClassifier.classify(error)).toBe(ErrorClassification.Error);
    });

    it('Method classify() accepts only an Error, never another thrown value', () => {
        expectTypeOf(ErrorClassifier.classify).toBeCallableWith(new Error());
        // @ts-expect-error A thrown value that is not an Error needs the NonErrorThrownError stand-in.
        expectTypeOf(ErrorClassifier.classify).toBeCallableWith('private text');
    });
});
