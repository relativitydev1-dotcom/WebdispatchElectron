import { Button, DialogContent, DialogTitle, Dialog, DialogActions } from '@mui/material';
import { useTranslation } from 'react-i18next';

function ConfirmationDialog(props) {
    const { onClose, value: valueProp, open, ...other } = props;
    const { t } = useTranslation('languageConfig');
    const handleCancel = () => {
        onClose();
    };

    const handleOk = () => {
        onClose(true);
    };

    return (
        <Dialog
            disableEscapeKeyDown
            maxWidth="xs"
            aria-labelledby="confirmation-dialog-title"
            open={open}
            {...other}>
            <DialogTitle id="confirmation-dialog-title" color="primary">{t("confirm")}</DialogTitle>
            <DialogContent dividers>
                <div className='m-16'>
                    {props.text}
                </div>
            </DialogContent>
            <DialogActions>
                <Button autoFocus onClick={handleCancel} variant="contained" color="primary">
                    {t("no")}
                </Button>
                <Button onClick={handleOk} variant="contained" color="primary">
                    {t("yes")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ConfirmationDialog;
