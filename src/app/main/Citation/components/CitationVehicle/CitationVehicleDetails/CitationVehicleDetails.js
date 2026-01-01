import React, { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Grid from '@mui/material/Grid';
import Icon from '@mui/material/Icon';
import IconButton from '@mui/material/IconButton';
import './CitationVehicleDetails.css';
import AddCitationVehicle from '../AddCitationVehicle/AddCitationVehicle';
import ConfirmationDialog from 'src/app/main/components/ConfirmationDialog/ConfirmationDialog';
import { useTranslation } from "react-i18next";
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { deleteCitationVehicle } from '../../../../store/citationVehicleSlice';

export default function CitationVehicleDetails(props) {
    const vehicleRef = useRef();
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [removeID, setRemoveID] = React.useState(0);
    const [msg, setmsg] = React.useState("");

    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);

    const deleteRecord = (msg, id) => {
        setOpen(true);
        setRemoveID(id);
        setmsg(msg);
    };

    const handleClose = newValue => {
        setOpen(false);
        if (newValue) {
            dispatch(deleteCitationVehicle(removeID, selectedCitationCall._id, props.code));
        }
    };

    return (
        <div className="cardPadding">
            {selectedCitationCall?.citationVehicle &&
                selectedCitationCall?.citationVehicle?.map((element, index) => (
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}
                        style={{ fontSize: '1.15rem', padding: '0px 20px 15px' }}>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                            <span className={"callType"}>
                                {(() => {
                                    const values = [
                                        element?.makeDesc,
                                        element?.modelDesc,
                                        element?.vehicleColor1,
                                        element?.modelYear,
                                        element?.tagNumber
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value)) // Convert non-strings safely
                                        .filter(value => value); // Remove empty, null, or undefined values

                                    return values.length > 0 ? values.join(", ") : "-"; // Return "-" if all fields are empty
                                })()}
                            </span>
                            <hr style={{ border: '1px solid #00000063', marginTop: "0px" }} />
                            <br />
                        </Grid>
                        <Grid container spacing={2} style={{ display: 'flex', padding: '15px' }}>
                            <Grid item xs={12} sm={6} md={6} lg={6} xl={6} style={{ padding: "0px" }}>
                                <span className="callCaller">
                                    <b>{t("ownerInformation")}</b>
                                </span>
                                <br />

                                {/* Owner Name */}
                                {(() => {
                                    const ownerName = [
                                        element?.ownerInformation?.LName,
                                        element?.ownerInformation?.FName,
                                        element?.ownerInformation?.MName
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");

                                    return ownerName && ownerName.length > 0 && (
                                        <>
                                            <span className="callAddress">{ownerName}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Address */}
                                {(() => {
                                    const address = [
                                        element?.ownerInformation?.Building,
                                        element?.ownerInformation?.St_Name,
                                        element?.ownerInformation?.St_PosTyp,
                                        element?.ownerInformation?.St_PosDir
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");

                                    return address && address.length > 0 && (
                                        <>
                                            <span className="callAddress">{address}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Location Info */}
                                {(() => {
                                    const location = [
                                        element?.ownerInformation?.Post_Comm,
                                        element?.ownerInformation?.State,
                                        element?.ownerInformation?.Post_Code,
                                        element?.ownerInformation?.tagState
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");

                                    return location && location.length > 0 && (
                                        <>
                                            <span className="callCaller">{location}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Driver's License Number */}
                                {element?.ownerInformation?.DLNumber && (
                                    <>
                                        <span className="callCaller">
                                            {"D-L Number - " + element.ownerInformation.DLNumber}
                                        </span>
                                        <br />
                                    </>
                                )}

                                {/* Email */}
                                {element?.ownerInformation?.Email && (
                                    <span className="callCaller">
                                        {`Personal - ${element.ownerInformation.Email}`}
                                    </span>
                                )}
                            </Grid>
                            <Grid item xs={12} sm={5} md={5} lg={5} xl={5} style={{ padding: "0px" }}>
                                <span className="callCaller">
                                    <b>{t("driverInformation")}</b>
                                </span>
                                <br />

                                {/* Driver Name */}
                                {(() => {
                                    const driverName = [
                                        element?.driverInformation?.DLName,
                                        element?.driverInformation?.DFName,
                                        element?.driverInformation?.DMName
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");

                                    return driverName && (
                                        <>
                                            <span className="callAddress">{driverName}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Driver Address */}
                                {(() => {
                                    const driverAddress = [
                                        element?.driverInformation?.DBuilding,
                                        element?.driverInformation?.DSt_Name,
                                        element?.driverInformation?.DSt_PosTyp,
                                        element?.driverInformation?.DSt_PosDir
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");

                                    return driverAddress && (
                                        <>
                                            <span className="callAddress">{driverAddress}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Location Information */}
                                {(() => {
                                    const location = [
                                        element?.driverInformation?.DPost_Comm,
                                        element?.driverInformation?.DState,
                                        element?.driverInformation?.DPost_Code,
                                        element?.tagState
                                    ]
                                        .map(value => (typeof value === "string" ? value.trim() : value))
                                        .filter(value => value)
                                        .join(", ");
                                    return location && (
                                        <>
                                            <span className="callCaller">{location}</span>
                                            <br />
                                        </>
                                    );
                                })()}

                                {/* Driver's License Number */}
                                {element?.driverInformation?.DDLNumber && (
                                    <>
                                        <span className="callCaller">
                                            {"D-L Number - " + element.driverInformation.DDLNumber}
                                        </span>
                                        <br />
                                    </>
                                )}

                                {/* Email */}
                                {element?.driverInformation?.DEmail && (
                                    <span className="callCaller">
                                        {`Personal - ${element.driverInformation.DEmail}`}
                                    </span>
                                )}
                            </Grid>
                            <Grid item xs={12} sm={1} md={1} lg={1} xl={1} style={{ padding: '0px' }}>
                                <span className="callCaller">
                                    <IconButton
                                        className="Muibutton"
                                        title="Delete Record"
                                        fullWidth={false}
                                        onClick={() => deleteRecord(props.deletemsg, element.vehicleKey)}
                                    >
                                        <Icon className="Icon">delete</Icon>
                                    </IconButton>
                                </span>
                            </Grid>
                        </Grid>
                    </Grid>
                ))}
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationVehicle" />} onReset={() => { }}>
                <AddCitationVehicle ref={vehicleRef} code={props.code} />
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
        </div>
    );
}