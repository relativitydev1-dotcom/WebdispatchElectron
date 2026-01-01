import FuseScrollbars from '@fuse/core/FuseScrollbars';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import withReducer from 'app/store/withReducer';
import { useSnackbar } from 'notistack';
import { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import NotificationSocketCard from './NotificationSocketCard';
import reducer from './store';
import { closeNotificationSocketPanel, selectNotificationSocketPanelState, toggleNotificationSocketPanel, } from './store/stateSlice';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';

const StyledSwipeableDrawer = styled(SwipeableDrawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    backgroundColor: theme.palette.background.default,
    width: 320,
  },
}));

function NotificationSocketPanel(props) {
  const { t } = useTranslation('languageConfig');
  const location = useLocation();
  const dispatch = useDispatch();
  const state = useSelector(selectNotificationSocketPanelState);
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const NCICHistoryData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICHistoryData);
  const NCICSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICSuccess);

  useEffect(() => {
    if (state) {
      dispatch(closeNotificationSocketPanel());
    }
    // eslint-disable-next-line
  }, [location, dispatch]);

  function handleClose() {
    dispatch(closeNotificationSocketPanel());
  }

  return (
    <StyledSwipeableDrawer
      open={state}
      anchor="right"
      onOpen={(ev) => { }}
      onClose={(ev) => dispatch(toggleNotificationSocketPanel())}
      disableSwipeToOpen
    >
      <div className='flex flex-col'>
        <div className="flex flex-row-reverse w-full">
          <IconButton className="" onClick={handleClose} size="large">
            <FuseSvgIcon color="action">heroicons-outline:x</FuseSvgIcon>
          </IconButton>
        </div>
        <div className="justify-center p-16">
          <div><h2 style={{ padding: "13px", fontSize: "23px" }}>{t("ncicSearchHistory")}</h2></div>
          {NCICHistoryData.length > 0 && NCICHistoryData.map(item =>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="NotificationSocketCard" />} onReset={() => { }}>
              <NotificationSocketCard NCICHistoryData={item} />
            </ErrorBoundary>
          )}
        </div>
      </div>
    </StyledSwipeableDrawer>
  );
}

export default withReducer('notificationSocketPanel', reducer)(memo(NotificationSocketPanel));
