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
import NotificationCard from './NotificationCard';
import reducer from './store';
import { closeNotificationPanel, selectNotificationPanelState, toggleNotificationPanel, } from './store/stateSlice';
import { SetName, ClearData, ClearItem } from 'src/app/main/store/dispatchChatSlice';
import { useTranslation } from 'react-i18next';

const StyledSwipeableDrawer = styled(SwipeableDrawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    backgroundColor: theme.palette.background.default,
    width: 320,
  },
}));

function NotificationPanel(props) {
  const { t } = useTranslation('languageConfig');
  const location = useLocation();
  const dispatch = useDispatch();
  const state = useSelector(selectNotificationPanelState);

  const chatResultNotifications = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchChatSlice.Result);

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const [result, setResult] = useState([]);

  useEffect(() => {
    if (chatResultNotifications !== '') {
      setResult(chatResultNotifications)
    }

  }, [chatResultNotifications]);



  useEffect(() => {
    if (state) {
      dispatch(closeNotificationPanel());
    }
    // eslint-disable-next-line
  }, [location, dispatch]);

  function handleClose() {
    dispatch(closeNotificationPanel());
  }

  function handleDismiss(id) {
    dispatch(ClearItem(id));
    handleClose()
  }

  function handleDismissAll() {
    dispatch(ClearData());
    handleClose();
  }

  return (
    <StyledSwipeableDrawer
      open={state}
      anchor="right"
      onOpen={(ev) => { }}
      onClose={(ev) => dispatch(toggleNotificationPanel())}
      disableSwipeToOpen
    >
      <IconButton className="m-4 absolute top-0 right-0 z-999" onClick={handleClose} size="large">
        <FuseSvgIcon color="action">heroicons-outline:x</FuseSvgIcon>
      </IconButton>
      {result.length > 0 ? (
        <FuseScrollbars className="p-16">
          <div className="flex flex-col">
            <div className="flex justify-between items-end pt-64 mb-36">
              <Typography className="text-28 font-semibold leading-none">{t("notifications")}</Typography>
              <Typography
                className="text-12 underline cursor-pointer"
                color="secondary"
                onClick={handleDismissAll}
              >
                {t("dismissAll")}
              </Typography>
            </div>
            {result.map((item, index) => (
              <NotificationCard
                // key={item.id}
                className="mb-16"
                // result={item}
                name={item}
                onClose={handleDismiss}
                index={index}
              />

            ))}
          </div>
        </FuseScrollbars>
      ) : (
        <div className="flex flex-1 items-center justify-center p-16">
          <Typography className="text-24 text-center" color='primary'>
            {t("notificationsMsg")}
          </Typography>
        </div>
      )}
    </StyledSwipeableDrawer>
  );
}

export default withReducer('notificationPanel', reducer)(memo(NotificationPanel));
