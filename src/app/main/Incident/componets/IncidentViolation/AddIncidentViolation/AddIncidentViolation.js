import React, { forwardRef, useRef, useImperativeHandle, useEffect, useMemo, } from "react";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import axios from 'axios';
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Controller, useForm } from "react-hook-form";
import { Checkbox, FormControlLabel, List, ListItem, ListItemIcon, ListItemText, TextField } from "@mui/material";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { ReactSearchAutocomplete } from "react-search-autocomplete";
import { decrypt } from "src/app/security";
import Cookies from "js-cookie";
import { showMessage } from 'app/store/fuse/messageSlice';
import WeaponType from "src/app/main/SharedComponents/WeaponTypes/WeaponType";
import { Box } from "@mui/system";
import BiasMotivationComponent from "src/app/main/SharedComponents/BiasMotivationComponent/BiasMotivationComponent";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { ErrorBoundary } from "react-error-boundary";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import { isEmptyOrNull, checkHistory, checkValueEmptyOrNull, formatViolationSearchData, getHighlightStyle, isValidNIBRSCode, shouldIncludePremisesCount, methodOfEntryValidation, sanitizeProperty } from "src/app/main/utils/utils";
import { isMultipleNIBRS } from "src/app/main/utils/utils";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { createViolation, updateViolation } from "src/app/main/store/incidentViolationSlice";
import IncidentViolationSearchResultDisplay from "../IncidentViolationSearchResultDisplay";
import { createIncidentPerson } from "src/app/main/store/PersonIncidentSlice";

