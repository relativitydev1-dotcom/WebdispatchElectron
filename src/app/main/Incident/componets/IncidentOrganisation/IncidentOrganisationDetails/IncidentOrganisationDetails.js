import React, { useEffect, useRef } from "react";
import "./IncidentOrganisationDetails.css";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { useTranslation } from "react-i18next";
import ErrorPage from '../../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import AddIncidentOrganisationDialog from "../AddIncidentOrganisationDialog/AddIncidentOrganisationDialog";
import { removeIncidentOrganisation } from "src/app/main/store/incidentOrganisationSlice";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DisplayIncidentOrganization from "../DisplayIncidentOrganisation";

export default function IncidentOrganisationDetails(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const [open, setOpen] = React.useState(false);
    const [removeId, setRemoveId] = React.useState(0);
    const organisationRef = useRef();
    const [data, setData] = React.useState(null);
    const user = useSelector(({ auth }) => auth.user);

    const deleteLog = (item) => {
        setOpen(true);
        setRemoveId(item.OrganisationKey);
        setData(item);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            let oldvalue = {
                OrganisationKey: data.OrganisationKey,
                OrganisationName: data.OrganisationName,
                OrganisationType: data.OrganisationType,
                Notes: data.Notes,
                Number: data.Number,
                Suffix: data.Suffix,
                Predir: data.Predir,
                Street: data.Street,
                StreetType: data.StreetType,
                PostDir: data.PostDir,
                Building: data.Building,
                UnitType: data.UnitType,
                UnitID: data.UnitID,
                City: data.City,
                State: data.State,
                Zip: data.Zip,
                name: data.name,
                title: data.title,
                Phone: data.Phone,
                email: data.email,
                type: data.type,
            }
            let incidentHistory = {
                incidentId: selectedIncidentCall._id,
                changeFrom: "Organization Delete",
                changedBy: user.data.fullName,
                email: user.data.email,
                userId: user.data.id,
                incidentFieldChanged: Object.keys(oldvalue),
                incidentOldValue: Object.values(oldvalue),
                incidentCurrentValue: [],
                code: props.code,
                action: "delete"
            };
            dispatch(removeIncidentOrganisation(removeId, selectedIncidentCall._id, props.code));
            dispatch(IncidentAuditHistory(incidentHistory));
        }
        setData(null);
    };

    useEffect(() => {

    }, [selectedIncidentCall]);

    return (
        <div className='cardPadding'>
            {selectedIncidentCall && selectedIncidentCall.incidentOrganisation && selectedIncidentCall.incidentOrganisation.map((element, index) =>
                <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
                    <Grid item xs={11} style={{ padding: '0px' }}>
                        <DisplayIncidentOrganization isPdfView={false} element={element} index={index} />
                    </Grid>
                    <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px' }}>
                        <span className="callCaller">
                            <IconButton className="Muibutton"
                                fullWidth={false}
                                onClick={() => organisationRef.current.handleClickOpen("Edit", element, "Update")}>
                                <Icon className="Icon">edit</Icon>
                            </IconButton>
                        </span>
                        <span className="callCaller">  <IconButton title="Delete Record" className="Muibutton" fullWidth={false}>
                            <Icon className="Icon" onClick={() => deleteLog(element)}>
                                delete
                            </Icon>
                        </IconButton></span>
                    </Grid>
                </Grid>
            )}
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentOrganisationDialog" />} onReset={() => { }}>
                <AddIncidentOrganisationDialog ref={organisationRef} code={props.code} />
            </ErrorBoundary>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={open}
                    text={t("incidentOrganizationDeleteMsg")}
                    onClose={handleClose}
                    value={removeId}
                ></ConfirmationDialog>
            </ErrorBoundary>
        </div >
    );
}
