import FuseScrollbars from '@fuse/core/FuseScrollbars';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import withReducer from 'app/store/withReducer';
import { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import reducer from './store';
import { closeWatchHistoryPanel, selectWatchHistoryPanelState, toggleWatchHistoryPanel, } from './store/stateSlice';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@mui/styles';
import WatchesHistory from 'src/app/main/watches/WatchesHistory/WatchesHistory';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';

const StyledSwipeableDrawer = styled(SwipeableDrawer)(({ theme }) => ({
    '& .MuiDrawer-paper': {
        backgroundColor: theme.palette.background.default,
        width: 320,
    },
}));

const useStyles = makeStyles((theme) => ({
    title: { fontSize: 20, fontStyle: 'bold' },
    mdtitle: { fontSize: 15, fontStyle: 'bold' },
}));

const divstyle = {
    overflow: 'auto',
    scrollBehavior: 'smooth',
    //height: window.innerHeight - 262
    height: window.innerHeight - 170
};

function WatchesHistoryPanel(props) {
    const { t } = useTranslation('languageConfig');
    const location = useLocation();
    const dispatch = useDispatch();
    const state = useSelector(selectWatchHistoryPanelState);
    const watchHistory = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.WatchTypesActivitydata);
    const classes = useStyles(props);
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }

    useEffect(() => {
        if (state) {
            dispatch(closeWatchHistoryPanel());
        }
    }, [location, dispatch]);

    function handleClose() {
        dispatch(closeWatchHistoryPanel());
    }

    return (
        <StyledSwipeableDrawer
            open={state}
            anchor="right"
            onOpen={(ev) => { }}
            onClose={(ev) => dispatch(toggleWatchHistoryPanel())}
            disableSwipeToOpen
        >
            <IconButton className="m-4 absolute top-0 right-0 z-999" onClick={handleClose} size="large">
                <FuseSvgIcon color="action">heroicons-outline:x</FuseSvgIcon>
            </IconButton>
            <FuseScrollbars>
                <div className="items-center justify-center pt-48">
                    <div style={divstyle} id="scrollableDiv">
                        <Card variant="outlined">
                            <div style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={classes.mdtitle} variant="h3">
                                        {t("checkHistory")}
                                    </Typography>
                                </CardActions>
                            </div>
                            {watchHistory && watchHistory.map(((item, index) => (
                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="WatchesHistory" />} onReset={() => { }}>
                                    <WatchesHistory value={item} />
                                </ErrorBoundary>
                            )))}
                        </Card>
                    </div>
                </div>
            </FuseScrollbars>
        </StyledSwipeableDrawer>
    );
}

export default withReducer('watchHistoryPanel', reducer)(memo(WatchesHistoryPanel));
