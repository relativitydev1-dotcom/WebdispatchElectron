import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Formsy from 'formsy-react';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';

const AddCitationDialog = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const [open, setOpen] = React.useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };
  useImperativeHandle(ref, () => ({
    openCitation() {
      handleClickOpen()
    }
  }))
  const handleClose = () => {
    setOpen(false);
  };
  const formRef = useRef(null);

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth='md'
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">{t('citation')}</DialogTitle>
        <DialogContent dividers>
          <Formsy
            ref={formRef}
          >
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={8} lg={6} xl={12} className="pb-8" style={{ minHeight: '300px' }}>
                {t("CitationDetailsHere")}..
              </Grid>
            </Grid>
          </Formsy>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onClick={handleClose} color="primary" variant="contained">
            {t('cancel')}
          </Button>
          <Button onClick={handleClose} color="primary" autoFocus variant="contained">
            {t('save')}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
});
export default AddCitationDialog;