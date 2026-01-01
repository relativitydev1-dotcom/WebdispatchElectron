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
import NotificationCard from './CallInformationCard';
import { getNotifications, selectNotifications, } from './store/dataSlice';
import reducer from './store';
import { closeCallInfoNotificationPanel, selectCallNotificationPanelState, toggleCallInfoNotificationPanel, } from './store/stateSlice';
import { SetName, ClearData, ClearItem } from 'src/app/main/store/dispatchChatSlice';
import { useTranslation } from 'react-i18next';
import CallInformationCard from './CallInformationCard';

const StyledSwipeableDrawer = styled(SwipeableDrawer)(({ theme }) => ({
  '& .MuiDrawer-paper': {
    backgroundColor: theme.palette.background.default,
    width: 320,
  },
}));

function CallInformationPanel(props) {
  const { t } = useTranslation('languageConfig');
  const location = useLocation();
  const dispatch = useDispatch();
  const state = useSelector(selectCallNotificationPanelState);


  useEffect(() => {
    if (state) {
      dispatch(closeCallInfoNotificationPanel());
    }
    // eslint-disable-next-line
  }, [location, dispatch]);

  function handleClose() {
    dispatch(closeCallInfoNotificationPanel());
  }


  return (
    <StyledSwipeableDrawer
      open={state}
      anchor="right"
      onOpen={(ev) => { }}
      onClose={(ev) => dispatch(toggleCallInfoNotificationPanel())}
      disableSwipeToOpen
    >
      <IconButton className="m-4 absolute top-0 right-0 z-999" onClick={handleClose} size="large">
        <FuseSvgIcon color="action">heroicons-outline:x</FuseSvgIcon>
      </IconButton>
      <div className="pt-48" >
        <CallInformationCard/>
      </div>
    </StyledSwipeableDrawer>
  );
}

export default withReducer('callInformation', reducer)(memo(CallInformationPanel));
