import React from "react";
import { Grid } from "@mui/material";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import moment from "moment";
import { useTranslation } from "react-i18next";

export default function DisplayIncidentNotes(props) {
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
            {element?.incidentNote.indexOf("</") !== -1 ? (
                < Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                    <span style={{ color: 'blue' }} className={isPdfView ? "text-12 font-semibold" : "callAddress"}>
                        {`${checkValueEmptyOrNull(element?.category)} - ${checkValueEmptyOrNull(element?.author)} ${checkValueEmptyOrNull(moment(element?.noteDateTime).format('MM/DD/YYYY HH:mm'))} `}
                    </span>
                    {isPdfView ? <><br /><br /><br /></> : <></>}
                    <span></span>
                    <div className="callAddress"
                        dangerouslySetInnerHTML={{
                            __html: element?.incidentNote.replace(
                                /(<? *script)/gi,
                                "illegalscript"
                            ),
                        }}
                    ></div>
                </Grid >
            ) : (
                <>
                    <span style={{ color: 'blue' }} className={isPdfView ? "text-12 font-semibold" : "callAddress"}>
                        {`${checkValueEmptyOrNull(element?.category)} - ${checkValueEmptyOrNull(element?.author)} ${checkValueEmptyOrNull(moment(element?.noteDateTime).format('MM/DD/YYYY HH:mm'))} `}
                    </span>
                    {isPdfView ? <><br /><br /><br /></> : <></>}
                    <span className="text-12">{element?.incidentNote} </span>
                    <br />
                </>
            )}
            <hr style={{ 'border': '1px solid #00000063;', marginTop: "5px" }} />
        </Grid >
    );
}