/** Supplies the modal methods that jsdom does not implement, and restores the originals. */
export class DialogElementStub {
    /** Installs `showModal()` and `close()`, and returns the function that restores the environment. */
    public static install(): () => void {
        const originals: [string, PropertyDescriptor | undefined][] = ['showModal', 'close'].map((name) => [
            name,
            Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, name),
        ]);
        Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
            configurable: true,
            value(this: HTMLDialogElement): void {
                this.setAttribute('open', '');
            },
        });
        Object.defineProperty(HTMLDialogElement.prototype, 'close', {
            configurable: true,
            value(this: HTMLDialogElement): void {
                this.removeAttribute('open');
                this.dispatchEvent(new Event('close'));
            },
        });

        return () => {
            for (const [name, descriptor] of originals) {
                if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, name, descriptor);
                else Reflect.deleteProperty(HTMLDialogElement.prototype, name);
            }
        };
    }
}
