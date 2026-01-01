import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import { useDispatch, useSelector } from "react-redux";
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Formsy from 'formsy-react';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import TextField from '@mui/material/TextField';
import { twitterPost } from '../store/dispatchCallSlice';
import axios from 'axios';

const TweetDialog = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const [Data, setData] = React.useState([]);
    const [tweet, setTweet] = React.useState();
    const user = useSelector(({ auth }) => auth.user);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openTweet(data) {
            handleClickOpen()
            setData(data)
        }
    }))
    const handleClose = () => {
        setOpen(false);
    };
    const formRef = useRef(null);

    const handleChange = (event) => {
        setTweet(event.target.value);
    };

    const saveClick = () => {
        dispatch(twitterPost(user.data.defaultAgency, tweet, user.socketApiUrl));
        setTweet("");
        handleClose();
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth='md'
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <div>
                    <IconButton
                        onClick={handleClose}
                        aria-label="show more"
                        className='flex justify-end mr-14 ml-[94%] float-right'
                        style={{ color: "black" }}
                    >
                        <Icon>close</Icon>
                    </IconButton>
                    <DialogTitle id="responsive-dialog-title">{t('TWEET')}</DialogTitle>
                </div>
                <DialogContent dividers>
                    <Formsy
                        ref={formRef}
                    >
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={8} lg={6} xl={12} className="pb-8">
                                <div className="callType mb-16">{Data.callType ? Data.callType.toUpperCase() : Data.callType} </div>
                                <div className='callAddress my-16'>{t('CallNumber')}: {Data.callID} </div>
                                <TextField
                                    id="outlined-multiline-flexible"
                                    label={t('TWEET')}
                                    multiline
                                    value={tweet}
                                    onChange={handleChange}
                                    maxRows={4}
                                />
                            </Grid>
                        </Grid>
                    </Formsy>
                </DialogContent>
                <DialogActions>
                    <Button onClick={saveClick} color="primary" autoFocus variant="contained">
                        {t('POST')}
                    </Button>
                    <Button onClick={handleClose} color="primary" autoFocus variant="contained">
                        {t('CANCEL')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default TweetDialog;