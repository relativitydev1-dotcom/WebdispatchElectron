import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import { IconButton, Tooltip } from '@mui/material';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from '@mui/icons-material/Delete';
import { useDispatch } from 'react-redux';
import { GetVehicleByID } from '../../store/vehicleSlice';
import { dispatchVehicleLoader } from '../../store/dispatchCallSlice';

const fw_80 = {
    fontWeight: '700',
    fontSize: '17px'
}

function CallDisplayVehicle(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();

    const handleEditClick = async () => {
        dispatch(dispatchVehicleLoader(true));
        await dispatch(GetVehicleByID(props.value.vehicleID));
        props.editVehicle(props.value);
        dispatch(dispatchVehicleLoader(false));
    };

    const handleDeleteClick = () => {
        props.deleteVehicle(props.value);
    };

    return (
        <div>
            <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
                <CardContent>
                    <Grid container spacing={1} alignItems="center">
                        <Grid item xs={9} container direction="column">
                            <Grid item style={{ fontSize: '1.15rem' }}>
                                {props.value.color1 || props.value.color2 || props.value.modelYear || props.value.make || props.value.model ? (
                                    <span style={fw_80}>
                                        {props.value.color1 ? props.value.color1 : ""}
                                        {props.value.color1 && props.value.color2 ? "/" : ""}
                                        {props.value.color2 ? props.value.color2 : ""}
                                        {props.value.modelYear ? ` ${props.value.modelYear},` : ""}
                                        {props.value.make ? ` ${props.value.make},` : ""}
                                        {props.value.model ? ` ${props.value.model}` : ""}
                                    </span>
                                ) : (
                                    ""
                                )}
                            </Grid>
                            <Grid item style={{ fontSize: '1.15rem' }}>
                                {props.value.tagState || props.value.tagNumber || props.value.vin ? (
                                    <span style={fw_80}>
                                        {props.value.tagState ? props.value.tagState : ""}
                                        {props.value.tagNumber ? ` ${props.value.tagNumber}` : ""}
                                        {(props.value.tagState || props.value.tagNumber) && props.value.vin ? " -" : ""}
                                        {props.value.vin ? ` ${t('vinLbl')} ${props.value.vin}` : ""}
                                    </span>
                                ) : (
                                    ""
                                )}
                            </Grid>
                        </Grid>
                        {/* <Grid item xs={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <Tooltip title="Edit Vehicle">
                                <IconButton onClick={handleEditClick} sx={{ color: 'primary' }}>
                                    <EditIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Vehicle">
                                <IconButton onClick={handleDeleteClick} sx={{ color: 'primary' }}>
                                    <DeleteIcon />
                                </IconButton>
                            </Tooltip>
                        </Grid> */}
                    </Grid>
                </CardContent>
            </Card>
        </div>
    );
}

export default CallDisplayVehicle;