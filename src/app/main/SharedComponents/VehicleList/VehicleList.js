import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';

const fw_80 = {
	fontWeight: '700',
	fontSize: '17px'
}

const fw_1 = {
	fontWeight: '600',
	fontSize: '15px'
}

function VehicleList(props) {
	const { t } = useTranslation('languageConfig');
	return <div>
		<Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
			<CardContent>
				<Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
					<Grid item xs={6} style={fw_1}>
						{t('tagNumberLbl')}: <span style={fw_80}>{props.value.tagNumber} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('styleLbl')}: <span style={fw_80}>{props.value.style} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('tagStateLbl')}: <span style={fw_80}>{props.value.tagState} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('Make')}: <span style={fw_80}>{props.value.make} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('modelLbl')}: <span style={fw_80}>{props.value.model} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('modelYearLbl')}: <span style={fw_80}>{props.value.modelYear} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('color1Lbl')}: <span style={fw_80}>{props.value.color1} </span>
					</Grid>
					<Grid item xs={6} style={fw_1}>
						{t('color2Lbl')}: <span style={fw_80}>{props.value.color2} </span>
					</Grid>
					<Grid item xs={12} style={fw_1}>
						{t('vinLbl')}: <span style={fw_80}>{props.value.vin} </span>
					</Grid>
				</Grid>
			</CardContent>
		</Card>
	</div>
}

export default VehicleList;