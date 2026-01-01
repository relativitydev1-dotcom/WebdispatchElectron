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
	fontWeight: '400',
	fontSize: '10px'
};
const fw_8 = {
	fontWeight: '600',
	fontSize: '12px'
}


function UnitInfo(props) {
	const navbarTheme = useSelector(selectNavbarTheme);

	const backgroundStyle = props.selectedUnitID == props.value.unitID ?  {backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText } : { backgroundColor: 'white', color: 'black' }

	return <div>
		<Card variant="outlined" style={backgroundStyle}>
			<CardContent className='currentMapUnitTabContentPadding'>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={7}>
						<span style={window.innerWidth > 1280 ? fw_80 : fw_8}>{props.value.displayName} </span>
					</Grid>
					<Grid item xs={5}>
						<span style={window.innerWidth > 1280 ? fw_40 : fw_4}>{props.value.agencyName} </span>
					</Grid>
					<Grid item xs={7}>
						<span style={window.innerWidth > 1280 ? fw_40 : fw_4}>{props.value.callStatus} </span>
					</Grid>
					<Grid item xs={5}>
						<span style={window.innerWidth > 1280 ? fw_40 : fw_4}>{props.value.unitType} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default UnitInfo;