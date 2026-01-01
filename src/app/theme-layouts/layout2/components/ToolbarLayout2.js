import { ThemeProvider } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Hidden from '@mui/material/Hidden';
import Toolbar from '@mui/material/Toolbar';
import clsx from 'clsx';
import { memo, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectFuseCurrentLayoutConfig, selectToolbarTheme } from 'app/store/fuse/settingsSlice';
import AdjustFontSize from '../../shared-components/AdjustFontSize';
import FullScreenToggle from '../../shared-components/FullScreenToggle';
import LanguageSwitcher from '../../shared-components/LanguageSwitcher';
import NotificationPanelToggleButton from '../../shared-components/notificationPanel/NotificationPanelToggleButton';
import NavbarToggleButton from '../../shared-components/NavbarToggleButton';
import UserMenu from '../../shared-components/UserMenu';
import DashboardUnitStatus from '../../shared-components/DashboardUnitStatus';
import { useMediaQuery } from "@mui/material";
import OnDutyButton from "../../shared-components/OnDutyButton";
import CallAlertButton from "../../shared-components/CallAlertButton";
import FuseScrollbars from "@fuse/core/FuseScrollbars";
import Alert from 'src/app/main/Dailog/Alert';
import Logo from 'app/theme-layouts/shared-components/Logo';
import NavbarWrapperLayout2 from './NavbarWrapperLayout2';
import Navigation from 'app/theme-layouts/shared-components/Navigation';
import NotificationSocketPanelToggleButton from '../../shared-components/notificationSocketPanel/NotificationSocketPanelToggleButton';

function ToolbarLayout2(props) {
  const config = useSelector(selectFuseCurrentLayoutConfig);
  const toolbarTheme = useSelector(selectToolbarTheme);
  const user = useSelector(({ auth }) => auth.user);
  const matches = useMediaQuery("(min-width:1367px)");

  const DepartmentRef = useRef();

  const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
  let userStatusFlag = user.userStatusPermission;
  const DispatchUserUnitName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserUnitName);

  //For Auto resize browser
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)
  const setWindowDimensions = () => {
    setWindowWidth(window.innerWidth)
    setWindowHeight(window.innerHeight)
  }

  useEffect(() => {
    window.addEventListener('resize', setWindowDimensions);
    return () => {
      window.removeEventListener('resize', setWindowDimensions)
    }
  }, [])

  return (
    <ThemeProvider theme={toolbarTheme}>
      <AppBar
        id="fuse-toolbar"
        className={clsx('flex relative z-20 shadow-md', props.className)}
        color="default"
        style={{ backgroundColor: toolbarTheme.palette.background.paper }}
      >
        <Toolbar className="container p-0  min-h-48 md:min-h-64">
          {config.navbar.display && (
            <Hidden lgUp>
              <NavbarToggleButton className="w-40 h-40 p-0 mx-0 sm:mx-8" />
            </Hidden>
          )}

          <Hidden lgDown>
            <div className={clsx('flex shrink-0 items-center')}>
              <Logo />
            </div>
          </Hidden>

          <div
            className={clsx("flex", "items-center", "scrollDashboard")}
            style={{ width: matches ? "70%" : "48%" }}
          >
            {(!user.doesNotUseOldRps && user?.data?.id) && (
              <FuseScrollbars className="overflow-auto">
                <DashboardUnitStatus />
              </FuseScrollbars>
            )}
          </div>

          <div className="flex items-center px-8 h-full">
            <LanguageSwitcher />

            <AdjustFontSize />

            <FullScreenToggle />

            {/* <NotificationPanelToggleButton />

            <CallAlertButton /> */}

            {userStatusFlag && (user.data.userAccess[0].Dispatch ||
              user.data.userAccess[0].Current || user.data.userAccess[0].Replay
            ) && (
                <OnDutyButton DispatchUserCurrentStatus={DispatchUserCurrentStatus} />
              )}

            {(user.data.ncicPassword !== "" && user.data.ncicUserName !== "" && user.data.ncicUserName !== undefined && user.data.ncicPassword !== undefined) &&
              (user.data.userAccess[0].Dispatch ||
                user.data.userAccess[0].Current ||
                user.data.userAccess[0].Replay
              ) && (
                <NotificationSocketPanelToggleButton />
              )}
            <UserMenu userCurrentStatus={DispatchUserCurrentStatus} DispatchUserUnitName={DispatchUserUnitName} userStatusFlag={userStatusFlag} />

            {config.navbar.display && (
              <FuseScrollbars className="flex h-full items-center">
                <Navigation className="w-full" layout="horizontal" />
              </FuseScrollbars>
            )}

          </div>
        </Toolbar>
      </AppBar>
      <Alert ref={DepartmentRef} />
    </ThemeProvider>
  );
}

export default memo(ToolbarLayout2);
