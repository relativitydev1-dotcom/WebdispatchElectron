import React, { useEffect } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import "leaflet/dist/leaflet.css";
import moment from "moment";
import Badge from "@mui/material/Badge";
import { withStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -9,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: "0 4px",
    },
}))(Badge);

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
const fw_8 = {
    fontWeight: "600",
    fontSize: "13px",
};
const fw_4 = {
    fontWeight: "400",
    fontSize: "12px",
};
const fw_80 = {
    fontWeight: "800",
    fontSize: "14px",
};

function CitationInfo(props) {
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);

    const navbarTheme = useSelector(selectNavbarTheme);
    return (
        <div>
            <Card variant="outlined" className="borderRdaius" style={{ cursor: "pointer", margin: "1px" }}>
                <CardContent
                    style={
                        selectedCitationCall._id === props.value._id
                            ? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
                            : {}
                    }
                >
                    {props.value &&
                        <Grid container style={{ fontSize: "1.15rem" }}>
                            <Grid item xs={1}>
                                <span style={highCss}></span>
                            </Grid>
                            <Grid item xs={9}>
                                <Grid item xs={12}>
                                    <span style={{ fw_80 }}> {(checkValueEmptyOrNull(props.value?.Post_Comm) || "").toUpperCase()} </span>
                                </Grid>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span className="callCaller">{`${checkValueEmptyOrNull(props.value.Add_Number)} ${checkValueEmptyOrNull(props.value.AddNum_Suf)} ${checkValueEmptyOrNull(props.value.St_PreDir)} ${checkValueEmptyOrNull(props.value.St_Name)} ${checkValueEmptyOrNull(props.value.St_PosTyp)}  ${checkValueEmptyOrNull(props.value.St_PosDir)}`}</span>
                                </Grid>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span className="callCaller">{`${checkValueEmptyOrNull(props.value.Building)} ${checkValueEmptyOrNull(props.value.Floor)} ${checkValueEmptyOrNull(props.value.PlaceType)}`}</span>
                                </Grid>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={{ padding: '0px' }}>
                                    <span className="callCaller">{`${checkValueEmptyOrNull(props.value.Post_Comm)} ${checkValueEmptyOrNull(props.value.State)}`}</span>
                                </Grid>
                                <Grid item xs={12}>
                                    {props.value.reportDate && (
                                        <span style={fw_8}>
                                            {moment(new Date(props.value.reportDate)).format(
                                                "MM/DD/YYYY, HH:mm:ss"
                                            )}
                                        </span>
                                    )}
                                </Grid>
                            </Grid>
                        </Grid>
                    }
                </CardContent>
            </Card>
        </div>
    );
}

export default CitationInfo;