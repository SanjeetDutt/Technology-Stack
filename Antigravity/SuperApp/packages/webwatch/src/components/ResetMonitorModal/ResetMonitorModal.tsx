import { Button, Modal } from '@superapp/common';
import type { IMonitorRecord } from '../../types/webwatch.types';
import styles from './ResetMonitorModal.module.less';

export interface ResetMonitorModalProps {
    monitor: IMonitorRecord | null;
    onClose: () => void;
    onConfirm: () => void;
}

export const ResetMonitorModal = ({ monitor, onClose, onConfirm }: ResetMonitorModalProps) => {
    return (
        <Modal
            isOpen={monitor !== null}
            onClose={onClose}
            variant="alert"
            title="Reset Monitor Details?"
            subtitle={monitor ? `${monitor.label} (${monitor.url})` : undefined}
        >
            <p className={styles.body}>
                This will reset the monitor&apos;s recorded change details completely and set its
                status to No Changes.
            </p>
            <footer className={styles.footer}>
                <Button variant="tertiary" onClick={onClose}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={onConfirm}>
                    Reset &amp; Recheck
                </Button>
            </footer>
        </Modal>
    );
};

export default ResetMonitorModal;
