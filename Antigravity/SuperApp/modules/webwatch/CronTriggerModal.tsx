import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatCountdown } from './types';
import styles from './ConfirmModal.module.less';

interface CronTriggerModalProps {
  isOpen: boolean;
  secondsRemaining: number;
  onClose: () => void;
  onConfirm: () => void;
}

export function CronTriggerModal({
  isOpen,
  secondsRemaining,
  onClose,
  onConfirm,
}: CronTriggerModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Trigger Cron Job Now?"
      subtitle={`Next scheduled check runs in ${formatCountdown(secondsRemaining)}.`}
    >
      <p className={styles.body}>
        Running the cron job now will immediately check all active monitors and refresh their
        timestamps.
      </p>
      <footer className={styles.footer}>
        <Button variant="tertiary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onConfirm}>
          Trigger Now
        </Button>
      </footer>
    </Modal>
  );
}
