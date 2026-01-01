import React from "react";
import { Grid } from "@mui/material";
import { useTranslation } from "react-i18next";

const DisplayIncidentVehicle = (props) => {
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;
    const { t } = useTranslation("languageConfig");

    return (
        // Check for PDF view Also
        <Grid
            item xs={12} sm={12} md={12} lg={12} xl={12}
            style={{
                fontSize: '1.15rem',
                padding: isPdfView ? '0px 10px 15px' : '0px',
                marginTop: isPdfView ? "10px" : "0px"
            }}
            key={props.index}
        >
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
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
                <hr style={{ border: '1px solid #00000063', marginTop: isPdfView ? "30px" : "0px" }} />
                <br />
            </Grid>
            <Grid container spacing={isPdfView ? 0 : 2} style={{ display: 'flex', padding: isPdfView ? '0px' : '15px' }}>
                <Grid item xs={12} sm={7} md={7} lg={7} xl={7} style={{ padding: "0px" }}>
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
                <Grid item xs={12} sm={4} md={4} lg={4} xl={4} style={{ padding: "0px" }}>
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
            </Grid>
        </Grid >
  );
};

export default DisplayIncidentVehicle;
