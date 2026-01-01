import React from "react";
import { Grid } from "@mui/material";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";

export default function DisplayIncidentSecurity(props) {
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;

    return (
        // Check for PDF view Also
        <Grid
            item xs={12} sm={12} md={12} lg={12} xl={12}
            style={{
                fontSize: '1.15rem',
                padding: isPdfView ? '10px' : '0px'
            }}
            key={props.index}
        >
            {/* Content Section */}
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
                    {`${checkValueEmptyOrNull(element.title)}`}
                </span>
                <hr style={{ 'border': '1px solid #00000063;' }} />
                <br />
            </Grid>
            <Grid container spacing={isPdfView ? 0 : 2} style={{ display: 'flex', padding: isPdfView ? '0px' : '15px' }}>
                <Grid item xs={10}>
                    {element?.type == "owner" ?
                        <>
                            <span className={isPdfView ? "text-12 font-semibold callCaller" : "name"}>{` ${checkValueEmptyOrNull(element?.label)} (Owner)`}</span><br />
                        </>
                        :
                        <>
                            <span className={isPdfView ? "text-12 font-semibold callCaller" : "name"}>{` ${checkValueEmptyOrNull(element?.label)} `}</span><br />
                        </>
                    }
                    <span className="email">{`${checkValueEmptyOrNull(element?.email)}`}</span>
                </Grid>
            </Grid >
        </Grid >
    );
}