const useStyles = makeStyles((theme) => ({
  formControl: {
    minWidth: 120,
    width: "100%",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
}));

const misdFelonyOptions = [{ id: 1, name: "Felony" }, { id: 2, name: "Misdemeanor" }, { id: 3, name: "Other" }];
const AttemptCompleteOption = [{ id: 1, name: "Attempted" }, { id: 2, name: "Completed" }];
const methodOfEntryOption = [{ id: 1, name: "No Force" }, { id: 2, name: "Force" }];

const AddIncidentVioaltion = forwardRef((props, ref) => {
  const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
  const agencyState = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyState);
  const violationMappingJson = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson);
  const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.violationIncident.isloading);
  const weaponTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.violationIncident.weaponTypes);
  const criminalActivities = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.violationIncident.criminalActivities);
  const biasMotivations = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.violationIncident.biasMotivations);
  const user = useSelector(({ auth }) => auth.user);
  const navbarTheme = useSelector(selectNavbarTheme);

  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");
  const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
    mode: "onChange",
  });

  const [loading, setLoading] = React.useState();
  const [open, setOpen] = React.useState(false);
  const [violationIdValue, setViolationIdValue] = React.useState("");
  const [editData, setEditData] = React.useState(null);
  const [buttonType, setbuttonType] = React.useState("Save");
  const [misdOrFelony, setmisdOrFelony] = React.useState(null);
  const [methodOfEntry, setMethodOfEntry] = React.useState(null);
  const [uniqueID, setUniqueID] = React.useState(null);
  const [attemtedOrCompleted, setattemtedOrCompleted] = React.useState("");
  const [dialogtitle, setdialogtitle] = React.useState("");
  const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
  const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState(null);
  const [nibrsData, setNibrsData] = React.useState([]);
  const [nibrsSelected, setNibrsSelected] = React.useState(null);
  const [weapon1, setWeapon1] = React.useState(null);
  const [weapon2, setWeapon2] = React.useState(null);
  const [weapon3, setWeapon3] = React.useState(null);
  const [automaticWeapon1, setAutomaticWeapon1] = React.useState(false);
  const [automaticWeapon2, setAutomaticWeapon2] = React.useState(false);
  const [automaticWeapon3, setAutomaticWeapon3] = React.useState(false);
  const [disableWeapon2, setDisableWeapon2] = React.useState(true);
  const [disableWeapon3, setDisableWeapon3] = React.useState(true);
  const [items, setItems] = React.useState([]);
  const [selectedCriminalActivities, setSelectedCriminalActivities] = React.useState([]);
  const [selectedVictimPersonIds, setSelectedVictimPersonIds] = React.useState(new Set());

  const [biasMotivation1, setBiasMotivation1] = React.useState({
    "_id": "6787aa55648013ef709962a6",
    "code": "88",
    "description": "None"
  });

  const [biasMotivation2, setBiasMotivation2] = React.useState(null);
  const [biasMotivation3, setBiasMotivation3] = React.useState(null);
  const [biasMotivation4, setBiasMotivation4] = React.useState(null);
  const [biasMotivation5, setBiasMotivation5] = React.useState(null);
  const [disableBiasMotivation2, setDisableBiasMotivation2] = React.useState(true);
  const [disableBiasMotivation3, setDisableBiasMotivation3] = React.useState(true);
  const [disableBiasMotivation4, setDisableBiasMotivation4] = React.useState(true);
  const [disableBiasMotivation5, setDisableBiasMotivation5] = React.useState(true);
  const [misdFelonyOpen, setMisdFelonyOpen] = React.useState(false);
  const [methodOfEntryOpen, setMethodOfEntryOpen] = React.useState(false);
  const [attemptCompleteOpen, setAttemptCompleteOpen] = React.useState(false);

  const [numOfPremAndMethodOfEntryValidationList, setNumOfPremAndMethodOfEntryValidationList] = React.useState(null);

  //Suspected of using
  const [drugs, setDrugs] = React.useState(false);
  const [alcohol, setAlcohol] = React.useState(false);
  const [computer, setComputer] = React.useState(false);
  const [cargoTheft, setCargoTheft] = React.useState(false);

  const backgroundColor = navbarTheme?.palette?.secondary?.main;
  const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
  const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);
  const classes = useStyles();

  const inputRef = useRef(null);
  const attemptCompleteRef = useRef(null);
  const biasMotivation2Ref = useRef(null);
  const biasMotivation3Ref = useRef(null);
  const biasMotivation4Ref = useRef(null);
  const biasMotivation5Ref = useRef(null);
  const weaponTypes1Ref = useRef(null);
  const weaponTypes2Ref = useRef(null);
  const weaponTypes3Ref = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (inputRef.current) {
          const inputElement = inputRef.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 100);
    }
  }, [open]);

  useEffect(() => {
    if (selectedItem) {
      setTimeout(() => {
        if (attemptCompleteRef.current) {
          const inputElement = attemptCompleteRef.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 1000);
    }
  }, [selectedItem]);

  useEffect(() => {
    if (biasMotivation1) {
      setTimeout(() => {
        if (biasMotivation2Ref.current) {
          const inputElement = biasMotivation2Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [biasMotivation1]);

  useEffect(() => {
    if (biasMotivation2) {
      setTimeout(() => {
        if (biasMotivation3Ref.current) {
          const inputElement = biasMotivation3Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [biasMotivation2]);

  useEffect(() => {
    if (biasMotivation3) {
      setTimeout(() => {
        if (biasMotivation4Ref.current) {
          const inputElement = biasMotivation4Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [biasMotivation3]);

  useEffect(() => {
    if (biasMotivation4) {
      setTimeout(() => {
        if (biasMotivation5Ref.current) {
          const inputElement = biasMotivation5Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [biasMotivation4]);

  useEffect(() => {
    if (biasMotivation5) {
      setTimeout(() => {
        if (weaponTypes1Ref.current) {
          const inputElement = weaponTypes1Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [biasMotivation5]);

  useEffect(() => {
    if (weapon1) {
      setTimeout(() => {
        if (weaponTypes2Ref.current) {
          const inputElement = weaponTypes2Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [weapon2]);

  useEffect(() => {
    if (weapon2) {
      setTimeout(() => {
        if (weaponTypes3Ref.current) {
          const inputElement = weaponTypes3Ref.current.querySelector('input'); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 800);
    }
  }, [weapon2]);

  const handleClickOpen1 = () => {
    setOpen(true);
  };

  const handleClose = () => {
    ClearAll();
    setOpen(false);
  };

  useImperativeHandle(ref, () => ({
    handleClickOpen(dialogtitle, data, type) {
      setEditData(data);
      setbuttonType(type === undefined ? "Save" : type);
      setdialogtitle(dialogtitle);
      handleClickOpen1();
    },
  }));

  useEffect(() => {
    if (editData != null || editData != undefined) {
      setUniqueID(editData.violationKey);
      setViolationIdValue(editData.violationId);
      setValue("Counts", editData.count);
      setValue("nibrs", editData.nibrs);
      setValue("nibrsTitle", editData.nibrsTitle);
      setValue("nibrsDescription", editData.nibrsDescription);
      const value = AttemptCompleteOption.find(x => x.name === editData.attemtedOrCompleted);
      setattemtedOrCompleted(value);
      const misdFelonyObj = misdFelonyOptions.find(x => x.name === editData.misdOrFelony)
      setmisdOrFelony(misdFelonyObj);
      setSelectedItem(editData.extraData);
      if (editData.weapons && editData.weapons.length > 0) {
        setWeapon1(editData.weapons[0] || null);
        setWeapon2(editData.weapons[1] || null);
        setWeapon3(editData.weapons[2] || null);
      }
      if (editData.biasMotivation && editData.biasMotivation.length > 0) {
        setBiasMotivation1(editData.biasMotivation[0] || null);
        setBiasMotivation2(editData.biasMotivation[1] || null);
        setBiasMotivation3(editData.biasMotivation[2] || null);
        setBiasMotivation4(editData.biasMotivation[3] || null);
        setBiasMotivation5(editData.biasMotivation[4] || null);
      }

      setSelectedCriminalActivities(editData.criminalActivities);

      if (editData.suspectedOfUsing !== undefined && editData.suspectedOfUsing !== null) {
        setAlcohol(editData.suspectedOfUsing.alcohol)
        setDrugs(editData.suspectedOfUsing.drugs)
        setComputer(editData.suspectedOfUsing.computer)
      }

      if (editData.MO !== undefined && editData.MO !== null) {
        setValue("MO", editData.MO);
      }
      const methodOfEntry = methodOfEntryOption.find(x => x.name === editData.methodOfEntry);
      setMethodOfEntry(methodOfEntry);
      setValue('NumberOfPremises', editData.numberOfPremises)

      if (editData.extraData !== undefined && editData.extraData !== null) {
        const data = formatViolationSearchData(editData.extraData, violationMappingJson)
        if (data.length > 0) {
          setNibrsSelected(data[0].nibrs)
          setCargoTheft(editData.cargoTheft)
          setNumOfPremAndMethodOfEntryValidationList({
            nibrs: data[0].nibrs,
            title: data[0].title,
            locationType: selectedIncidentCall.locationType
          })
        }
      }
    }
  }, [editData]);

  const onChangemisdOrFelony = (event, newValue) => {
    setmisdOrFelony(newValue);
  };

  const onChangeMethodOfEntry = (event, newValue) => {
    setMethodOfEntry(newValue);
  };

  const onChangeattemtedOrCompleted = (event, newValue) => {
    setattemtedOrCompleted(newValue);
  };

  const ClearAll = () => {
    setmisdOrFelony(null);
    setattemtedOrCompleted("");
    setUniqueID(null);
    setEditData(null);
    setNibrsSelected(null);
    setSelectedItem(null);
    setViolationIdValue("");
    setItems([]);
    setNibrsData([]);
    setbuttonType("");
    setdialogtitle("");
    setIsSaveButtonFocused(false);
    setIsCloseButtonFocused(false);
    setSelectedCriminalActivities([]);
    setWeapon2(null);
    setWeapon3(null);
    setWeapon1(null);
    setBiasMotivation1({
      "_id": "6787aa55648013ef709962a6",
      "code": "88",
      "description": "None"
    });
    setBiasMotivation2(null);
    setBiasMotivation3(null);
    setBiasMotivation4(null);
    setBiasMotivation5(null);
    setAutomaticWeapon1(false);
    setAutomaticWeapon2(false);
    setAutomaticWeapon3(false);
    setDisableWeapon2(true);
    setDisableWeapon3(true);
    setDisableBiasMotivation2(true);
    setDisableBiasMotivation3(true);
    setDisableBiasMotivation4(true);
    setDisableBiasMotivation5(true);
    setAlcohol(null);
    setDrugs(null);
    setComputer(null);
    setMethodOfEntry(null);
    reset();
    setSelectedVictimPersonIds(new Set());
    setCargoTheft(false);
  };

  const ShowErrorMessage = (message) => {
    dispatch(showMessage({
      message: message,
      autoHideDuration: 3000,
      anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
    }));
  };

  const handleCriminalActivitiesChange = (title) => {
    setSelectedCriminalActivities((prevSelected) => {
      if (prevSelected.includes(title)) {
        // Remove the selected item if already checked
        return prevSelected.filter((item) => item !== title);
      } else if (prevSelected.length < 3) {
        // Add the item if less than 3 are selected
        return [...prevSelected, title];
      } else {
        // Show warning if the user tries to select more than 3
        ShowErrorMessage(t("warningMsgForCriminalActivity"));
        return prevSelected;
      }
    });
  };

  const onSubmit = (model) => {
    const nibrscode = nibrsData?.length === 1 ? nibrsData[0].code : nibrsSelected;
    const selectednibrs = nibrsData?.find((x) => x.code === nibrscode);
    const violationData = {
      violationId: violationIdValue,
      incidentid: selectedIncidentCall._id,
      attemtedOrCompleted: isEmptyOrNull(attemtedOrCompleted) ? null : attemtedOrCompleted?.name,
      count: checkValueEmptyOrNull(model.Counts),
      misdOrFelony: isEmptyOrNull(misdOrFelony) ? null : misdOrFelony?.name,
      code: props.code,
      extraData: { ...selectedItem },
      weapons: [weapon1, weapon2, weapon3].filter((weapon) => weapon !== null), // Add non-null weapons
      biasMotivation: [
        biasMotivation1,
        biasMotivation2,
        biasMotivation3,
        biasMotivation4,
        biasMotivation5,
      ].filter((bias) => bias !== null), // Add non-null bias motivations
      criminalActivities: selectedCriminalActivities,
      nibrs: buttonType === "Update" ? model.nibrs : selectednibrs?.code || "",
      nibrsTitle: buttonType === "Update" ? model.nibrsTitle : selectednibrs?.title || "",
      nibrsDescription: buttonType === "Update" ? model.nibrsDescription : selectednibrs?.description || "",
      // Added new fields 21-03-25
      suspectedOfUsing: { drugs: drugs, alcohol: alcohol, computer: computer },
      methodOfEntry: isEmptyOrNull(methodOfEntry) ? null : methodOfEntry?.name,
      numberOfPremises: model.NumberOfPremises,
      MO: sanitizeProperty(model.MO),
      cargoTheft: cargoTheft,
    };

    let incidentHistory = {
      incidentId: selectedIncidentCall._id,
      changeFrom: `Violation ${buttonType}`,
      changedBy: user.data.fullName,
      email: user.data.email,
      userId: user.data.id,
      incidentFieldChanged: Object.keys(violationData),
      incidentOldValue: [],
      incidentCurrentValue: Object.values(violationData),
      code: props.code,
      action: buttonType.toLowerCase(),
    };

    if (buttonType === "Update" && (editData || editData !== undefined)) {
      const newValues = {
        count: checkValueEmptyOrNull(model.Counts),
        attemtedOrCompleted: isEmptyOrNull(attemtedOrCompleted) ? null : attemtedOrCompleted?.name,
      };
      const oldValues = {
        count: editData.count,
        attemtedOrCompleted: editData.attemtedOrCompleted,
      };

      const historyChanges = checkHistory(oldValues, newValues);
      incidentHistory = {
        ...incidentHistory,
        incidentFieldChanged: Object.keys(historyChanges),
        incidentOldValue: Object.values(historyChanges).map((change) => change.oldValue),
        incidentCurrentValue: Object.values(historyChanges).map((change) => change.newValue),
      };
    }

    if (buttonType === "Save") {
      if (nibrsData.length !== 0) {
        if (selectednibrs) {
          dispatch(createViolation(violationData, user));
          dispatch(IncidentAuditHistory(incidentHistory));
          handleClose();
        } else {
          ShowErrorMessage(t("Please Select Nibrs Code"));
        }
      } else {
        dispatch(createViolation(violationData, user));
        dispatch(IncidentAuditHistory(incidentHistory));
        handleClose();
      }
    } else {
      violationData.violationKey = uniqueID;
      dispatch(updateViolation(violationData, user));
      dispatch(IncidentAuditHistory(incidentHistory));
      // Get all victims from incident persons
      const allVictims = selectedIncidentCall.incidentPersons.filter(person =>
        person?.involTagsData?.some(tag => tag.includes("VICTIM"))
      );

      // Update each victim's violation array
      allVictims.forEach(victimPerson => {
        const isSelected = selectedVictimPersonIds.has(victimPerson.PersonKey);
        const currentViolations = victimPerson.victimViolation || [];

        const updatedViolations = isSelected
          ? currentViolations.some(v => v.data.violationKey === editData.violationKey)
            ? currentViolations // If violation already exists, keep as is
            : [...currentViolations, { data: violationData }] // Add violation
          : currentViolations.filter(
            violation => violation.data.violationKey !== editData.violationKey
          ); // Remove violation

        if (JSON.stringify(currentViolations) !== JSON.stringify(updatedViolations)) {
          const updatedPerson = {
            ...victimPerson,
            victimViolation: updatedViolations,
            editFlag: true,
            code: props.code,
            incidentId: selectedIncidentCall._id
          };

          // Create audit history
          const personIncidentHistory = {
            victimViolation: {
              oldValue: currentViolations,
              newValue: updatedViolations
            }
          };

          const personHistoryToAdd = {
            fieldChanged: "victimViolation",
            oldValues: currentViolations,
            modifiedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
          };

          // Dispatch update action for person
          dispatch(createIncidentPerson(
            null,
            updatedPerson,
            user,
            personHistoryToAdd,
            victimPerson?.ResidenceAddress,
            true,
            {},
            personIncidentHistory,
            updatedPerson
          ));
        }
      });

      handleClose();
    }
  };

  const KeyEnterPress = () => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && (event.key === 'Enter' || event.code === 'NumpadEnter')) {
        let x = document.getElementById('saveViolation')
        x.click()
      }
      else if (event.code === 'Enter') {
        event.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  };

  useEffect(() => {
    setLoading(isloadingvalue)
  }, [isloadingvalue]);

  useEffect(() => {
    if (editData && selectedIncidentCall?.incidentPersons) {
      const initialSelected = new Set(
        selectedIncidentCall.incidentPersons
          .filter(person =>
            person.victimViolation?.some(v => v.data.violationKey === editData.violationKey)
          )
          .map(person => person.PersonKey)
      );
      setSelectedVictimPersonIds(initialSelected);
    }
  }, [editData, selectedIncidentCall]);

  const handleOnSearch = async (string) => {
    try {
      const response = await axios.get(
        `incident/api/incidentViolation/violationSearchList/${string}/${agencyState.state}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Cookies.get("jwt_access_token")}`,
          },
        }
      );
      const decryptedData = JSON.parse(decrypt(response.data));
      const formattedItems = formatViolationSearchData(decryptedData, violationMappingJson);
      setItems(formattedItems);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleOnHover = (result) => {
    console.log(result);
  };

  const handleOnSelect = async (item) => {
    debugger;
    try {
      if (!isEmptyOrNull(item.nibrs.toString())) {
        const response = await axios.get(
          `incident/api/incidentViolation/getNibrsByCode/${item.nibrs}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${Cookies.get("jwt_access_token")}`,
            },
          }
        );
        const decryptedData = JSON.parse(decrypt(response.data));
        if (decryptedData.length > 0) {
          setNibrsData(decryptedData);
        }
      }
    } catch (error) {
      setNibrsData([])
    }


    if (!isMultipleNIBRS(item.nibrs)) {
      setNibrsSelected(item.nibrs)
    }

    setViolationIdValue(item.id);
    setSelectedItem(item.fields);
    if (item.misdOrFelony !== undefined) {
      if (item.misdOrFelony === "F") {
        const value = misdFelonyOptions.find(x => x.name === "Felony");
        setmisdOrFelony(value);
      } else if (item.misdOrFelony === "M") {
        const value = misdFelonyOptions.find(x => x.name === "Misdemeanor");
        setmisdOrFelony(value);
      } else {
        const value = misdFelonyOptions.find(x => x.name === "Other");
        setmisdOrFelony(value);
      }
    } else {
      const value = misdFelonyOptions.find(x => x.name === "Other");
      setmisdOrFelony(value);
    }
    setNumOfPremAndMethodOfEntryValidationList({
      nibrs: item.nibrs,
      title: item.title,
      locationType: selectedIncidentCall.locationType
    })
  };

  const handleOnClear = () => {
    setSelectedItem(null);
  };

  const handleOnFocus = () => {
  };

  const handleCheckBoxChange = (code) => {
    setNibrsSelected(code);
  };

  const nibrsDisplayEditMode = (data) => {
    const cellStyle = { border: "1px solid black", padding: "8px", textAlign: "left" };
    if (data !== undefined) {
      return (
        <table className="ml-8" style={{ border: "1px solid black", borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={cellStyle}>CODE</th>
              <th style={cellStyle}>TITLE</th>
              <th style={cellStyle}>DESCRIPTION</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={cellStyle}>{data?.nibrs}</td>
              <td style={cellStyle}>{data?.nibrsTitle}</td>
              <td style={cellStyle}>{data?.nibrsDescription}</td>
            </tr>
          </tbody>
        </table>
      );
    }
  };

  const nibrsTable = (data) => {
    const headers = Object.keys(data[0]);
    const showCheckboxColumn = data.length > 1;

    return (
      <table className="ml-8" style={{ border: "1px solid black", borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                style={{ border: "1px solid black", padding: "8px", textAlign: "left" }}
              >
                {header.toUpperCase()}
              </th>
            ))}
            {showCheckboxColumn && (
              <th style={{ border: "1px solid black", padding: "8px", textAlign: "left" }}>
                Select
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row._id}>
              {headers.map((header) => (
                <td
                  key={header}
                  style={{ border: "1px solid black", padding: "8px" }}
                >
                  {header === "_id" ? row[header].toString() : row[header]}
                </td>
              ))}
              {showCheckboxColumn && (
                <td style={{ border: "1px solid black", padding: "8px", textAlign: "center" }}>
                  {/* <input type="checkbox" /> */}
                  <Checkbox
                    id={index}
                    checked={nibrsSelected === (row.code || index)}
                    onClick={() => handleCheckBoxChange(row.code || index)}
                    inputProps={{ 'aria-label': 'controlled' }}
                  />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const formatResult = (item) => <IncidentViolationSearchResultDisplay item={item} />;

  const handleWeapon1CallBack = (event, value) => {
    setWeapon1(value);

    if (!value || value.name === "None") {
      setDisableWeapon2(true);
      setDisableWeapon3(true);
      setWeapon2(null);
      setWeapon3(null);
      setAutomaticWeapon1(false);
      setAutomaticWeapon2(false);
      setAutomaticWeapon3(false);
    } else {
      setDisableWeapon2(false);
      setDisableWeapon3(true);
      setWeapon2(null);
      setWeapon3(null);
    }
  };

  const handleWeapon2CallBack = (event, value) => {
    setWeapon2(value);

    if (!value || value.name === "None") {
      setDisableWeapon3(true);
      setWeapon3(null);
      setAutomaticWeapon2(false);
      setAutomaticWeapon3(false);
    } else {
      setDisableWeapon3(false);
      setWeapon3(null);
    }
  };

  const handleWeapon3CallBack = (event, value) => {
    setWeapon3(value);
  };

  const checkDuplicateBiasMotivation = (value, currentIndex) => {
    if (!value?.code) return false;
    if (biasMotivation1?.code === '88') {
      return false; // Skip duplicate check if first bias is '88'
    }
    const biasMotivations = [biasMotivation1, biasMotivation2, biasMotivation3, biasMotivation4, biasMotivation5];
    return biasMotivations.some((bm, index) =>
      index !== currentIndex && bm?.code === value.code
    );
  };

  const handleBiasMotivation1CallBack = (event, value) => {
    if (editData != null || editData != undefined && editData?.biasMotivation?.length > 0) {
      setBiasMotivation1(value);
      if(value && value?.description !== "None") { 
        setDisableBiasMotivation2(false);
      }
      if (!checkDuplicateBiasMotivation(value, 0)) {
        setBiasMotivation1(value);
  
        if (!value || value.description === "None") {
          // Disable all subsequent bias motivation fields and reset their values
          setDisableBiasMotivation2(true);
          setDisableBiasMotivation3(true);
          setDisableBiasMotivation4(true);
          setDisableBiasMotivation5(true);
          setBiasMotivation2(null);
          setBiasMotivation3(null);
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        } else {
          // Enable only the next bias motivation field
          setDisableBiasMotivation2(false);
          setDisableBiasMotivation3(true);
          setDisableBiasMotivation4(true);
          setDisableBiasMotivation5(true);
          // Reset subsequent fields when selecting a new value
          setBiasMotivation3(null);
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        }
      }
      else {
        dispatch(showMessage({
          message: "This bias motivation is already selected!",
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }))
      }
      return;
    }
    if (!checkDuplicateBiasMotivation(value, 0)) {
      setBiasMotivation1(value);

      if (!value || value.description === "None") {
        // Disable all subsequent bias motivation fields and reset their values
        setDisableBiasMotivation2(true);
        setDisableBiasMotivation3(true);
        setDisableBiasMotivation4(true);
        setDisableBiasMotivation5(true);
        setBiasMotivation2(null);
        setBiasMotivation3(null);
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      } else {
        // Enable only the next bias motivation field
        setDisableBiasMotivation2(false);
        setDisableBiasMotivation3(true);
        setDisableBiasMotivation4(true);
        setDisableBiasMotivation5(true);
        // Reset subsequent fields when selecting a new value
        setBiasMotivation3(null);
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      }
    }
    else {
      dispatch(showMessage({
        message: "This bias motivation is already selected!",
        autoHideDuration: 5000,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning'
      }))
    }
  };

  const handleBiasMotivation2CallBack = (event, value) => {
    if (editData != null && editData != undefined && editData?.biasMotivation?.length > 1) {
      setBiasMotivation2(value);
      setDisableBiasMotivation3(false);
      if (!checkDuplicateBiasMotivation(value, 1)) {
        setBiasMotivation2(value);
        if (!value || value.description === "None") {
          // Disable all subsequent bias motivation fields and reset their values
          setDisableBiasMotivation3(true);
          setDisableBiasMotivation4(true);
          setDisableBiasMotivation5(true);
          setBiasMotivation3(null);
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        } else {
          // Enable only the next bias motivation field
          setDisableBiasMotivation3(false);
          setDisableBiasMotivation4(true);
          setDisableBiasMotivation5(true);
          // Reset subsequent fields when selecting a new value
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        }
      }
      else {
        setBiasMotivation2(null);
        dispatch(showMessage({
          message: "This bias motivation is already selected!",
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }))
      }
      return;
    }
    if (!checkDuplicateBiasMotivation(value, 1)) {
      setBiasMotivation2(value);
      if (!value || value.description === "None") {
        // Disable all subsequent bias motivation fields and reset their values
        setDisableBiasMotivation3(true);
        setDisableBiasMotivation4(true);
        setDisableBiasMotivation5(true);
        setBiasMotivation3(null);
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      } else {
        // Enable only the next bias motivation field
        setDisableBiasMotivation3(false);
        setDisableBiasMotivation4(true);
        setDisableBiasMotivation5(true);
        // Reset subsequent fields when selecting a new value
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      }
    }
    else {
      setBiasMotivation2(null);
      dispatch(showMessage({
        message: "This bias motivation is already selected!",
        autoHideDuration: 5000,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning'
      }))
    }
  };

  const handleBiasMotivation3CallBack = (event, value) => {
    if (editData != null || editData != undefined && editData?.biasMotivation?.length > 2) {
      setBiasMotivation3(value);
      setDisableBiasMotivation4(false);
      if (!checkDuplicateBiasMotivation(value, 2)) {
        setBiasMotivation3(value);
  
        if (!value || value.description === "None") {
          // Disable all subsequent bias motivation fields and reset their values
          setDisableBiasMotivation4(true);
          setDisableBiasMotivation5(true);
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        } else {
          // Enable only the next bias motivation field
          setDisableBiasMotivation4(false);
          setDisableBiasMotivation5(true);
          // Reset subsequent fields when selecting a new value
          setBiasMotivation4(null);
          setBiasMotivation5(null);
        }
      }
      else {
        setBiasMotivation3(null);
        dispatch(showMessage({
          message: "This bias motivation is already selected!",
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }))
      }
      return;
    }
    if (!checkDuplicateBiasMotivation(value, 2)) {
      setBiasMotivation3(value);

      if (!value || value.description === "None") {
        // Disable all subsequent bias motivation fields and reset their values
        setDisableBiasMotivation4(true);
        setDisableBiasMotivation5(true);
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      } else {
        // Enable only the next bias motivation field
        setDisableBiasMotivation4(false);
        setDisableBiasMotivation5(true);
        // Reset subsequent fields when selecting a new value
        setBiasMotivation4(null);
        setBiasMotivation5(null);
      }
    }
    else {
      setBiasMotivation3(null);
      dispatch(showMessage({
        message: "This bias motivation is already selected!",
        autoHideDuration: 5000,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning'
      }))
    }
  };

  const handleBiasMotivation4CallBack = (event, value) => {
    if (editData != null || editData != undefined && editData?.biasMotivation?.length > 3) {
      setBiasMotivation4(value);
      setDisableBiasMotivation5(false);
      if (!checkDuplicateBiasMotivation(value, 3)) {
        setBiasMotivation4(value);
  
        if (!value || value.description === "None") {
          // Disable all subsequent bias motivation fields and reset their values
          setDisableBiasMotivation5(true);
          setBiasMotivation5(null);
        } else {
          // Enable only the next bias motivation field
          setDisableBiasMotivation5(false);
          // Reset subsequent fields when selecting a new value
          setBiasMotivation5(null);
        }
      }
      else {
        setBiasMotivation4(null);
        dispatch(showMessage({
          message: "This bias motivation is already selected!",
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }))
      }
      return;
    }
    if (!checkDuplicateBiasMotivation(value, 3)) {
      setBiasMotivation4(value);

      if (!value || value.description === "None") {
        // Disable all subsequent bias motivation fields and reset their values
        setDisableBiasMotivation5(true);
        setBiasMotivation5(null);
      } else {
        // Enable only the next bias motivation field
        setDisableBiasMotivation5(false);
        // Reset subsequent fields when selecting a new value
        setBiasMotivation5(null);
      }
    }
    else {
      setBiasMotivation4(null);
      dispatch(showMessage({
        message: "This bias motivation is already selected!",
        autoHideDuration: 5000,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning'
      }))
    }
  };

  const handleBiasMotivation5CallBack = (event, value) => {
    if (editData != null || editData != undefined && editData?.biasMotivation?.length > 4) {
      setBiasMotivation5(value);
      if (!checkDuplicateBiasMotivation(value, 4)) {
        setBiasMotivation5(value);
      }
      else {
        setBiasMotivation5(null);
        dispatch(showMessage({
          message: "This bias motivation is already selected!",
          autoHideDuration: 5000,
          anchorOrigin: {
            vertical: 'top',
            horizontal: 'right'
          },
          variant: 'warning'
        }))
      }
      return;
    }
    if (!checkDuplicateBiasMotivation(value, 4)) {
      setBiasMotivation5(value);
    }
    else {
      setBiasMotivation5(null);
      dispatch(showMessage({
        message: "This bias motivation is already selected!",
        autoHideDuration: 5000,
        anchorOrigin: {
          vertical: 'top',
          horizontal: 'right'
        },
        variant: 'warning'
      }))
    }
  };

  const handleMisdFelonyClose = () => {
    setMisdFelonyOpen(false);
  }

  const handleMisdFelonyOpen = () => {
    setMisdFelonyOpen(true);
  }

  const handleMethodOfEntryOpen = () => {
    setMethodOfEntryOpen(true);
  }

  const handleMethodOfEntryClose = () => {
    setMethodOfEntryOpen(false);
  }

  const handleAttemptCompleteClose = () => {
    setAttemptCompleteOpen(false);
  }

  const handleAttemptCompleteOpen = () => {
    setAttemptCompleteOpen(true);
  }

  const handleDrugsChange = (event) => {
    setDrugs(event.target.checked)
  }

  const handleAlcoholChange = (event) => {
    setAlcohol(event.target.checked)
  }
  const handleComputerChange = (event) => {
    setComputer(event.target.checked)
  }

  const handleCargoTheftChange = (event) => {
    setCargoTheft(event.target.checked)
  }

  const handleToggle = (victimPerson) => {
    const key = victimPerson.PersonKey;
    setSelectedVictimPersonIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  return (
    <div>
      {loading && < CircularProgressLoader loading={loading} />}
      <Dialog
        fullWidth={true}
        maxWidth={buttonType === "Update" ? "xl" : "xl"}
        open={open}
        // sx={{
        //   '& .MuiDialog-root': {
        //     zIndex: 1200
        //   },
        //   '& .MuiDialog-paper': {
        //     position: 'relative',
        //     zIndex: 1200
        //   },
        //   '& .MuiBackdrop-root': {
        //     zIndex: 1199
        //   }
        // }}
        aria-labelledby="responsive-dialog-title"
        onKeyPress={KeyEnterPress}
      >
        <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
          <div>
            {dialogtitle} {t("incidentViolation")}
          </div>
          <div>
            <IconButton onClick={handleClose} aria-label="show more">
              <Icon>close</Icon>
            </IconButton>
          </div>
        </DialogTitle>
        <form
          id="IncidentViolation"
          onSubmit={handleSubmit(onSubmit)}
          autoSave={false}
          autoComplete={false}
        >
          <DialogContent dividers style={{ height: buttonType === "Update" ? '750px' : '750px' }}>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Grid container spacing={1} className="mb-10">
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-4" >
                    <div ref={inputRef}>
                      <ReactSearchAutocomplete
                        items={items}
                        onSearch={handleOnSearch}
                        inputDebounce={200}
                        onClear={handleOnClear}
                        onHover={handleOnHover}
                        onSelect={handleOnSelect}
                        onFocus={handleOnFocus}
                        autoFocus={true}
                        maxResults={100}
                        fuseOptions={{ keys: ["nibrs", "name", "statute"] }} // Search by both fields
                        resultStringKeyName="name" // Show `name` in results
                        formatResult={formatResult}
                        styling={{
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                          backgroundColor: navbarTheme.palette.mode === 'light' ? 'white' : 'black',
                          boxShadow: "none",
                          hoverBackgroundColor: navbarTheme.palette.secondary.main,
                          color: navbarTheme.palette.mode === 'light' ? 'black' : 'white',
                          fontSize: "15px",
                          iconColor: "grey",
                          lineColor: "grey",
                          placeholderColor: navbarTheme.palette.primary.light,
                          clearIconMargin: "3px 8px 0 0",
                          zIndex: 4,
                          cursor: 'text',
                        }}
                      />
                    </div>
                  </Grid>
                  {selectedItem !== null &&
                    <>
                      <div style={{ padding: "10px" }}>
                        {Object.entries(selectedItem).map(([key, value]) => (
                          <div key={key} style={{ marginBottom: "10px" }}>
                            <span style={{ fontWeight: "bold", marginRight: "5px" }}
                              className="callCaller">{key}:</span>
                            <span>{value}</span>
                          </div>
                        ))}
                      </div>

                      <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          {nibrsData !== null && nibrsData.length > 0 ? nibrsTable(nibrsData) : (editData !== null && editData !== undefined) ? nibrsDisplayEditMode(editData) : ""}
                        </Grid>
                      </Grid>
                    </>
                  }
                </Grid>


                {(selectedItem !== null) &&
                  <Grid container spacing={1} className="mt-8 mb-10">
                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                      <Controller
                        name="Counts"
                        control={control}
                        defaultValue={1} // Default value as a number
                        rules={{
                          required: true,
                          min: 1,
                          max: 999999,
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            className="w-full"
                            type="number"
                            label={t("counts")}
                            variant="outlined"
                            InputProps={{
                              inputProps: {
                                min: 1, // Prevent values less than 1
                                max: 999999, // Limit to 6 digits
                              },
                            }}
                            onChange={(e) => {
                              let value = e.target.value.slice(0, 6)
                              value = value ? Math.min(parseInt(value, 10)) : 1; // Convert to number, enforce max
                              field.onChange(value);
                            }}
                            value={field.value || ""}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>

                      <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_MisdFelony" />} onReset={() => { }}>
                        <div >
                          <CommonAutoComplete
                            parentCallback={onChangemisdOrFelony}
                            options={misdFelonyOptions || []}
                            value={misdOrFelony}
                            fieldName={t("misdFelony")}
                            optionLabel={"name"}
                            onKeyDown={handleKeyDown}
                            open={misdFelonyOpen}
                            onClose={handleMisdFelonyClose}
                            onOpen={handleMisdFelonyOpen}
                            disabled={misdOrFelony === "Other" ? false : true}
                          />
                        </div>
                      </ErrorBoundary>

                    </Grid>
                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>

                      <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_MisdFelony" />} onReset={() => { }}>
                        <div ref={attemptCompleteRef}>
                          <CommonAutoComplete
                            parentCallback={onChangeattemtedOrCompleted}
                            options={AttemptCompleteOption || []}
                            value={attemtedOrCompleted}
                            fieldName={t("attemptedCompleted")}
                            optionLabel={"name"}
                            onKeyDown={handleKeyDown}
                            open={attemptCompleteOpen}
                            onClose={handleAttemptCompleteClose}
                            onOpen={handleAttemptCompleteOpen}
                          />
                        </div>
                      </ErrorBoundary>

                    </Grid>

                  </Grid>
                }
                {selectedItem !== null &&
                  <>
                    {/* Bias Motivation 
                    The first Bias/Motivation box should default to None.
                    Do not allow the user to enter duplicate Bias codes -each one must be different from the previous ones if entered.
                    */}
                    < Box component="fieldset" sx={{ border: '1px solid #ccc', paddingLeft: 8, padding: 2, borderRadius: '5px', marginBottom: 2 }}>
                      <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("biasMotivation")}</legend>
                      <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={2.5} lg={2.5} xl={2.5}>
                          <BiasMotivationComponent handleCallBack={handleBiasMotivation1CallBack} biasList={biasMotivations} value={biasMotivation1}></BiasMotivationComponent>
                        </Grid>
                        <Grid item xs={12} sm={12} md={2.5} lg={2.5} xl={2.5}>
                          <div ref={biasMotivation2Ref}>
                            <BiasMotivationComponent disabled={disableBiasMotivation2} handleCallBack={handleBiasMotivation2CallBack} biasList={biasMotivations} value={biasMotivation2}></BiasMotivationComponent>
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={12} md={2.5} lg={2.5} xl={2.5}>
                          <div ref={biasMotivation3Ref}>
                            <BiasMotivationComponent disabled={disableBiasMotivation3} handleCallBack={handleBiasMotivation3CallBack} biasList={biasMotivations} value={biasMotivation3}></BiasMotivationComponent>
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={12} md={2.5} lg={2.5} xl={2.5}>
                          <div ref={biasMotivation4Ref}>
                            <BiasMotivationComponent disabled={disableBiasMotivation4} handleCallBack={handleBiasMotivation4CallBack} biasList={biasMotivations} value={biasMotivation4}></BiasMotivationComponent>
                          </div>
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                          <div ref={biasMotivation5Ref}>
                            <BiasMotivationComponent disabled={disableBiasMotivation5} handleCallBack={handleBiasMotivation5CallBack} biasList={biasMotivations} value={biasMotivation5}></BiasMotivationComponent>
                          </div>
                        </Grid>
                      </Grid>
                    </Box>
                    {/* WeaponTypes */}
                    <Box component="fieldset" sx={{ border: '1px solid #ccc', paddingLeft: 8, padding: 2, borderRadius: '5px', marginBottom: 2 }}>
                      <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("weaponType")}</legend>
                      <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          <WeaponType handleCallBack={handleWeapon1CallBack} weaponList={weaponTypes} value={weapon1}></WeaponType>
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          <WeaponType disabled={disableWeapon2} handleCallBack={handleWeapon2CallBack} weaponList={weaponTypes} value={weapon2}></WeaponType>
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          <WeaponType disabled={disableWeapon3} handleCallBack={handleWeapon3CallBack} weaponList={weaponTypes} value={weapon3}></WeaponType>
                        </Grid>
                      </Grid>
                      <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          {weapon1 !== null && weapon1.automatic !== null &&
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={automaticWeapon1}
                                  onChange={() => setAutomaticWeapon1(!automaticWeapon1)}
                                />
                              }
                              label={t("automatic")}
                            />
                          }
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          {weapon2 !== null && weapon2.automatic !== null &&
                            <FormControlLabel
                              disabled={disableWeapon2}
                              control={
                                <Checkbox
                                  checked={automaticWeapon2}
                                  onChange={() => setAutomaticWeapon2(!automaticWeapon2)}
                                />
                              }
                              label={t("automatic")}
                            />
                          }
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                          {weapon3 !== null && weapon3.automatic !== null &&
                            <FormControlLabel
                              disabled={disableWeapon3}
                              control={
                                <Checkbox
                                  checked={automaticWeapon3}
                                  onChange={() => setAutomaticWeapon3(!automaticWeapon3)}
                                />
                              }
                              label={t("automatic")}
                            />
                          }
                        </Grid>
                      </Grid>
                    </Box>
                    {/* Criminal Activity */}
                    <Grid container spacing={1} className="mb-8">
                      <Grid item xs={12}>
                        <Box component="fieldset" sx={{ border: '1px solid #ccc', paddingLeft: 8, padding: 2, borderRadius: '5px', marginBottom: 2 }}>
                          <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("criminalActivity")}</legend>
                          <Grid container spacing={1} style={{ paddingLeft: 8, paddingBottom: 16 }}>
                            {criminalActivities && criminalActivities.length > 0 &&
                              criminalActivities.map((ele, index) => (
                                <Grid item xs={12} sm={6} md={4} key={index}>
                                  <FormControlLabel
                                    control={
                                      <Checkbox
                                        checked={selectedCriminalActivities.includes(ele.description)}
                                        onChange={() => handleCriminalActivitiesChange(ele.description)}
                                      />
                                    }
                                    label={t(ele.description)}
                                  />
                                </Grid>
                              ))}
                          </Grid>
                        </Box>
                      </Grid>
                    </Grid>

                    <Grid container spacing={1} className="mb-8">
                      <FormTextField name="MO" label={t("MO (Modus Operandi)")} multiline={true} control={control}
                        gridProps={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }} />

                      {/* ......It only applies if an offense/Violation with one of the following NIBRS categories is entered. 
                      120, 210, 220, 23D, 23F, 23H, 240, 26A, 26B, 26C, 26E, 26F, 26G, 270, 510*/}
                      {isValidNIBRSCode(nibrsSelected) &&
                        <Grid item xs={12} sm={2} md={2} >
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={cargoTheft}
                                onChange={handleCargoTheftChange}
                                name="CargoTheft"
                              />
                            }
                            label={t("cargoTheft")}
                          />
                        </Grid>
                      }
                    </Grid>

                    {/* Suspected of Using 
                      This is three checkboxes, to indicate if the suspect was using drugs, or alcohol, or used computer equipment
                      to commit the crime.  It can just be three checkboxes that say “Drugs”  “Alcohol” and “Computer” 
                    */}
                    <Grid container spacing={1} className="mb-8">
                      <Grid item xs={12}>
                        <Box
                          component="fieldset"
                          sx={{
                            border: "1px solid #ccc",
                            paddingLeft: 0,
                            padding: 2,
                            borderRadius: "5px",
                            marginBottom: 2,
                          }}
                        >
                          <legend style={{ fontSize: "1.3rem" }}>
                            {t("suspectedOfUsing")}
                          </legend>
                          <Grid container spacing={1} sx={{ marginLeft: 0, paddingBottom: 2 }}>
                            {[
                              { name: "drugs", label: t("drugs"), checked: drugs, onChange: handleDrugsChange },
                              { name: "alcohol", label: t("alcohol"), checked: alcohol, onChange: handleAlcoholChange },
                              { name: "computer", label: t("computer"), checked: computer, onChange: handleComputerChange },
                            ].map((item, index) => (
                              <Grid item xs={12} sm={1} md={1} key={index}>
                                <FormControlLabel
                                  control={<Checkbox checked={item.checked} onChange={item.onChange} name={item.name} />}
                                  label={item.label}
                                />
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      </Grid>
                    </Grid>

                    <Grid container spacing={1} className="mb-8">
                      {/* This only applies if the NIBRS category on the offense is 220 Burglary 
                      This indicates if the criminal used force (such as breaking a door or a window) or if they did not use force (such as walking into an open or unlocked door) 
                      */}
                      {methodOfEntryValidation(numOfPremAndMethodOfEntryValidationList) &&
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                          <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_MisdFelony" />} onReset={() => { }}>
                            <CommonAutoComplete
                              parentCallback={onChangeMethodOfEntry}
                              options={methodOfEntryOption || []}
                              value={methodOfEntry}
                              fieldName={t("methodOfEntry")}
                              optionLabel={"name"}
                              onKeyDown={handleKeyDown}
                              open={methodOfEntryOpen}
                              onClose={handleMethodOfEntryClose}
                              onOpen={handleMethodOfEntryOpen}
                            />
                          </ErrorBoundary>
                        </Grid>
                      }

                      {/* This only applies if the NIBRS category on the offense is 220 Burglary.
                          This only applies if the incident location type is 14 (Hotel/Motel/Etc) or 19 (Rental Storage Facility)
                          This is used to indicate how many hotel rooms or storage units the criminal broke into */}
                      {shouldIncludePremisesCount(numOfPremAndMethodOfEntryValidationList) &&
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                          <Controller
                            name="NumberOfPremises"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                className="w-full"
                                type="number"
                                label={t("numberOfPremises")}
                                variant="outlined"
                                InputProps={{
                                  inputProps: {
                                    min: 0, // Prevent values less than 1
                                    max: 99, // Limit to 6 digits
                                  },
                                }}
                                onChange={(e) => {
                                  let value = e.target.value.slice(0, 2)
                                  value = value ? Math.min(parseInt(value, 10)) : 1; // Convert to number, enforce max
                                  field.onChange(value);
                                }}
                                value={field.value || ""}
                              />
                            )}
                          />
                        </Grid>
                      }
                    </Grid>

                    {/* Victim Connected To Offense */}
                    {selectedIncidentCall &&
                      selectedIncidentCall.incidentPersons &&
                      selectedIncidentCall.incidentPersons.length > 0 &&
                      <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12}>
                          <Box
                            component="fieldset"
                            sx={{
                              border: "1px solid #ccc",
                              paddingLeft: 0,
                              padding: 2,
                              borderRadius: "5px",
                              marginBottom: 2,
                            }}
                          >
                            <legend style={{ fontSize: "1.3rem" }}>
                              {t("victimConnectedToOffense")}
                            </legend>
                            <Grid container spacing={1} style={{ paddingLeft: 8, paddingBottom: 16 }}>
                              <Grid item xs={12} sm={4} md={4}>
                                <Box>
                                  <span>
                                    {t("checkAllVictims")}
                                  </span>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={5} md={5}>
                                <Box sx={{ border: "1px solid #ccc", borderRadius: "4px", padding: 2 }}>
                                  <List dense
                                    sx={{
                                      maxHeight: 200,
                                      overflow: "auto",
                                      "&::-webkit-scrollbar": {
                                        width: "8px",
                                      },
                                      "&::-webkit-scrollbar-track": {
                                        background: "#f1f1f1",
                                        borderRadius: "4px",
                                      },
                                      "&::-webkit-scrollbar-thumb": {
                                        background: "#888",
                                        borderRadius: "4px",
                                      },
                                      "&::-webkit-scrollbar-thumb:hover": {
                                        background: "#555",
                                      },
                                    }}>
                                    {selectedIncidentCall?.incidentPersons
                                      ?.filter(element =>
                                        element?.involTagsData?.some(tag => tag.includes("VICTIM"))
                                      )
                                      .map((element) => {
                                        const label = `${element.FirstName} ${element.LastName}`;
                                        const isChecked = selectedVictimPersonIds.has(element.PersonKey);

                                        return (
                                          <ListItem
                                            key={element.PersonKey}
                                            onClick={() => handleToggle(element)}
                                            sx={{
                                              mb: 0.5,
                                              borderRadius: 1,
                                              "&:hover": {
                                                bgcolor: "#f0f0f0",
                                              },
                                            }}
                                          >
                                            <ListItemIcon>
                                              <Checkbox
                                                style={{ marginLeft: '10px' }}
                                                edge="start"
                                                checked={isChecked}
                                                value={element.PersonKey}
                                                tabIndex={-1}
                                                disableRipple
                                              />
                                            </ListItemIcon>
                                            <ListItemText
                                              primary={label}
                                            />
                                          </ListItem>
                                        );
                                      })
                                    }
                                  </List>
                                </Box>
                              </Grid>
                            </Grid>
                          </Box>
                        </Grid>
                      </Grid>
                    }
                  </>
                }
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button
              id="saveViolation"
              type="submit"
              color="primary"
              autoFocus
              variant="contained"
              style={isSaveButtonFocused ? highlightStyle : {}}
              onFocus={() => setIsSaveButtonFocused(true)}
              onBlur={() => setIsSaveButtonFocused(false)}
            >
              {t(buttonType.toLowerCase())}
            </Button>
            <Button
              autoFocus
              onClick={handleClose}
              color="primary"
              variant="contained"
              style={isCloseButtonFocused ? highlightStyle : {}}
              onFocus={() => setIsCloseButtonFocused(true)}
              onBlur={() => setIsCloseButtonFocused(false)}
            >
              {t("cancel")}
            </Button>
          </DialogActions>
        </form>
      </Dialog >
    </div >
  );
});

export default AddIncidentVioaltion;
