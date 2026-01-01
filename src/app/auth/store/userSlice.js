/* eslint import/no-extraneous-dependencies: off */
import { createSlice } from '@reduxjs/toolkit';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import history from '@history';
import _ from '@lodash';
import { setInitialSettings, setDefaultSettings } from 'app/store/fuse/settingsSlice';
import { showMessage } from 'app/store/fuse/messageSlice';
import jwtService from '../../services/jwtService/jwtService';
import settingsConfig from 'app/configs/settingsConfig';
import axios from "axios";
import { encrypt, decrypt } from '../..//security/crypto';
import JwtService from 'src/app/services/jwtService';
import { newUserAudit } from 'src/app/main/store/userAuditSlice';
import Cookies from 'js-cookie';
import { setLoading } from 'src/app/main/store/dispatchCallSlice';
import { verifyUserSession } from './loginSlice';

export const setUserDataAuth0 = (tokenData) => async (dispatch) => {
  const user = {
    role: ['admin'],
    from: 'auth0',
    data: {
      displayName: tokenData.username || tokenData.name,
      photoURL: tokenData.picture,
      email: tokenData.email,
      settings:
        tokenData.user_metadata && tokenData.user_metadata.settings
          ? tokenData.user_metadata.settings
          : {},
      shortcuts:
        tokenData.user_metadata && tokenData.user_metadata.shortcuts
          ? tokenData.user_metadata.shortcuts
          : [],
    },
  };

  return dispatch(setUserData(user));
};

export const setUserDataFirebase = (user, authUser) => async (dispatch) => {
  if (
    user &&
    user.data &&
    user.data.settings &&
    user.data.settings.theme &&
    user.data.settings.layout &&
    user.data.settings.layout.style
  ) {
    // Set user data but do not update
    return dispatch(setUserData(user));
  }
  // Create missing user settings
  return dispatch(createUserSettingsFirebase(authUser));
};

export const createUserSettingsFirebase = (authUser) => async (dispatch, getState) => {
  const guestUser = getState().auth.user;
  const fuseDefaultSettings = getState().fuse.settings.defaults;
  const { currentUser } = firebase.auth();
  /**
   * Merge with current Settings
   */
  const user = _.merge({}, guestUser, {
    uid: authUser.uid,
    from: 'firebase',
    role: ['admin'],
    data: {
      displayName: authUser.displayName,
      email: authUser.email,
      settings: { ...fuseDefaultSettings },
    },
  });
  currentUser.updateProfile(user.data);
  dispatch(updateUserData(user));
  return dispatch(setUserData(user));
};

export const setMessageUserList = (data) => async (dispatch, getState) => {
  // const response = await axios.get(localStorage.getItem("REACT_APP_MOBILE_API_URL").concat('MessageUsers'), {
  //   headers: {
  //     'Content-Type': 'application/json',
  //     Authorization: `custom  ${localStorage.getItem('mobileapi_token')}`
  //   }
  // })
  // const data = await response.data;
  const data1 = data === undefined ? [] : data
  dispatch(setChatMessageUsers(data1));
};

export const setUserData = (user) => async (dispatch, getState) => {

  /*
  You can redirect the logged-in user to a specific route depending on his role
  */
  if (user.data.defaultApp !== "incident" && user.data.defaultApp !== "quiktip") {
    if (user.loginRedirectUrl) {
      settingsConfig.loginRedirectUrl = user.loginRedirectUrl; // for example 'apps/academy'
    }
  }
  else {
    settingsConfig.loginRedirectUrl = '/pages/maintenance';
  }

  /*
  Set User Settings
  */
  dispatch(setDefaultSettings(user.data.settings));
  dispatch(setUser(user));
  const defaltLocationdata = { defaultLocation: user.data.defaultLocation, defaultLocationType: user.data.defaultLocationType }
  dispatch(setUserDefaultLocation(defaltLocationdata));
};

export const updateUserSettings = (settings) => async (dispatch, getState) => {
  debugger;
  const oldUser = getState().auth.user;
  settings.isMapDarkMode = settings.theme.footer.palette.mode === "dark" ? true : false
  const user = _.merge({}, oldUser, { data: { settings } });
  dispatch(updateUserData(user));
  return dispatch(setUserData(user));
};

