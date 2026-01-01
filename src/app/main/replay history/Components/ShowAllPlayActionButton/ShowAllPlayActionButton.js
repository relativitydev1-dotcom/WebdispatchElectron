import React, { useEffect } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import Badge from '@mui/material/Badge';
import { withStyles } from '@mui/styles';
import Tooltip from "@mui/material/Tooltip";
import { useTranslation } from "react-i18next";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -9,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);

const highCss = {
    display: 'inline-block', borderLeft: '5px solid #d84315', height: '100%'
}
const mediumCss = {
    display: 'inline-block', borderLeft: '5px solid #ff9800', height: '100%'
}
const lowCss = {
    display: 'inline-block', borderLeft: '5px solid #039be5', height: '100%'
}

const fw_8 = {
    fontWeight: '600',
    fontSize: '13px'
};
const fw_4 = {
    fontWeight: '400',
    fontSize: '12px'
};
const fw_80 = {
    fontWeight: '800',
    fontSize: '14px'
}


function ShowAllPlayActionButton(props) {
    const { t } = useTranslation("languageConfig");
    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
            <CardContent>
                <Card style={{ margin: "2px" }}>
                    <CardContent>
                        <Grid container justify="space-between">
                            <Tooltip
                                title={
                                    !props.showSelected
                                        ? "Show single unit on map"
                                        : "Show all units on map"
                                }
                            >
                                <IconButton
                                    variant="contained"
                                    color="primary"
                                    onClick={() => setShowSelected(!props.showSelected)}
                                    style={{ maxHeight: 33 }}
                                    disabled={props.lstUnits.length < 1 || props.isPlay}
                                >
                                    <p className="iconButtonLable">{t("showAll")}</p>
                                    {!props.showSelected ? (
                                        <Icon style={{ color: "#43a047" }}>toggle_on</Icon>
                                    ) : (
                                        <Icon>toggle_off</Icon>
                                    )}
                                </IconButton>
                            </Tooltip>
                            <Tooltip title={t("playAllSingleUnit")}>
                                <IconButton
                                    variant="contained"
                                    color="primary"
                                    onClick={() => setPlay(!props.isPlay)}
                                    style={{ maxHeight: 33 }}
                                    disabled={props.lstUnits.length < 1 || showSelected}
                                >
                                    <p className="iconButtonLable">{t("playAll")}</p>
                                    {props.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Clear">
                                <IconButton
                                    variant="contained"
                                    color="primary"
                                    style={{ maxHeight: 33 }}
                                    onClick={() => handleClearSelection()}
                                    disabled={!props.enableButton}
                                >
                                    {<p className="iconButtonLable">{t("clear")}</p>}
                                    <Icon>clear</Icon>
                                </IconButton>
                            </Tooltip>
                        </Grid>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    </div>
}


export default ShowAllPlayActionButton;