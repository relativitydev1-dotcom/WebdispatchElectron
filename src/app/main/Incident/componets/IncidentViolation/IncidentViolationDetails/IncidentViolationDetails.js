import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import "./IncidentViolationDetails.css"
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import AddIncidentViolation from '../AddIncidentViolation/AddIncidentViolation';
import { ErrorBoundary } from 'react-error-boundary';
import { IncidentAuditHistory } from 'src/app/main/store/incidentSlice';
import ConfirmationDialog from 'src/app/main/components/ConfirmationDialog/ConfirmationDialog';
import { removeIncidentViolation } from 'src/app/main/store/incidentViolationSlice';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import DisplayIncidentViolation from '../DisplayIncidentViolation';
import { checkValueEmptyOrNull, formatViolationSearchData, isEmptyOrNull } from 'src/app/main/utils/utils';

function IncidentViolationDetails(props) {
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const violationMappingJson = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson);

    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const violationRef = useRef();
    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [msg, setmsg] = React.useState("");
    const [data, setData] = React.useState(null);
    const user = useSelector(({ auth }) => auth.user);

    const deleteRecord = (msg, item) => {
        setOpen(true);
        setRemoveID(item.violationKey);
        setmsg(msg);
        setData(item);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            let oldvalue = {
                violationKey: data.violationKey,
                violationId: data.violationId,
                count: data.count,
                title: data.title,
                StatuteCode: data.StatuteCode,
                StatuteCitation: data.StatuteCitation,
                description: data.description,
                attemtedOrCompleted: data.attemtedOrCompleted,
                misdOrFelony: data.misdOrFelony,
            }
            let incidentHistory = {
                incidentId: selectedIncidentCall._id,
                changeFrom: "Violation Delete",
                changedBy: user.data.fullName,
                email: user.data.email,
                userId: user.data.id,
                incidentFieldChanged: Object.keys(oldvalue),
                incidentOldValue: Object.values(oldvalue),
                incidentCurrentValue: [],
                code: props.code,
                action: "delete"
            };
            dispatch(removeIncidentViolation(removeID, selectedIncidentCall._id, props.code));
            dispatch(IncidentAuditHistory(incidentHistory));
        }
        setData(null);
    };

    let violationConvertData;
    if (!isEmptyOrNull(selectedIncidentCall) && checkValueEmptyOrNull(violationMappingJson)) {
        if (!isEmptyOrNull(selectedIncidentCall.incidentViolations)) {
            violationConvertData = formatViolationSearchData(selectedIncidentCall.incidentViolations, violationMappingJson)
        }
    };

    return <div className='cardPadding'>
        {violationConvertData && violationConvertData.map((element, index) => (
            <Grid container item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: '0px', display: 'flex', alignItems: 'center' }}>
                <Grid item xs={12} sm={11} md={11} lg={11} xl={11} style={{ padding: '0px' }}>
                    <DisplayIncidentViolation isPdfView={false} element={element} index={index} />
                </Grid>
                <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px', display: 'flex', justifyContent: 'center', gap: '5px' }}>
                    <span className="callCaller">
                        <IconButton className="Muibutton"
                            onClick={() => violationRef.current.handleClickOpen("Edit", element.data, "Update")}>
                            <Icon className="Icon">edit</Icon>
                        </IconButton>
                    </span>
                    <span className="callCaller">
                        <IconButton title="Delete Record" className="Muibutton"
                            onClick={() => deleteRecord(props.deletemsg, element.data)}>
                            <Icon className="Icon">delete</Icon>
                        </IconButton>
                    </span>
                </Grid>
            </Grid>
        ))}
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentViolation" />} onReset={() => { }}>
            <AddIncidentViolation ref={violationRef} code={props.code} incidentID={selectedIncidentCall?._id} />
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


export default IncidentViolationDetails;