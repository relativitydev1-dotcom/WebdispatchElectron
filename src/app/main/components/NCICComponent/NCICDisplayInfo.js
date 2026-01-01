import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';

const fw_8 = {
    fontWeight: '800',
    fontSize: '14px',
};

const fw_7 = {
    fontWeight: '500',
    fontSize: '13px'
};

function NCICDisplayInfo({ data }) {
    const { t } = useTranslation('languageConfig');

    return (
        <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
            {Object.entries(data).map(([key, value], index) => (
                <Grid item xs={6} style={fw_8} key={index}>
                    {t(key)}: <span style={fw_7}>{value}</span>
                </Grid>
            ))}
        </Grid>
    );
}

export default NCICDisplayInfo;