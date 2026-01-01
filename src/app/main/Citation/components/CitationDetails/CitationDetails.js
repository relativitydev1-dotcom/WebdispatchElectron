import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import CardActions from '@mui/material/CardActions';
import Icon from '@mui/material/Icon';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Collapse from '@mui/material/Collapse';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { makeStyles } from '@mui/styles';
import { withStyles } from '@mui/styles';
import clsx from 'clsx';
import Badge from '@mui/material/Badge';
import { useTranslation } from 'react-i18next';
import { checkValueEmptyOrNull } from 'src/app/main/utils/utils';
import AddCitation from '../AddCitation/AddCitation';
import ConfirmationDialog from 'src/app/main/components/ConfirmationDialog/ConfirmationDialog';
import { removeCitation } from '../../../store/citationSlice';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from "@mui/material/Tooltip";
import { useParams } from 'react-router';

const useStyles = makeStyles(theme => ({
    expand: {
        transform: 'rotate(0deg)',
        transition: theme.transitions.create('transform', {
            duration: theme.transitions.duration.shortest
        })
    },

    expandOpen: {
        transform: 'rotate(180deg)'
    }
}));

const cardStyle = {
    margin: '2px',
    cursor: 'pointer'
};

const StyledBadge = withStyles(theme => ({
    badge: {
        right: -12,
        top: 6,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px'
    }
}))(Badge);

export default function CitationDetails(props) {
    const dispatch = useDispatch();
    const classes = useStyles(props);
    const citationRef = useRef();
    const centerRef = useRef(null);
    const pdfRef = useRef();
    const routeParams = useParams();

    const { t } = useTranslation('languageConfig');
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const selectedCitationLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationLoader);
    const agency = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.agency.data);
    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.loader);
    const refreshLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.refreshLoader);

    const [citationDetailsExpanded, setcitationDetailsExpanded] = React.useState(true);
    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [msg, setmsg] = React.useState("");

    const handleCitationExpandClick = () => {
        setcitationDetailsExpanded(!citationDetailsExpanded);
    };

    const deleteRecord = (msg, id) => {
        setOpen(true);
        setRemoveID(id);
        setmsg(msg);
    };

    useEffect(() => {
    }, [selectedCitationCall]);

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            dispatch(removeCitation(removeID, props?.code));
        }
    };

    const displayAgencyName = (agencyCode) => {
        if (agencyCode !== "list") {
            if (agency.length == 0) return "";
            const agencyName = agency.filter(x => x.code === agencyCode)[0].name;
            return agencyName;
        }
        return "";
    }

    return (
        <div>
            <div className="App" style={cardStyle}>
                {selectedCitationLoader === true || loader === true || refreshLoader === true ? (
                    <Card>
                        <CardContent style={{ textAlign: 'center', paddingTop: '5%', marginBottom: '4%' }}>
                            <CircularProgress />
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <Grid>
                            <Grid item xs={12}>
                                <div onClick={handleCitationExpandClick}>
                                    <CardActions disableSpacing>
                                        <Icon aria-label="add to favorites">person</Icon>
                                        <StyledBadge showZero color="secondary">
                                            <Typography color="textPrimary" component="span">
                                                {t("citationInformation")}
                                            </Typography>
                                        </StyledBadge>
                                        <div style={{ marginLeft: 'auto' }}>
                                            <IconButton
                                                className={clsx(classes.expand, {
                                                    [classes.expandOpen]: citationDetailsExpanded
                                                })}
                                                onClick={handleCitationExpandClick}
                                                aria-expanded={citationDetailsExpanded}
                                                aria-label="show more"
                                            >
                                                <ExpandMoreIcon />
                                            </IconButton>
                                        </div>
                                    </CardActions>
                                </div>
                            </Grid>
                        </Grid>
                        <Collapse in={citationDetailsExpanded} timeout="auto" unmountOnExit>
                            <Grid style={{ display: 'flex' }} ref={centerRef}>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ fontSize: '1.15rem', padding: '0px 10px 15px' }}>
                                    <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '6px 0px 6px 0px' }}>
                                        <span className="callType">{t("locationPlaceOcurred")}</span>
                                    </Grid>
                                    <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                        <span className="callAddress">{checkValueEmptyOrNull(displayAgencyName(props?.code))}</span>
                                    </Grid>
                                    {/* <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                        <span className="callCaller">{checkValueEmptyOrNull(selectedCitationCall) && `Incident Number: ${checkValueEmptyOrNull(selectedCitationCall?.incidentNumber)}`} </span>
                                    </Grid> */}
                                    { /* <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                        <span className="callCaller">{checkValueEmptyOrNull(selectedCitationCall) && `Report Date: ${checkValueEmptyOrNull(selectedCitationCall?.reportDate) !== "" ? moment(selectedCitationCall?.reportDate).format("MM/DD/YYYY, HH:mm:ss") : t("noReportDate")}`} </span>
                                    </Grid> */ }
                                    <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                        <span className="callCaller">{checkValueEmptyOrNull(selectedCitationCall) && `${checkValueEmptyOrNull(selectedCitationCall?.Add_Number)} ${checkValueEmptyOrNull(selectedCitationCall?.AddNum_Suf)} ${checkValueEmptyOrNull(selectedCitationCall?.St_PreDir)} ${checkValueEmptyOrNull(selectedCitationCall?.St_Name)} ${checkValueEmptyOrNull(selectedCitationCall?.St_PosTyp)}  ${checkValueEmptyOrNull(selectedCitationCall?.St_PosDir)}`}</span>
                                    </Grid>
                                    <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                        <span className="callCaller">{checkValueEmptyOrNull(selectedCitationCall) && `${checkValueEmptyOrNull(selectedCitationCall?.Post_Comm)} ${checkValueEmptyOrNull(selectedCitationCall?.State)} ${checkValueEmptyOrNull(selectedCitationCall?.Post_Code)} - ${checkValueEmptyOrNull(selectedCitationCall?.PostCodeEx)}`}</span>
                                    </Grid>
                                </Grid>

                                <Grid item xs={12} sm={2} md={2} lg={2} xl={2} style={{ padding: '0px' }}>
                                    <span className="callCaller">
                                        <Tooltip title={t("edit")}>
                                            <IconButton
                                                className="Muibutton"
                                                onClick={() => citationRef.current.handleClickOpen(props?.title, selectedCitationCall)}
                                                fullWidth={false}
                                            >
                                                <Icon className="Icon">edit</Icon>
                                            </IconButton>
                                        </Tooltip>
                                    </span>
                                    <span className="callCaller">
                                        <Tooltip title={t("delete")}>
                                            <IconButton className="Muibutton" fullWidth={false}>
                                                <Icon className="Icon" onClick={() => deleteRecord(props?.deletemsg, selectedCitationCall._id,)}>delete</Icon>
                                            </IconButton>
                                        </Tooltip>
                                    </span>
                                </Grid>
                            </Grid>
                        </Collapse>
                    </Card>
                )}
            </div>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitation" />} onReset={() => { }}>
                <AddCitation ref={citationRef} code={props?.code} />
            </ErrorBoundary>
            {/* <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="PDFGenerate" />} onReset={() => { }}>
                <PDFGenerate ref={pdfRef} code={props.code} />
            </ErrorBoundary> */}
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={open}
                    text={msg}
                    onClose={handleClose}
                    value={removeID}
                >
                </ConfirmationDialog>
            </ErrorBoundary>
        </div>
    );
}