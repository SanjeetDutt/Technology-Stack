import type { InputHTMLAttributes } from 'react';
import styles from './Input.module.less';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    hideLabel?: boolean;
    mono?: boolean;
    validationStatus?: 'idle' | 'valid' | 'error';
    feedbackMessage?: string;
    hasLeadingIcon?: boolean;
    hasClearButton?: boolean;
}

const VALIDATION_STYLE_MAP: Record<
    NonNullable<InputProps['validationStatus']>,
    { input: string; feedback: string }
> = {
    idle: { input: '', feedback: '' },
    valid: { input: styles.valid, feedback: styles.feedbackValid },
    error: { input: styles.error, feedback: styles.feedbackError },
};

export const Input = ({
    id,
    label,
    hideLabel = false,
    mono = false,
    validationStatus = 'idle',
    feedbackMessage,
    hasLeadingIcon = false,
    hasClearButton = false,
    className = '',
    ...props
}: InputProps) => {
    const { input: statusClass, feedback: feedbackClass } = VALIDATION_STYLE_MAP[validationStatus];

    return (
        <div className={styles.field}>
            {label && (
                <label htmlFor={id} className={hideLabel ? 'sa-sr-only' : styles.label}>
                    {label}
                </label>
            )}
            <div className={styles.inputWrap}>
                <input
                    id={id}
                    className={`${styles.input} ${mono ? styles.mono : ''} ${
                        hasLeadingIcon ? styles.withLeadingIcon : ''
                    } ${hasClearButton ? styles.withClearBtn : ''} ${statusClass} ${className}`.trim()}
                    {...props}
                />
            </div>
            {feedbackMessage !== undefined && (
                <p aria-live="polite" className={`${styles.feedback} ${feedbackClass}`.trim()}>
                    {feedbackMessage}
                </p>
            )}
        </div>
    );
};
