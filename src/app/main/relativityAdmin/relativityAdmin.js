
import React, { useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { setDashboardDisplay } from '../store/dispatchCallSlice';
import { useDispatch } from 'react-redux';
import { useTranslation } from "react-i18next";

function RelativityAdminPage(props) {
    const { t } = useTranslation("componentPage");
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(setDashboardDisplay(false));
        window.open(process.env.REACT_APP_ADMINAPP_URL+'/login', '_blank');
    }, [dispatch]);

    return (
        <Grid container spacing={1}>
            <Grid item xs={12}>
                <div>
                    <Card>
                        <CardContent style={{ textAlign: 'center' }}>
                            {t("RelativityAdminopenedinnewTab")}
                        </CardContent>
                    </Card>
                </div>
            </Grid>
        </Grid>
    );
}

export default RelativityAdminPage;
