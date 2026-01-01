import { ThemeProvider } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Hidden from '@mui/material/Hidden';
import Toolbar from '@mui/material/Toolbar';
import clsx from 'clsx';
import { memo, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectFuseCurrentLayoutConfig, selectToolbarTheme } from 'app/store/fuse/settingsSlice';
import { selectFuseNavbar } from 'app/store/fuse/navbarSlice';
import AdjustFontSize from '../../shared-components/AdjustFontSize';
import FullScreenToggle from '../../shared-components/FullScreenToggle';
import LanguageSwitcher from '../../shared-components/LanguageSwitcher';
import NotificationPanelToggleButton from '../../shared-components/notificationPanel/NotificationPanelToggleButton';
import NotificationSocketPanelToggleButton from '../../shared-components/notificationSocketPanel/NotificationSocketPanelToggleButton';
import NavbarToggleButton from '../../shared-components/NavbarToggleButton';
import UserMenu from '../../shared-components/UserMenu';
import DashboardUnitStatus from '../../shared-components/DashboardUnitStatus';
import { useMediaQuery } from "@mui/material";
import OnDutyButton from "../../shared-components/OnDutyButton";
import CallAlertButton from "../../shared-components/CallAlertButton";
import FuseScrollbars from "@fuse/core/FuseScrollbars";
import Alert from 'src/app/main/Dailog/Alert';

function ToolbarLayout1(props) {
  const config = useSelector(selectFuseCurrentLayoutConfig);
  const navbar = useSelector(selectFuseNavbar);
  const toolbarTheme = useSelector(selectToolbarTheme);
  // debugger
  const user = useSelector(({ auth }) => auth.user);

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

  const matches = useMediaQuery("(min-width:1560px)");

  return (
    <ThemeProvider theme={toolbarTheme}>
      <AppBar
        id="fuse-toolbar"
        className={clsx('flex relative z-20 shadow-md', props.className)}
        color="default"
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === 'light'
              ? toolbarTheme.palette.background.paper
              : toolbarTheme.palette.background.default,
        }}
        position="static"
      >
        <Toolbar className="p-0 min-h-64">
          <div className="flex flex-1">
            {config.navbar.display && config.navbar.position === 'left' && (
              <>
                <Hidden lgDown>
                  {(config.navbar.style === 'style-3' ||
                    config.navbar.style === 'style-3-dense') && (
                      <NavbarToggleButton className="w-40 h-40 p-0 mx-0" />
                    )}

                  {config.navbar.style === 'style-1' && !navbar.open && (
                    <NavbarToggleButton className="w-40 h-40 p-0 mx-0" />
                  )}
                </Hidden>

                <Hidden lgUp>
                  <NavbarToggleButton className="w-40 h-40 p-0 mx-0 sm:mx-8" />
                </Hidden>
              </>
            )}

            <div
              className={clsx("flex", "items-center", "scrollDashboard")}
              // style={{ width: matches ? "78%" : "40%" }}
              style={{
                width: matches
                  ? windowWidth - 900
                  : windowWidth === "1366"
                    ? windowWidth - 1100
                    : windowWidth - 700
              }}
            >
              {(!user.doesNotUseOldRps && user?.data?.id) && (
                <FuseScrollbars className="overflow-auto">
                  <DashboardUnitStatus />
                </FuseScrollbars>
              )}
            </div>
          </div>

          <div className="flex items-center h-full overflow-x-auto profileSection">
            <LanguageSwitcher />

            <AdjustFontSize />

            <FullScreenToggle />

            {/* 
            <NotificationPanelToggleButton />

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
          </div>

          {config.navbar.display && config.navbar.position === 'right' && (
            <>
              <Hidden lgDown>
                {!navbar.open && <NavbarToggleButton className="w-40 h-40 p-0 mx-0" />}
              </Hidden>

              <Hidden lgUp>
                <NavbarToggleButton className="w-40 h-40 p-0 mx-0 sm:mx-8" />
              </Hidden>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Alert ref={DepartmentRef} />
    </ThemeProvider>
  );
}

export default memo(ToolbarLayout1);
