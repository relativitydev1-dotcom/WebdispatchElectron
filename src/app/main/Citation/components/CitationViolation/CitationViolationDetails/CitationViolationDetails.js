import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import "./CitationViolationDetails.css";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import AddCitationVioaltion from '../AddCitationViolation/AddCitationViolation';
import ConfirmationDialog from 'src/app/main/components/ConfirmationDialog/ConfirmationDialog';
import { removeCitationViolation } from '../../../../store/citationViolationSlice';
import { checkValueEmptyOrNull, calculateAge, isEmptyOrNull, formatViolationSearchData } from 'src/app/main/utils/utils';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';

function CitationViolationDetails(props) {
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const violationMappingJson = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson);

    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const violationRef = useRef();

    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [msg, setmsg] = React.useState("");

    useEffect(() => {
    }, [selectedCitationCall]);

    const deleteRecord = (msg, item) => {
        setOpen(true);
        setRemoveID(item.violationKey);
        setmsg(msg);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            dispatch(removeCitationViolation(removeID, selectedCitationCall._id, props.code));
        }
    };

    let violationConvertData;
    if (!isEmptyOrNull(selectedCitationCall) && checkValueEmptyOrNull(violationMappingJson)) {
        if (!isEmptyOrNull(selectedCitationCall?.citationViolation)) {
            violationConvertData = formatViolationSearchData(selectedCitationCall.citationViolation, violationMappingJson)
        }
    };

    return <div className='cardPadding'>
        {violationConvertData && violationConvertData?.map((element, index) => (
            <Grid container item xs={12} sm={12} md={12} lg={12} xl={12}
                style={{ fontSize: '1.15rem', padding: '0px 20px 15px' }}>
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                        <br />
                        <span className={"callType"}>
                            {`${checkValueEmptyOrNull(element?.title)} - ${checkValueEmptyOrNull(element?.statute)}`}
                        </span>
                        <hr style={{ border: '1px solid #00000063', marginTop: "0px" }} />
                        <br />
                    </Grid>
                    <Grid container spacing={2} style={{ display: 'flex', padding: '15px' }}>
                        {/* Left Section */}
                        <Grid item xs={8} sm={8} md={8} lg={8} xl={8} style={{ width: "600px" }}>
                            <span className={"callCaller"}>
                                {`${checkValueEmptyOrNull(element?.displayName)} `}
                            </span>
                            <br />
                            <span className={"bold"}>
                                {`${t("NIBRS")} -`}
                            </span>
                            <span className={"callCaller"}>
                                {`${checkValueEmptyOrNull(element?.data?.nibrs)}: ${checkValueEmptyOrNull(element?.data?.nibrsDescription)}`}
                            </span>
                        </Grid>

                        {/* Right Section */}
                        <Grid item xs={12} sm={3} md={3} lg={3} xl={3} style={{ padding: '0px 0px 0px 30px' }}>
                            <span className={"callCaller"}>
                                {`${t("counts")} - ${checkValueEmptyOrNull(element?.data?.count) ? element?.data?.count : 0}`}
                            </span>
                            <br />
                            {
                                element?.data?.attemtedOrCompleted && (
                                    <>
                                        <span className={"callCaller"}>
                                            {`${checkValueEmptyOrNull(element?.data?.attemtedOrCompleted)}`}
                                        </span>
                                        <br />
                                    </>
                                )
                            }
                            <span className={"callCaller"}>
                                {`${checkValueEmptyOrNull(element?.data?.misdOrFelony)}`}
                            </span>
                        </Grid>

                        <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px' }}>
                            {/* <span className="callCaller">
                                <IconButton className="Muibutton"
                                    onClick={() => violationRef.current.handleClickOpen("Edit", element.data, "Update")}>
                                    <Icon className="Icon">edit</Icon>
                                </IconButton>
                            </span> */}
                            <span className="callCaller">
                                <IconButton
                                    title="Delete Record"
                                    className="Muibutton"
                                    fullWidth={false}
                                    onClick={() => deleteRecord(props.deletemsg, element.data)}>
                                    <Icon className="Icon">delete</Icon>
                                </IconButton>
                            </span>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>
        ))}
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationVioaltion" />} onReset={() => { }}>
            <AddCitationVioaltion ref={violationRef} code={props.code} />
        </ErrorBoundary>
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
    </div >
}

export default CitationViolationDetails;