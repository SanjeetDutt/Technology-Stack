import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { Monitor } from './types';
import styles from './ConfirmModal.module.less';

interface ResetMonitorModalProps {
  monitor: Monitor | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetMonitorModal({ monitor, onClose, onConfirm }: ResetMonitorModalProps) {
  return (
    <Modal
      isOpen={monitor !== null}
      onClose={onClose}
      variant="alert"
      title="Reset Monitor Details?"
      subtitle={monitor ? `${monitor.label} (${monitor.url})` : undefined}
    >
      <p className={styles.body}>
        This will reset the monitor&apos;s recorded change details completely and set its status to
        No Changes.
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
}
