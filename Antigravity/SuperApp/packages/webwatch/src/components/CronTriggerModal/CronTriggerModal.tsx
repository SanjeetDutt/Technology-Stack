import { Button, Modal } from '@superapp/common';
import { formatCountdown } from '../../types/webwatch.types';
import styles from './CronTriggerModal.module.less';

export interface CronTriggerModalProps {
    isOpen: boolean;
    secondsRemaining: number;
    onClose: () => void;
    onConfirm: () => void;
}

export const CronTriggerModal = ({
    isOpen,
    secondsRemaining,
    onClose,
    onConfirm,
}: CronTriggerModalProps) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Trigger Cron Job Now?"
            subtitle={`Next scheduled check runs in ${formatCountdown(secondsRemaining)}.`}
        >
            <p className={styles.body}>
                Running the cron job now will immediately check all active monitors and refresh
                their timestamps.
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
};

export default CronTriggerModal;
