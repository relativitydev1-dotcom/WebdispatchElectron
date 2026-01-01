import React, { useState, useEffect, useRef } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import 'leaflet/dist/leaflet.css';
import moment from 'moment';
import { useDispatch, useSelector } from 'react-redux';
import Badge from '@mui/material/Badge';
import { withStyles } from '@mui/styles';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { difference } from 'lodash';

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -9,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);

const fw_40 = {
    fontWeight: '400',
    fontSize: '12px'
};

const fw_80 = {
    fontWeight: '800',
    fontSize: '14px'
}

const fw_4 = {
    fontWeight: '600',
    fontSize: '10px'
};

const fw_8 = {
    fontWeight: '600',
    fontSize: '12px'
}

function UnitInfo(props) {
    const navbarTheme = useSelector(selectNavbarTheme);
    const backgroundStyle = props.selectedUnitID == props.value.unitID ?
        navbarTheme.palette.mode === 'light' ?
            { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText } : { backgroundColor: navbarTheme.palette.secondary.main, color: navbarTheme.palette.primary.contrastText } :
        navbarTheme.palette.mode === 'light' ?
            { background: 'white', color: 'black' } : { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }

    const [ageColor, setAgeColor] = useState("");
    const [textColor, setTextColor] = useState("");
    const [age, setAge] = useState("");

    useEffect(() => {
        if (props.value.hasModem) {
            if (!props.value.lastLocationDate) {
                setAgeColor("red");
                setAge("N/A");
            } else {
                const lastLocationDate = new Date(props.value.lastLocationDate);

                if (isNaN(lastLocationDate.getTime())) {
                    setAgeColor("red");
                    setAge("N/A");
                    return;
                }

                const currentDate = new Date();
                const ageInMilliseconds = currentDate - lastLocationDate;
                const ageInMinutes = Math.floor(ageInMilliseconds / (1000 * 60));

                const days = Math.floor(ageInMinutes / (60 * 24));
                const hours = Math.floor((ageInMinutes % (60 * 24)) / 60);
                const minutes = ageInMinutes % 60;

                let ageString = "";
                if (days > 0) ageString += `${days}d ${hours}h `;
                else if (hours > 0) ageString += `${hours}h ${minutes}m `;
                else ageString = `${minutes}m`;

                setAge(ageString.trim());

                if (props.value.hasModem && props.value.hasLocation) {
                    if (days > 0 || hours > 0) {
                        setAgeColor("yellow");
                        setTextColor("black");
                    } else {
                        setAgeColor("green");
                        setTextColor("white");
                    }
                } else {
                    setAgeColor("red");
                    setTextColor("white");
                }
            }
        }
    }, [props.value]);

    return <div>
        <Card variant="outlined" style={backgroundStyle}>
            <CardContent className='currentMapUnitTabContentPadding'>
                <Grid container spacing={1} >
                    <Grid item xs={6}>
                        <span style={window.innerWidth < 1612 ? fw_8 : fw_80}>{props.value.displayName} </span>
                    </Grid>
                    <Grid item xs={6}>
                        <span style={window.innerWidth < 1612 ? fw_4 : fw_40}>{props.value.agencyName} </span>
                    </Grid>
                    <Grid item xs={6}>
                        <span style={window.innerWidth < 1612 ? fw_4 : fw_40}>{props.value.callStatus} </span>
                    </Grid>
                    <Grid
                        item
                        xs={6}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between", // Pushes items to opposite ends
                        }}
                    >
                        <span style={window.innerWidth < 1612 ? fw_4 : fw_40}>{props.value.unitType}</span>
                        {props.value.hasModem && (
                            <div
                                style={{
                                    backgroundColor: ageColor,
                                    color: textColor,
                                    padding: "0px 8px",
                                    borderRadius: "4px",
                                    display: "inline-block",
                                }}
                            >
                                <span style={{ fontSize: window.innerWidth < 1612 ? fw_4 : fw_40 }}>{age}</span>
                            </div>
                        )}
                    </Grid>

                    {/* {props.value.hasModem && (
                        <Grid
                            item
                            xs={12}
                            style={{
                                textAlign: "right",
                                backgroundColor: ageColor,
                                padding: "8px",
                                borderRadius: "4px",
                                color: textColor // Set text color dynamically
                            }}
                        >
                            <span style={{ fontSize: window.innerWidth < 1612 ? fw_4 : fw_40 }}>
                                {age}
                            </span>
                        </Grid>
                    )} */}
                </Grid>
            </CardContent>
        </Card>
    </div>
}

export default UnitInfo;