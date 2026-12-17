import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import styles from './Modal.module.less';

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    variant?: 'standard' | 'alert';
    children: ReactNode;
}

export const Modal = ({
    isOpen,
    onClose,
    title,
    subtitle,
    variant = 'standard',
    children,
}: ModalProps) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const subtitleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
        } else if (!isOpen && dialog.open) {
            if (typeof dialog.close === 'function') {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
        }
    }, [isOpen]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const handleBackdropClick = (event: MouseEvent) => {
            if (event.target === dialog) {
                onClose();
            }
        };
        dialog.addEventListener('click', handleBackdropClick);
        return () => dialog.removeEventListener('click', handleBackdropClick);
    }, [onClose]);

    return (
        <dialog
            ref={dialogRef}
            role={variant === 'alert' ? 'alertdialog' : 'dialog'}
            aria-labelledby={titleId}
            aria-describedby={subtitle ? subtitleId : undefined}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className={`${styles.dialog} ${variant === 'alert' ? styles.alert : ''}`.trim()}
        >
            <header className={styles.header}>
                <div>
                    <h2 id={titleId} className={styles.title}>
                        {title}
                    </h2>
                    {subtitle && (
                        <p id={subtitleId} className={styles.subtitle}>
                            {subtitle}
                        </p>
                    )}
                </div>
                <Button variant="icon" aria-label="Close dialog" onClick={onClose}>
                    <Icon name="close" size="lg" />
                </Button>
            </header>
            {children}
        </dialog>
    );
};
