import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';

const fw_8 = {
    fontWeight: '600',
    fontSize: '13px'
}

const fw_80 = {
    fontWeight: '700',
    fontSize: '15px'
}

const unitStyle = {
    marginRight: '3px',
    padding: '1px',
    border: 'solid 0.5px'
}

const fw_1 = {
    textAlign: 'right',
    paddingTop: '3px',
    paddingBottom: '3px',
    fontWeight: '500',
    fontSize: '10px'
}

const fw_2 = {
    textAlign: 'right',
    paddingTop: '3px',
    paddingBottom: '3px'
}

function AssociatedUnits(props) {

    const { t } = useTranslation('languageConfig');

    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer' }}>
            <CardContent style={{ fontSize: '1.15rem' }}>
                <Grid container spacing={1} style={{ padding: '1px' }}>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Dispatched */}
                        {t('callUnitRightSideDispatchedLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Dispatched")).map((value, index) => <span style={unitStyle} key={"D" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Enroute */}
                        {t('callUnitRightSideEnRouteLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Enroute")).map((value, index) => <span style={unitStyle} key={"E" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Arrived */}
                        {t('callUnitRightSideArrivedLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Arrived")).map((value, index) => <span style={unitStyle} key={"A" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Transporting */}
                        {t('callUnitRightSideTransportingLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Transporting")).map((value, index) => <span style={unitStyle} key={"T" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Transporting Destination*/}
                        {t('callUnitRightSideTransportingDestLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Transport Destination")).map((value, index) => <span style={unitStyle} key={"TD" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}- {value.transportDest} </span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* Cleared */}
                        {t('callUnitRightSideClearedLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "Cleared")).map((value, index) => <span style={unitStyle} key={"C" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>

                    <Grid item xs={3} style={window.innerWidth <= 1280 ? fw_1 : fw_2}>
                        {/* In Station */}
                        {t('callUnitRightSideInStationLbl')}-&nbsp;
                    </Grid>
                    <Grid item xs={9} style={{ overflow: 'auto', paddingTop: '3px', paddingBottom: '3px' }} >
                        <span style={window.innerWidth <= 1280 ? fw_8 : fw_80}>{props.value.filter((value) => (value.callStatus === "In Station")).map((value, index) => <span style={unitStyle} key={"I" + index}>{value.dispatchNumber !== "" ? value.dispatchNumber : value.unitNumber}</span>)} </span>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    </div>
}

export default AssociatedUnits;