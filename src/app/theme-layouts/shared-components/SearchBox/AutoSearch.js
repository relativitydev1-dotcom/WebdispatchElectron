import fetch from 'cross-fetch';
import { useState, useEffect, Fragment } from 'react';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import CircularProgress from '@mui/material/CircularProgress';
import React from 'react';
import { getOrganizationDetails } from '../../../main/store/organizationSlice';
import { useDispatch } from 'react-redux';
import { getLocationDetails } from '../../../main/store/locationSlice';
import { matchSorter } from 'match-sorter';
import { getPersonDetails } from '../../../main/store/personSlice';
import { getVehicleDetails } from '../../../main/store/vehicleSlice';
import { getArticleAutoSearchDetails } from '../../../main/store/articleSearchSlice';
import { getViolationDetails } from '../../../main/store/violationSlice';
import { showMessage } from 'app/store/fuse/messageSlice';
import { decrypt } from 'src/app/security';
import axios from 'axios';

// function sleep(delay = 0) {
//   return new Promise((resolve) => {
//     setTimeout(resolve, delay);
//   });
// }


export default function AutoSearch(props) {

  const dispatch = useDispatch();

  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  var loading = open && options.length === 0;

  //const [valueText, setValueText] = useState('')

  useEffect(() => {
    document.getElementById("asynchronous-demo").focus();
  }, []);

  useEffect(() => {
    if (!loading) {
      return undefined;
    }
  }, [loading]);

  useEffect(() => {
    if (!open) {
      setOptions([]);
    }
  }, [open]);

  const filterOptions = (options1, { inputValue }) =>
    matchSorter(options, inputValue);

  function handleSearchChange(event) {
    let response = null;
    if (event !== "") {
      (async () => {
        if (props.type === "org") {
          try {
            await axios.get(`dispatch/api/organisation/organisationList/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.OrganizationName));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "loc") {
          try {
            await axios.get(`dispatch/api/location/locationList/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.FullAddress));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "per") {
          try {
            await axios.get(`admin/api/personMaster/personSearchList/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => `${key.FirstName},${key.LastName}`));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }
          //setOptions(optionList.map((key) => key.FirstName + ' ' + key.LastName + ', ' + key.StreetName + ' ' + key.StreetType + ' ' + key.apt + ' ' + key.City + ' ' + key.State + ' ' + key.Zip + ', ' + key.Sex + ', ' + key.Race + ', ' + new Date(key.DateOfBirth).toDateString()));

        }
        else if (props.type === "veh") {
          try {
            await axios.get(`admin/api/vehicleSearch/vehicleList/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.TagNumber + ', ' + (key.TagState !== "NULL" ? key.TagState + ', ' : "") + (key.TagYear !== "NULL" ? key.TagYear + ', ' : "") + (key.makedesc !== "NULL" ? key.makedesc + ', ' : "") + (key.modeldesc !== "NULL" ? key.modeldesc + ', ' : "") + (key.Fname !== "NULL" ? key.Fname + ', ' : "") + (key.MName !== "NULL" ? key.MName + ' ' : "") + (key.LName !== "NULL" ? key.LName : "")));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "art") {
          try {
            await axios.get(`admin/api/articlesearch/getarticlebysearch/articletypes/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.CODE + ", " + key.ArticleType));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "gun") {
          try {
            await axios.get(`admin/api/gunSearch/gunmake/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.CODE + ", " + key.MAKE));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "cal") {
          try {
            await axios.get(`admin/api/gunSearch/caliber/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.Caliber + ", " + key.Description));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "email") {
          try {
            await axios.get(`admin/api/email/getEmailType/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.name));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "id") {
          try {
            await axios.get(`admin/api/id/getIdType/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.name));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "phone") {
          try {
            await axios.get(`admin/api/phoneNumber/getPhoneNumberType/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.name));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }
        else if (props.type === "inctype") {
          try {
            await axios.get(`admin/api/callViolation/callViolationSearchList/` + event)
              .then((response) => {
                if (response.status == 200) {
                  const optionList = JSON.parse(decrypt(response.data));
                  if (optionList.length !== 0) {
                    setOptions(optionList.map((key) => key.OffenseDescription));
                  }
                }
                else {
                  response = JSON.parse(decrypt(response.response.data));
                  setOptions([]);
                  dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 1000,
                    anchorOrigin: {
                      vertical: 'top',
                      horizontal: 'right'
                    },
                    variant: 'warning'

                  }))
                }
              }).catch(error => {
                return console.error(error);
              });
          }
          catch (e) {
            return console.error(e.message);
          }

        }

      })(200);
    }
  }

  function getSearchDetails(searchText) {
    if (props.type === "org")
      dispatch(getOrganizationDetails(searchText))
    else if (props.type === "loc")
      dispatch(getLocationDetails(searchText))
    else if (props.type === "per") {
      dispatch(getPersonDetails(searchText.split(',')[0]))
    }
    else if (props.type === "veh") {
      dispatch(getVehicleDetails(searchText.split(',')[0]))
    }

    else if (props.type === "inctype") {
      dispatch(getViolationDetails(searchText))
    }

  }
  return (
    <Autocomplete
      id="asynchronous-demo"
      style={{ width: "100%" }}
      open={open}
      onOpen={() => {
        setOpen(true);
      }}
      onClose={() => {
        setOpen(false);
      }}
      onInputChange={(event, newInputValue) => {
        handleSearchChange(newInputValue)
      }}
      onChange={(event, newValue) => {
        getSearchDetails(newValue);
        if (props.type === "gun" || props.type === "art") {
          props.codeTypeValue(newValue);
        }
        else if (props.type === "cal") {
          props.caliberValue(newValue);

        }
        else if (props.type === "email") {
          props.emailTypeValue(newValue);
        }
        else if (props.type === "id") {
          props.idTypeValue(newValue);
        }
        else if (props.type === "phone") {
          props.phoneNumberTypeValue(newValue);
        }
        else if (props.type === "per") {
          props.perSonValue(newValue);
        }

        else if (props.type === "inctype") {
          props.incidentType(newValue);
        }

        else if (props.type === "veh") {
          props.VehicleValue(newValue);
        }

      }}
      filterOptions={filterOptions}
      getOptionSelected={(option, value) => option === value}
      getOptionLabel={(option) => option}
      options={options}
      loading={loading}
      value={props.value}
      renderInput={(params) =>
      (
        <TextField
          {...params}
          label={props.lable}
          variant="outlined"
          focused={true}

          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <Fragment>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </Fragment>
            ),
          }}
        />
      )}
    />
  );
}