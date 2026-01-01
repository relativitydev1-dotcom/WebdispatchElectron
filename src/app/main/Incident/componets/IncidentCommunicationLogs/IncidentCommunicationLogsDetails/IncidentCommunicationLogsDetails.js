import React, { useEffect, useRef } from "react";
import "./IncidentCommunicationLogsDetails.css";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { useTranslation } from "react-i18next";
import { ErrorBoundary } from 'react-error-boundary';
import { removeIncidentCommunication } from "src/app/main/store/incidentCommunicationSlice";
import AddIncidentCommunicationLogs from "../AddIncidentCommunicationLogs/AddIncidentCommunicationLogs";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import ErrorPage from "../../../../SharedComponents/ErrorPage/ErrorPage";
import DisplayIncidentCommunicationLogs from "../DisplayIncidentCommunicationLogs";

export default function IncidentCommunicationDetails(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const [open, setOpen] = React.useState(false);
    const [removeId, setRemoveId] = React.useState(0);
    const communicationRef = useRef();
    const [data, setData] = React.useState(null);
    const user = useSelector(({ auth }) => auth.user);

    const deleteLog = (item) => {
        setOpen(true);
        setRemoveId(item.key);
        setData(item);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            let oldvalue = {
                with: data.with,
                title: data.title,
                notes: data.notes,
                key: data.key,
            }
            let incidentHistory = {
                incidentId: selectedIncidentCall._id,
                changeFrom: "Communication Delete",
                changedBy: user.data.fullName,
                email: user.data.email,
                userId: user.data.id,
                incidentFieldChanged: Object.keys(oldvalue),
                incidentOldValue: Object.values(oldvalue),
                incidentCurrentValue: [],
                code: props.code,
                action: "delete"
            };
            dispatch(removeIncidentCommunication(removeId, selectedIncidentCall._id, props.code));
            dispatch(IncidentAuditHistory(incidentHistory));
        }
        setData(null);
    };

    useEffect(() => {

    }, [selectedIncidentCall]);

    return (
        <div className='cardPadding'>
            {selectedIncidentCall && selectedIncidentCall.incidentCommunicationLogs && selectedIncidentCall.incidentCommunicationLogs.map((element, index) =>
                <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
                    <Grid item xs={11} style={{ padding: '0px' }}>
                        <DisplayIncidentCommunicationLogs isPdfView={false} element={element} index={index} />
                    </Grid>
                    <Grid item xs={1}>
                        <div>
                            <span className="callCaller">
                                <IconButton className="Muibutton"
                                    fullWidth={false}
                                    onClick={() => communicationRef.current.handleClickOpen("Edit", element, "Update")}>
                                    <Icon className="Icon">edit</Icon>
                                </IconButton>
                            </span>
                            <span>
                                <IconButton title="Delete Record" className="Muibutton" fullWidth={false}>
                                    <Icon className="Icon" onClick={() => deleteLog(element)}>
                                        delete
                                    </Icon>
                                </IconButton>
                            </span>
                        </div>
                    </Grid>
                </Grid>
            )}
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentCommunicationLogs" />} onReset={() => { }}>
                <AddIncidentCommunicationLogs ref={communicationRef} code={props.code} />
            </ErrorBoundary>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={open}
                    text={t("incidentCommunicationDeleteMsg")}
                    onClose={handleClose}
                    value={removeId}
                ></ConfirmationDialog>
            </ErrorBoundary>
        </div >
    );
}
