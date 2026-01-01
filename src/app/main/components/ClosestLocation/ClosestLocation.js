import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import moment from 'moment';
import Badge from '@mui/material/Badge';
import { withStyles } from '@mui/styles';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { height } from '@mui/system';

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -9,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);


const fw_50 = {
    fontWeight: '800',
    fontSize: '16px'
}
const fw_35 = {
    fontWeight: '500',
    fontSize: '13px'
};



function ClosestLocation(props) {
    const navbarTheme = useSelector(selectNavbarTheme);
    const { selectedClosestLocation, value } = props;
    const addressId = selectedClosestLocation === null ? 0 :
        selectedClosestLocation.addressPointID !== 0
            ? selectedClosestLocation.addressPointID
            : selectedClosestLocation.locationID !== 0
                ? selectedClosestLocation.locationID
                : selectedClosestLocation.intersectionID;

    const valueid = value.addressPointID !== 0 ? value.addressPointID : value.locationID !== 0 ? value.locationID : value.intersectionID;
    const selectedCardStyle = valueid === addressId ?
    navbarTheme.palette.mode === 'light' ? 
			{backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText, height: '80px'} : { backgroundColor: navbarTheme.palette.secondary.main, color: navbarTheme.palette.primary.contrastText, height: '80px' } :
    navbarTheme.palette.mode === 'light' ? 
            {background: 'white', color: 'black', height: '80px'} : {backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText, height: '80px'}


    return (
        <div>
            <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
                <CardContent style={selectedCardStyle}>
                    <Grid container style={{ fontSize: '1.15rem' }}>
                        <Grid item xs={12}>
                            <Grid item xs={12} style={fw_50}>
                                {value.placeName}
                            </Grid>
                            <Grid item xs={12} style={fw_50}>
                                {value.description}
                            </Grid>
                            <Grid item xs={12} style={fw_35}>
                                {value.latitude}: {value.longitude}
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

        </div>
    );
}

export default ClosestLocation;
