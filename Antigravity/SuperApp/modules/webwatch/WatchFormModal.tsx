import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { isValidHttpUrl, type CronInterval, type Monitor } from './types';
import styles from './WatchFormModal.module.less';

interface WatchFormModalProps {
  isOpen: boolean;
  editingMonitor: Monitor | null;
  existingMonitors: Monitor[];
  onClose: () => void;
  onSave: (payload: {
    editingId?: string | null;
    label: string;
    url: string;
    cron: CronInterval;
  }) => void;
}

interface FieldValidation {
  valid: boolean;
  status: 'idle' | 'valid' | 'error';
  message: string;
}

const CRON_OPTIONS: CronInterval[] = ['5m', '15m', '1h', '6h'];

export function WatchFormModal({
  isOpen,
  editingMonitor,
  existingMonitors,
  onClose,
  onSave,
}: WatchFormModalProps) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [cron, setCron] = useState<CronInterval>('15m');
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
      setCron(editingMonitor.cron);
      setLabelFeedback({ valid: true, status: 'idle', message: '' });
      setUrlFeedback({ valid: true, status: 'idle', message: '' });
    } else {
      setLabel('');
      setUrl('');
      setCron('15m');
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

    onSave({
      editingId: editingMonitor?.id ?? null,
      label,
      url,
      cron,
    });
  };

  const isEdit = editingMonitor !== null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Website Monitor' : 'Add Website Monitor'}
      subtitle={
        isEdit
          ? 'Update label, target URL, or check schedule.'
          : 'Configure target scope and cron check interval.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="watch-label" className={styles.label}>
            Label
          </label>
          <input
            id="watch-label"
            type="text"
            required
            value={label}
            onChange={(event) => handleLabelChange(event.target.value)}
            placeholder="e.g. Figma Release Notes"
            className={`${styles.input} ${
              labelFeedback.status === 'error'
                ? styles.inputError
                : labelFeedback.status === 'valid'
                  ? styles.inputValid
                  : ''
            }`.trim()}
          />
          <p
            aria-live="polite"
            className={`${styles.feedback} ${
              labelFeedback.status === 'error'
                ? styles.feedbackError
                : labelFeedback.status === 'valid'
                  ? styles.feedbackValid
                  : ''
            }`.trim()}
          >
            {labelFeedback.message}
          </p>
        </div>

        <div className={styles.field}>
          <label htmlFor="watch-url" className={styles.label}>
            Target URL
          </label>
          <input
            id="watch-url"
            type="url"
            inputMode="url"
            required
            value={url}
            onChange={(event) => handleUrlChange(event.target.value)}
            placeholder="https://www.figma.com/release-notes"
            className={`${styles.input} ${styles.inputMono} ${
              urlFeedback.status === 'error'
                ? styles.inputError
                : urlFeedback.status === 'valid'
                  ? styles.inputValid
                  : ''
            }`.trim()}
          />
          <p
            aria-live="polite"
            className={`${styles.feedback} ${
              urlFeedback.status === 'error'
                ? styles.feedbackError
                : urlFeedback.status === 'valid'
                  ? styles.feedbackValid
                  : ''
            }`.trim()}
          >
            {urlFeedback.message}
          </p>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Cron Interval</span>
          <div className={styles.cronGroup}>
            {CRON_OPTIONS.map((option) => (
              <label key={option} className={styles.cronOption}>
                <input
                  type="radio"
                  name="cron"
                  value={option}
                  checked={cron === option}
                  onChange={() => setCron(option)}
                  className="sr-only"
                />
                <span className={styles.cronPill}>{option}</span>
              </label>
            ))}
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
}