export const updateUserShortcuts = (shortcuts) => async (dispatch, getState) => {
  const { user } = getState().auth;
  const newUser = {
    ...user,
    data: {
      ...user.data,
      shortcuts,
    },
  };
  dispatch(updateUserData(newUser));
  return dispatch(setUserData(newUser));
};

export const logoutUser = () => async (dispatch, getState) => {
  Cookies.remove('jwt_access_token')
  Cookies.remove('refresh_token')
  const { user } = getState().auth;
  if (!user.role || user.role.length === 0) {
    // is guest
    return null;
  }
  history.push({
    pathname: '/',
  });
  await dispatch(
    newUserAudit({ activity: "Logout", user: user, })
  );
  jwtService.logout();
  dispatch(setInitialSettings());
  return dispatch(userLoggedOut());
};

export const updateUserData = (user) => async (dispatch, getState) => {
  if (!user.role || user.role.length === 0) {
    // is guest
    return;
  }

  jwtService.updateUserData(user)
    .then(() => {
      //dispatch(updateUserSettings(res));
      dispatch(showMessage({
        message: `Configuration changed successfully.`,
        autoHideDuration: 3000,
        anchorOrigin: { vertical: "top", horizontal: "center", },
        variant: "success"
      }));
      window.location.reload()
    })
    .catch((error) => {
      dispatch(showMessage({ message: error.message }));
    });
};

export const UserDefaultMfaTypeUpdate = (data) => async dispatch => {
  try {
    await axios.post(`admin/api/users/updateDefaultMfaType`, encrypt(JSON.stringify(data))).then(response => {
      if (response.status == 200) {
        response.data = JSON.parse(decrypt(response.data));
        dispatch(showMessage({
          message: response.data.message, autoHideDuration: 2000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'success'
        }));
        return dispatch(getUserDefaultSettings(data.userId));
      }
      else {
        response = JSON.parse(decrypt(response.response.data));
        dispatch(showMessage({
          message: response.data.message,
          autoHideDuration: 2000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'

        }))
        return dispatch(updateUserData(false));
      }

    }).catch(error => {
      return dispatch(
        showMessage({
          message: error.message,//text or html
          autoHideDuration: 2000,//ms
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }),
      );
    });

  } catch (e) {
  }
};

export const UserNcicUpdate = (data) => async dispatch => {
  try {
    await axios.post(`admin/api/users/userNcicEdit`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status == 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(showMessage({
            message: response.data.result.message, autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'success'
          }));
          dispatch(verifyUserSession());
          return dispatch(setUserNcicCrendentails(response.data.result));
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))
        }
      }).catch(error => {
        return dispatch(
          showMessage({
            message: error.message,//text or html
            autoHideDuration: 2000,//ms
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'
          }),
        );
      });

  } catch (e) {
  }
};

export const GetUserDefaultMFAType = (userName) => async dispatch => {
  try {
    await axios.get(`admin/api/users/getUserDefaultMFAType/` + userName)
      .then(response => {
        return dispatch(setUserMFADetails(response.data));
      }).catch(error => { });
  } catch (e) {
    return
  }
}

export const updateUserLanguage = (languageId) => async dispatch => {
  try {
    let userId = localStorage.getItem("userId");
    let data = { languageId, userId }
    await axios.post(`admin/api/users/updateUserLanguage`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status == 200) {
          let res = JSON.parse(decrypt(response.data));
          localStorage.removeItem('defaultLanguage');
          localStorage.setItem('defaultLanguage', res.languageId);
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))
        }
      }).catch(error => {
      });
  } catch (e) {
    return console.error(e.message);
  }
};

export const updateDefaultAgency = (data) => async dispatch => {
  try {
    await axios.post(`admin/api/users/updateDefaultAgency`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status == 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(showMessage({
            message: response.data.message, autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'success'
          }));
          return dispatch(getUserDefaultSettings(data.id));
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))

        }

      }).catch(error => { });
  } catch (e) {
    return console.error(e.message);
  }
}

export const getUserDefaultSettings = (id) => async dispatch => {
  try {
    await axios.get(`admin/api/users/getUserDefaultSettings/` + id)
      .then(response => {
        if (response.status == 201) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(setDefaultAgency(response.data));
        }
        else if (response.status == 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))
        }
      }).catch(error => { });
  } catch (e) {
    return console.error(e.message);
  }
}

