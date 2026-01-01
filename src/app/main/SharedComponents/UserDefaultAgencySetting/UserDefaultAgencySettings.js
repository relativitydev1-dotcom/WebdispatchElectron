import makeStyles from "@mui/styles/makeStyles";
import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { updateDefaultAgency } from "../../../auth/store/userSlice";
import "./UserDefaultAgencySettings.css";
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";

let defaultAgencyValue = "";

function UserDefaultAgencySetting(props) {
  const { t } = useTranslation("componentPage");
  const dispatch = useDispatch();
  const user = useSelector(({ auth }) => auth.user);
  const register = useSelector(({ auth }) => auth.register);

  const [message, setMessage] = useState(false);

  defaultAgencyValue = props.defaultAgencyValue

  const handleDefaultAgencyChange = (event) => {
    let id = localStorage.getItem('userId');
    if (!props.registerUser) {
      let defaultAgency = event.target.value;
      dispatch(updateDefaultAgency({ defaultAgency, id }));
      setMessage(true)
      defaultAgencyValue = defaultAgency;
    }
  };

  return (
    <div className="flex flex-col justify-center w-full">
      <FormLabel component="legend" style={{ paddingLeft: '10px' }}>{t("SelectDefaultAgency")}</FormLabel>
      <FormControl sx={{ m: 1, minWidth: 120 }}>
        <Select
          name="defaultagency"
          value={defaultAgencyValue}
          onChange={handleDefaultAgencyChange}
          displayEmpty
          inputProps={{ "aria-label": "Without label" }}
        >
          {props.agencies.map((element) => (
            <MenuItem key={element.agencyCode} value={element.agencyCode}>
              {element.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {message &&
        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ErrorMessage" />} onReset={() => { }}>
          <ErrorMessage message="Default agency changed successfully. Please logout and login again to see the changes." />
        </ErrorBoundary>
      }
    </div>
  );
}

export default UserDefaultAgencySetting;
