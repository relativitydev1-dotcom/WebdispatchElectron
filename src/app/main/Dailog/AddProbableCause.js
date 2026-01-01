import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import Button from '@mui/material/Button';
import { useSelector } from "react-redux";
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Formsy from 'formsy-react';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';

import FormControl from "@mui/material/FormControl";
import ButtonGroup from '@mui/material/ButtonGroup';
import { TextField } from "@mui/material";

import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

const AddProbableCause = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const [ProbableCauseList, setProbableCause] = React.useState([]);
    const navbarTheme = useSelector(selectNavbarTheme);
    const handleClickOpen = () => {
        setOpen(true);
    };
    useImperativeHandle(ref, () => ({
        openProbableCause(ProbableCause) {
            setProbableCause(ProbableCause)
            handleClickOpen()
        }
    }))
    const handleClose = () => {
        setOpen(false);
    };


    const [probableCauseID, setPropbableCause] = React.useState("");

    const handleChange = (event) => {
        setPropbableCause(event.target.value)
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
                <DialogTitle id="responsive-dialog-title">{t('probableCause')}</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={12} md={12} lg={6} xl={12} className="pb-8">
                            <FormControl component="fieldset">
                                <ButtonGroup className='gap-2 grid grid-cols-6 mt-4 shadow-0' size="small" color="secondary" variant="contained">
                                    {
                                        ProbableCauseList.length > 0 && ProbableCauseList.map(((item, index) => (
                                            <Button className="row-span-4 rounded-2" onClick={handleChange} value={item._id}
                                                style={
                                                    probableCauseID === item._id.toString()
                                                        ? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
                                                        : {}
                                                }
                                            >
                                                {item.title.toUpperCase()}
                                            </Button>
                                        )))
                                    }
                                </ButtonGroup>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button autoFocus onClick={handleClose} color="primary" variant="contained">
                        {t('cancel')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default AddProbableCause;