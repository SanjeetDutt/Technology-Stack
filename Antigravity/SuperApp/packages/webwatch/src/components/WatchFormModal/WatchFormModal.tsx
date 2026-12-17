import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button, Icon, Input, Modal } from '@superapp/common';
import {
    formatCountdown,
    isValidHttpUrl,
    type IMonitorPayload,
    type IMonitorRecord,
} from '../../types/webwatch.types';
import styles from './WatchFormModal.module.less';

export interface WatchFormModalProps {
    isOpen: boolean;
    editingMonitor: IMonitorRecord | null;
    existingMonitors: IMonitorRecord[];
    secondsRemaining: number;
    onClose: () => void;
    onSave: (payload: IMonitorPayload, editingId: string | null) => void;
}

interface FieldValidation {
    valid: boolean;
    status: 'idle' | 'valid' | 'error';
    message: string;
}

export const WatchFormModal = ({
    isOpen,
    editingMonitor,
    existingMonitors,
    secondsRemaining,
    onClose,
    onSave,
}: WatchFormModalProps) => {
    const [label, setLabel] = useState('');
    const [url, setUrl] = useState('');
    const [labelFeedback, setLabelFeedback] = useState<FieldValidation>({
        valid: false,
        status: 'idle',
        message: '',
    });
    const [urlFeedback, setUrlFeedback] = useState<FieldValidation>({
        valid: false,
        status: 'idle',
        message: '',
    });

    const labelTimerRef = useRef<number | null>(null);
    const urlTimerRef = useRef<number | null>(null);

    const checkLabel = useCallback(
        (value: string): { valid: boolean; status: 'valid' | 'error'; message: string } => {
            const trimmed = value.trim();
            if (!trimmed) {
                return { valid: false, status: 'error', message: 'Label is required.' };
            }
            const normalized = trimmed.toLowerCase();
            const duplicate = existingMonitors.some((item) => {
                if (editingMonitor && item.id === editingMonitor.id) return false;
                return item.label.trim().toLowerCase() === normalized;
            });
            if (duplicate) {
                return {
                    valid: false,
                    status: 'error',
                    message: 'This label already exists. Choose a unique label.',
                };
            }
            return { valid: true, status: 'valid', message: 'Label is available.' };
        },
        [existingMonitors, editingMonitor]
    );

    const checkUrl = useCallback(
        (value: string): { valid: boolean; status: 'valid' | 'error'; message: string } => {
            const trimmed = value.trim();
            if (!trimmed) {
                return { valid: false, status: 'error', message: 'Target URL is required.' };
            }
            if (!isValidHttpUrl(trimmed)) {
                return {
                    valid: false,
                    status: 'error',
                    message: 'Enter a valid URL starting with http:// or https://.',
                };
            }
            return { valid: true, status: 'valid', message: 'Valid URL.' };
        },
        []
    );

    useEffect(() => {
        window.clearTimeout(labelTimerRef.current ?? undefined);
        window.clearTimeout(urlTimerRef.current ?? undefined);

        if (!isOpen) return;

        if (editingMonitor) {
            setLabel(editingMonitor.label);
            setUrl(editingMonitor.url);
            setLabelFeedback({ valid: true, status: 'idle', message: '' });
            setUrlFeedback({ valid: true, status: 'idle', message: '' });
        } else {
            setLabel('');
            setUrl('');
            setLabelFeedback({ valid: false, status: 'idle', message: '' });
            setUrlFeedback({ valid: false, status: 'idle', message: '' });
        }
    }, [isOpen, editingMonitor]);

    useEffect(() => {
        return () => {
            window.clearTimeout(labelTimerRef.current ?? undefined);
            window.clearTimeout(urlTimerRef.current ?? undefined);
        };
    }, []);

    const canSubmit = useMemo(
        () => checkLabel(label).valid && checkUrl(url).valid,
        [checkLabel, checkUrl, label, url]
    );

    const handleLabelChange = (nextValue: string) => {
        setLabel(nextValue);
        window.clearTimeout(labelTimerRef.current ?? undefined);
        labelTimerRef.current = window.setTimeout(() => {
            setLabelFeedback(checkLabel(nextValue));
        }, 300);
    };

    const handleUrlChange = (nextValue: string) => {
        setUrl(nextValue);
        window.clearTimeout(urlTimerRef.current ?? undefined);
        urlTimerRef.current = window.setTimeout(() => {
            setUrlFeedback(checkUrl(nextValue));
        }, 300);
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        window.clearTimeout(labelTimerRef.current ?? undefined);
        window.clearTimeout(urlTimerRef.current ?? undefined);

        const lblResult = checkLabel(label);
        const urlResult = checkUrl(url);
        setLabelFeedback(lblResult);
        setUrlFeedback(urlResult);

        if (!lblResult.valid || !urlResult.valid) return;

        onSave({ label, url }, editingMonitor?.id ?? null);
    };

    const isEdit = editingMonitor !== null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Website Monitor' : 'Add Website Monitor'}
            subtitle={
                isEdit ? 'Update label or target URL.' : 'Add a label and target URL to monitor.'
            }
        >
            <form onSubmit={handleSubmit} noValidate className={styles.form}>
                <Input
                    id="watch-label"
                    type="text"
                    label="Label"
                    required
                    value={label}
                    onChange={(event) => handleLabelChange(event.target.value)}
                    placeholder="e.g. Figma Release Notes"
                    validationStatus={labelFeedback.status}
                    feedbackMessage={labelFeedback.message}
                />

                <Input
                    id="watch-url"
                    type="url"
                    inputMode="url"
                    label="Target URL"
                    mono
                    required
                    value={url}
                    onChange={(event) => handleUrlChange(event.target.value)}
                    placeholder="https://www.figma.com/release-notes"
                    validationStatus={urlFeedback.status}
                    feedbackMessage={urlFeedback.message}
                />

                <div className={styles.scheduleCard}>
                    <Icon name="schedule" size="md" className={styles.scheduleIcon} />
                    <div className={styles.scheduleBody}>
                        <p className={styles.scheduleTitle}>
                            Cron jobs will run once in every 24 hours.
                        </p>
                        <p className={styles.scheduleSub}>
                            Next cron job in{' '}
                            <span className={styles.countdown}>
                                {formatCountdown(secondsRemaining)}
                            </span>
                        </p>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <Button variant="tertiary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={!canSubmit}>
                        {isEdit ? 'Update Monitor' : 'Save Monitor'}
                    </Button>
                </footer>
            </form>
        </Modal>
    );
};

export default WatchFormModal;
