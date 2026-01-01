import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import { makeStyles } from '@mui/styles';
import { useTranslation } from 'react-i18next';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import './dialogStyle.css';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import moment from 'moment';

const useStyles = makeStyles(theme => ({
    formControl: {
        // margin: theme.spacing(1),
        minWidth: 120,
        width: '100%'
    },
    selectEmpty: {
        marginTop: theme.spacing(2)
    }
}));


const callType = {
    fontWeight: '800',
    fontSize: '30px'
}

const callAddress = {
    fontWeight: '500',
    fontSize: '18px'
}

const callCaller = {
    fontWeight: '600',
    fontSize: '12px'
}
const callPhone = {
    fontWeight: '400',
    fontSize: '12px',
    cursor: 'pointer'
}

const UnitInfoCallDetails = forwardRef((props, ref) => {


    const [open, setOpen] = React.useState(false);

    const handleClose = () => {
        setOpen(false);
    };

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openUnitInfoDetails() {
            handleClickOpen()
        }
    }))

    useEffect(() => { }, []);
    const { t } = useTranslation('languageConfig');
    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                // fullScreen={fullScreen}
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            // className="w-full"
            >
                <IconButton onClick={handleClose} aria-label="show more" className="closeButton">
                    <Icon>close</Icon>
                </IconButton>

                <Card variant="outlined">
                    <CardContent>
                        <Grid container>
                            <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem', padding: '0px' }}>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callType}> {props.data.displayName.toUpperCase()} </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('agencyname')}: {props.data.agencyName} </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('callnumber')}: {props.data.callNumber} </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('callstatus')}: {props.data.callStatus} </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('dispatchnumber')}: {props.data.dispatchNumber} </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('unittype')}: {props.data.unitType} </span>
                                </Grid>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>
                                        {t('lastlocationdate')}: {moment(new Date(props.data.lastLocationDate)).format('MM/DD - HH:mm')}
                                    </span>
                                </Grid>

                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span style={callAddress}>{t('sourcetype')}: {props.data.sourceType} </span>
                                </Grid>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Dialog>
        </div>
    );
});

export default UnitInfoCallDetails;