//Changes For Change Password API 07-11-2022 by Dhirubhai Kulkarni 
export const ChangedPasswords = (data) => async dispatch => {
  try {
    await axios.post(`admin/api/users/changePassword`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status === 200) {
          response.data = JSON.parse(decrypt(response.data));
          if (response.data.code === "Success") {
            dispatch(showMessage({
              message: response.data.message, autoHideDuration: 3000,
              anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
              },
              variant: 'success'
            }));
            return dispatch(setChangePasswordConfirmation(true));
          }
          else {
            dispatch(showMessage({
              message: response.data.message, autoHideDuration: 2000,
              anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
              },
              variant: 'warning'
            }));
          }
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))

        }
      });
  } catch (e) {
    return console.error(e.message);
  }
}

export const ChangedRPSPassword = (data) => async dispatch => {
  try {
    await axios.post(`admin/api/users/changeRPSPassword`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status == 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(showMessage({
            message: response.data.message, autoHideDuration: 3000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'success'
          }));
          return dispatch(setChangePasswordConfirmation(true));
        }
        else {
          response = JSON.parse(decrypt(response.response.data));
          dispatch(showMessage({
            message: response.data.message,
            autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'warning'

          }))
        }
      });
  } catch (e) {
    return console.error(e.message);
  }
}


export const updateConfirmationDlg = () => async dispatch => {
  return dispatch(setChangePasswordConfirmation(false));
}

export const SaveMapDarkMode = (data) => async (dispatch, getState) => {
  try {
    dispatch(setLoading(true))
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axios.post("admin/api/users/mapDarkModeUpdate", encryptedData);
    dispatch(setLoading(false))
    if (response.status === 200) {
      const decryptedResponse = JSON.parse(decrypt(response.data));
      const settings = decryptedResponse.data
      const oldUser = getState().auth.user;
      const user = _.merge({}, oldUser, { data: { settings } });
      return dispatch(setUserData(user));
    } else {
      dispatch(
        showMessage({
          message: parsedResponse.message || "Failed to update dark mode preference.",
          autoHideDuration: 2000,
          anchorOrigin: { vertical: "top", horizontal: "right" },
          variant: "warning",
        })
      );
      return false;
    }
  } catch (error) {
    console.error("Error calling SaveMapDarkMode:", error);
    dispatch(
      showMessage({
        message: "Failed to update dark mode preference.",
        autoHideDuration: 2000,
        anchorOrigin: { vertical: "top", horizontal: "right" },
        variant: "warning",
      })
    );
    return false;
  }
};

const initialState = {
  role: [], // guest
  data: {
    displayName: '',
    photoURL: 'assets/images/avatars/profile.jpg',
    email: '',
    shortcuts: ['calendar', 'mail', 'contacts', 'todo'],
  },
  setMfaType: "",
  setUserDefaultAgency: [],
  setDefaultAgency: [],
  messageUserList: [],
  ChangePasswordConfirmationDlg: false,
  defaultlocation: [],
  nciccrendentails: []
};

const userSlice = createSlice({
  name: 'auth/user',
  initialState,
  reducers: {
    setUser: (state, action) => action.payload,
    userLoggedOut: (state, action) => initialState,
    setUserMFADetails: (state, action) => {
      state.setMfaType = action.payload;
    },
    setUserDefaultAgency: (state, action) => {
      state.setUserDefaultAgency = action.payload;
    },
    setDefaultAgency: (state, action) => {
      state.setDefaultAgency = action.payload;
    },
    setChatMessageUsers: (state, action) => {
      state.messageUserList = action.payload;
    },
    setChangePasswordConfirmation: (state, action) => {
      state.ChangePasswordConfirmationDlg = action.payload;
    },
    setUserDefaultLocation: (state, action) => {
      state.defaultlocation = action.payload;
    },
    setUserNcicCrendentails: (state, action) => {
      state.nciccrendentails = action.payload;
    },
    setIsMapDarkMode: (state, action) => {
      state.data.isMapDarkMode = action.payload;
    },
  },
  extraReducers: {},
});


export const { setUser, setUserDefaultLocation, setUserNcicCrendentails, userLoggedOut, setUserMFADetails, setUserDefaultAgency, setDefaultAgency, setChatMessageUsers, setChangePasswordConfirmation, setIsMapDarkMode } = userSlice.actions;

export default userSlice.reducer;
