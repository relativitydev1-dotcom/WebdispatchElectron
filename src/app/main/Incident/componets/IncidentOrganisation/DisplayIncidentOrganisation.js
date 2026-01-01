import React from "react";
import { Grid } from "@mui/material";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import { useTranslation } from "react-i18next";

export default function DisplayIncidentOrganization(props) {
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;
    const { t } = useTranslation("languageConfig");

    return (
        // Check for PDF view Also
        <Grid
            item xs={12} sm={12} md={12} lg={12} xl={12}
            style={{
                fontSize: '1.15rem',
                padding: isPdfView ? '10px' : '0px'
            }}
            key={props?.index}
        >
            {/* Content Section */}
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
                    {(() => {
                        const values = [
                            element?.BusinessName
                        ]
                            .map(value => (typeof value === "string" ? value.trim() : value))
                            .filter(value => value);

                        return values.length > 0 ? values.join(", ") : "-";
                    })()}
                </span>
                <hr style={{ border: '1px solid #00000063', marginTop: isPdfView ? "30px" : "0px" }} />
                <br />
            </Grid>
            <Grid container spacing={isPdfView ? 0 : 2} style={{ display: 'flex', padding: isPdfView ? '0px' : '15px' }}>
                <Grid item xs={12} sm={7} md={7} lg={7} xl={7} style={{ padding: "0px" }}>
                    {element?.OrganisationType && (
                        <>
                            <span className="callCaller">
                                {t("organizationType")} - {element.OrganisationType}
                            </span>
                            <br />
                        </>
                    )}
                    {element?.name && element?.Phone && (
                        <>
                            <span className="callCaller">
                                {t("contactName")} - {element.name}, {element.Phone}
                            </span>
                            <br />
                        </>
                    )}
                    {element?.email && (
                        <>
                            <span className="callCaller">
                                {t("email")} - {element.email}
                            </span>
                            <br />
                        </>
                    )}
                </Grid>

                <Grid item xs={12} sm={5} md={5} lg={5} xl={5} style={{ padding: "0px" }}>
                    {(() => {
                        const addressParts = [
                            element?.Number,
                            element?.Suffix,
                            element?.Predir,
                        ].filter(Boolean).join(" ");

                        return addressParts && (
                            <>
                                <span className="callCaller">{addressParts}</span>
                                <br />
                            </>
                        );
                    })()}

                    {(() => {
                        const streetParts = [
                            element?.Street,
                            element?.StreetType,
                            element?.PostDir,
                        ].filter(Boolean).join(" ");

                        return streetParts && (
                            <>
                                <span className="callCaller">{streetParts}</span>
                                <br />
                            </>
                        );
                    })()}

                    {(() => {
                        const locationParts = [
                            element?.Building,
                            element?.City,
                            element?.State,
                            element?.Zip,
                            element?.UnitID ? `${element.UnitID} - ${element.UnitType}` : null,
                        ].filter(Boolean).join(", ");

                        return locationParts && (
                            <>
                                <span className="callCaller">{locationParts}</span>
                                <br />
                            </>
                        );
                    })()}

                    {element?.Notes && (
                        <>
                            <span className="callCaller">{element.Notes}</span>
                            <br />
                        </>
                    )}
                </Grid>
                <hr style={{ 'border': '1px solid #00000063;' }} /><br />
            </Grid >
        </Grid >
    );
}