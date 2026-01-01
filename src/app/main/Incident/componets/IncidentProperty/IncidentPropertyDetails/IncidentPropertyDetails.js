import React, { useEffect, useRef } from "react";
import "./IncidentPropertyDetails.css";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";
import ConfirmationDialog from "../../../../components/ConfirmationDialog/ConfirmationDialog";
import { useTranslation } from "react-i18next";
import ErrorPage from '../../../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import AddIncidentProperty from "../AddIncidentProperty/AddIncidentProperty";
import { removeIncidentProperty } from "src/app/main/store/incidentPropertySlice";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import DisplayIncidentProperty from "../DisplayIncidentProperty";

export default function IncidentPropertyDetails(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const brands = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.brands);

    const [open, setOpen] = React.useState(false);
    const [removeId, setRemoveId] = React.useState(0);
    const propertyRef = useRef();
    const [data, setData] = React.useState(null);
    const user = useSelector(({ auth }) => auth.user);

    const deleteProperty = (item) => {
        setOpen(true);
        setRemoveId(item.key);
        setData(item);
    };

    const handleClose = (newValue) => {
        setOpen(false);
        if (newValue) {
            const oldValue = {
                quantity: data.quantity,
                model: data.model,
                style: data.style,
                description: data.description,
                estimatedValue: data.estimatedValue,
                serialNumber: data.serialNumber,
                ownedAppliedNumber: data.ownedAppliedNumber,
                ncicRefNumber: data.ncicRefNumber,
                evidenceNumber: data.evidenceNumber,
                recoveryLocation: data.recoveryLocation,
                recoveryCondition: data.recoveryCondition,
                recoveredValue: data.recoveredValue,
                owner: data.owner,
                involvementLossType: data.involvementLossType,
                category: data.category,
                weight: data.weight,
                brand: data.brand,
                caliber: data.caliber,
                gunType: data.gunType,
                gunDescription: data.gunDescription,
                freeForm: data.freeForm,
                recovered: data.recovered,
                recoveredDate: data.recoveredDate,
                key: data.key,
            }
            const incidentHistory = {
                incidentId: selectedIncidentCall._id,
                changeFrom: "Property Delete",
                changedBy: user.data.fullName,
                email: user.data.email,
                userId: user.data.id,
                incidentFieldChanged: Object.keys(oldValue),
                incidentOldValue: Object.values(oldValue),
                incidentCurrentValue: [],
                code: props.code,
                action: "delete"
            };
            dispatch(removeIncidentProperty(removeId, selectedIncidentCall._id, props.code));
            dispatch(IncidentAuditHistory(incidentHistory));
        }
        setData(null);
    };

    useEffect(() => {
    }, [selectedIncidentCall]);

    const getBrand = (brand) => {
        if (brand) {
            return brands.find(x => x.Code === brand)?.Description;
        }
    }

    return (
        <div className='cardPadding'>
            {selectedIncidentCall && selectedIncidentCall.incidentProperty && selectedIncidentCall.incidentProperty.map((element, index) =>
                <Grid container item xs={12} style={{ fontSize: '1.15rem', padding: '0px 10px 15px', display: 'flex', alignItems: 'center' }}>
                    <Grid item xs={11} style={{ padding: '0px' }}>
                        <DisplayIncidentProperty isPdfView={false} element={element} index={index} />
                    </Grid>
                    <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px' }}>
                        <div>
                            <span className="callCaller">
                                <IconButton className="Muibutton"

                                    fullWidth={false}
                                    onClick={() => propertyRef.current.handleClickOpen("Edit", element, "Update")}>
                                    <Icon className="Icon">edit</Icon>
                                </IconButton>
                            </span>
                            <span>
                                <IconButton
                                    disabled={element.evidence}
                                    title="Delete Record" className="Muibutton" fullWidth={false}>
                                    <Icon className="Icon" onClick={() => deleteProperty(element)}>
                                        delete
                                    </Icon>
                                </IconButton>
                            </span>
                        </div>
                    </Grid>
                </Grid>
            )}
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentProperty" />} onReset={() => { }}>
                <AddIncidentProperty ref={propertyRef} code={props.code} />
            </ErrorBoundary>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={open}
                    text={t("incidentPropertyDeleteMsg")}
                    onClose={handleClose}
                    value={removeId}
                ></ConfirmationDialog>
            </ErrorBoundary>
        </div >
    );
}
