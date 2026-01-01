import { Tooltip, IconButton, Button, DialogContent, DialogTitle, Dialog, DialogActions, Switch } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

function ConfirmationMessageDlg(props) {
    const { onClose, value: valueProp, text, open, ...other } = props;
    const { t } = useTranslation('languageConfig');
   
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
                <Button onClick={handleOk} variant="contained" color="primary">
                    {t("ok")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ConfirmationMessageDlg;
