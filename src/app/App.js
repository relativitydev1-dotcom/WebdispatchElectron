import BrowserRouter from '@fuse/core/BrowserRouter';
import FuseLayout from '@fuse/core/FuseLayout';
import FuseTheme from '@fuse/core/FuseTheme';
import { SnackbarProvider } from 'notistack';
import { useSelector } from 'react-redux';
import rtlPlugin from 'stylis-plugin-rtl';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { selectCurrentLanguageDirection } from 'app/store/i18nSlice';
import { selectUser } from 'app/store/userSlice';
import themeLayouts from 'app/theme-layouts/themeLayouts';
import { selectMainTheme } from 'app/store/fuse/settingsSlice';
import FuseAuthorization from '@fuse/core/FuseAuthorization';
import settingsConfig from 'app/configs/settingsConfig';
import withAppProviders from './withAppProviders';
import React, { useEffect } from 'react';

import Cookies from 'js-cookie';
import axios from 'axios';
import history from '@history';
import { AutoLogin, getDeviceLicenseCode } from './main/utils/utils';

/**
 * Axios HTTP Request defaults
 */
// axios.defaults.baseURL = "";
// axios.defaults.headers.common['Access-Control-Allow-Origin'] = '*';
// axios.defaults.headers.common['Content-Type'] = 'application/x-www-form-urlencoded';

const emotionCacheOptions = {
  rtl: {
    key: 'muirtl',
    stylisPlugins: [rtlPlugin],
    insertionPoint: document.getElementById('emotion-insertion-point'),
  },
  ltr: {
    key: 'muiltr',
    stylisPlugins: [],
    insertionPoint: document.getElementById('emotion-insertion-point'),
  },
};

const checkRoute = (location) => {
  const pathToWatch = '/apps/dispatchChat';
  if (location.pathname !== pathToWatch) {
    localStorage.setItem('channel', null);
    localStorage.setItem('groupName', null);
  }
};


axios.interceptors.request.use((req) => {
  let defaultLanguage = (localStorage.getItem('defaultLanguage') === null && localStorage.getItem('defaultLanguage') === undefined) ? "en" : localStorage.getItem('defaultLanguage')
  //Set token and accept lan.
  checkRoute(window.location);
  req.headers['Authorization'] = `Bearer ${Cookies.get('jwt_access_token')}`;
  //req.headers['Content-Type'] = 'application/json';
  req.headers['accept-language'] = `${defaultLanguage}`;
  if (req.url.lastIndexOf("http") === -1) {
    const tenant = localStorage.getItem('tenant');
    if (tenant) {
      req.url = tenant.concat(req.url);
    }
    else {
      req.url = "https://apigatewaynew-dev2.rpsmobile.com/gateway/"
    }
  }
  if (req.data instanceof FormData) {
    req.headers['Content-Type'] = 'multipart/form-data';
  } else {
    req.headers['Content-Type'] = 'application/json';
  }

  return req;
});


axios.interceptors.response.use(response => {
  return response;

}, async error => {
  if (error?.response?.status === 401) {
    if (error.config.url.includes("auth/autoLogin")) {
      //alert(error.response.data)
      history.push(`/invalidSession?${error.response.data}`);
      //window.location = `${window.location.origin}/invalidSession?${error.response.data}`;
    }
    else {
      const deviceLicenseId = await getDeviceLicenseCode();
      let isSucess = await AutoLogin(deviceLicenseId)
      if (isSucess === true) {
        window.location = `${window.location}`;
      }
      else {
        history.push(`/invalidSession?${error.response.data}`);
        //history.push(`${window.location.origin}/invalidSession?${error.response.data}`);
      }
    }

  }
  return error;
});


const App = () => {
  const user = useSelector(selectUser);
  const langDirection = useSelector(selectCurrentLanguageDirection);
  const mainTheme = useSelector(selectMainTheme);


  useEffect(() => {
    if (mainTheme.palette.mode === 'light') {
      import("@infragistics/igniteui-react-grids/grids/combined");
      import("@infragistics/igniteui-react-grids/grids/themes/light/bootstrap.css");
    }
    else {
      import("@infragistics/igniteui-react-grids/grids/combined");
      import("@infragistics/igniteui-react-grids/grids/themes/dark/bootstrap.css");
    }
  }, [mainTheme.palette.mode]);

  return (
    <CacheProvider value={createCache(emotionCacheOptions[langDirection])}>
      <FuseTheme theme={mainTheme} direction={langDirection}>
        <BrowserRouter>
          <FuseAuthorization
            userRole={user.role}
            loginRedirectUrl={settingsConfig.loginRedirectUrl}
          >
            <SnackbarProvider
              maxSnack={5}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              classes={{
                containerRoot: 'bottom-0 right-0 mb-52 md:mb-68 mr-8 lg:mr-80 z-99',
              }}
            >
              <FuseLayout layouts={themeLayouts} />
            </SnackbarProvider>
          </FuseAuthorization>
        </BrowserRouter>
      </FuseTheme>
    </CacheProvider>
  );
};

export default withAppProviders(App)();
