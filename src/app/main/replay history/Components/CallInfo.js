import { Grid, Card, CardContent, } from "@mui/material";
import React, { useEffect } from "react";
import moment from "moment";
import { getLocalOffset } from "../../utils/utils";

const fw_8 = {
    fontWeight: "600",
    fontSize: "13px",
};

const fw_80 = {
    fontWeight: "800",
    fontSize: "15px",
};

const fw_1 = {
    fontWeight: "500",
    fontSize: "12px",
};

const fw_10 = {
    fontWeight: "700",
    fontSize: "13px",
};

const highCss = {
    display: "inline-block",
    borderLeft: "5px solid #d84315",
    height: "100%",
};

const mediumCss = {
    display: "inline-block",
    borderLeft: "5px solid #ff9800",
    height: "100%",
};

const lowCss = {
    display: "inline-block",
    borderLeft: "5px solid #039be5",
    height: "100%",
};

function CallInfo(props) {

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 1281px)');
        const handleMediaQueryChange = () => window.location.reload();
        mediaQuery.addEventListener('change', handleMediaQueryChange);
        return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
    }, []);

    return (
        <div>
            <Card
                variant="outlined"
                style={
                    props.selectedCallId === props.value.callID
                        ? { border: "solid 3px", marginLeft: "3px" }
                        : { cursor: "pointer" }
                }
            >
                <CardContent>
                    <Grid container spacing={1} style={{ fontSize: "1.15rem" }}>
                        <Grid item xs={1}>
                            <span
                                style={
                                    props.value.priority.toLowerCase() === "high"
                                        ? highCss
                                        : props.value.priority.toLowerCase() === "medium"
                                            ? mediumCss
                                            : lowCss
                                }
                            ></span>
                        </Grid>
                        <Grid item xs={11}>
                            <Grid item xs={12}>
                                <span style={window.innerWidth < 1612 ? fw_10 : fw_80}>{props.value.callType} </span>
                            </Grid>
                            <Grid item xs={12}>
                                <span style={window.innerWidth < 1612 ? fw_1 : fw_8}>{props.value.callAddress} </span>
                            </Grid>
                            <Grid item xs={12}>
                                {props.value.callDateTime !== "" ? (
                                    <span style={window.innerWidth < 1612 ? fw_1 : fw_8}>
                                        {moment(new Date(props.value.callDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
                                    </span>
                                ) : (
                                    <span style={window.innerWidth < 1612 ? fw_1 : fw_8}>
                                        {moment(new Date(props.value.callDateTime)).format('MM/DD/YYYY, HH:mm:ss')}
                                    </span>
                                )}
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </div>
    );
}

export default CallInfo;