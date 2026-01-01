import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Autocomplete, TextField } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import FormControl from '@mui/material/FormControl';
import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import './dialogStyle.css'
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { AddAssociatedPerson, clearPersonDetails, clearSearchDataTable, GetAddressCodeList, GetArrestCodeList, GetAssociatedPersonCodeList, GetIndividualCodeList, GetPersonAlerts } from "../store/personSlice";
import Tooltip from "@mui/material/Tooltip";
import Typography from '@mui/material/Typography';
import CropFreeIcon from '@mui/icons-material/CropFree';
import DrivingLicenses from "src/app/main/SharedComponents/DrivingLicenses/DrivingLicenses";
import SearchComponent from "src/app/main/SharedComponents/SearchComponent/SearchComponent";
import { makeStyles } from '@mui/styles';
import FuseLoading from "@fuse/core/FuseLoading";
import { Backdrop } from "@mui/material";
import CommonAutoComplete, { handleKeyDown } from "../SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { isEmptyOrNull } from "../utils/utils";
import moment from "moment";
import PersonAlerts from "src/app/main/Dailog/PersonAlerts";

const useStyles = makeStyles((theme) => ({
  backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}))

let ArrestedStatusFlag = false
const AddPersonDialog = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const dispatch = useDispatch();
  const [open, setOpen] = React.useState(false);

  const user = useSelector(({ auth }) => auth.user);
  const ndxData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData);
  const ageTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ageTypes);
  const dropdownTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.dropdownTypes);
  const stateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.masterAddress.stateList);

  const handleClickOpen1 = () => {
    setOpen(true);
  };

  const drivingLicenseRef = useRef(null);
  const personAlertsRef = useRef(null);

  const handleClose = () => {
    dispatch(clearPersonDetails());
    setOpen(false);
  };

  const formRef = useRef(null);
  useImperativeHandle(ref, () => ({
    handleClickOpenPersonDialog() {
      dispatch(GetArrestCodeList())
      dispatch(GetAddressCodeList())
      dispatch(GetIndividualCodeList())
      dispatch(GetAssociatedPersonCodeList())
      dispatch(clearSearchDataTable());
      dispatch(clearPersonDetails());
      ClearAll();
      handleClickOpen1();
    },
  }));

  const AddressTypeData = [
    { id: 0, type: "Home" },
    { id: 1, type: "Work" },
    { id: 8, type: "Dispatch Arrest Location" },
  ]

  const PhoneType = [
    { phoneType: "Home", phoneTypeId: 1 },
    { phoneType: "Work", phoneTypeId: 2 },
    { phoneType: "Other", phoneTypeId: 3 },
    { phoneType: "Business", phoneTypeId: 4 },
    { phoneType: "PersonalCell", phoneTypeId: 5 },
    { phoneType: "WorkCell", phoneTypeId: 6 },
  ]

  const MaritalStatusList = [
    { Name: "Unknown", Id: 0 },
    { Name: "NeverMarried", Id: 1 },
    { Name: "Married", Id: 2 },
    { Name: "Divorced", Id: 3 },
    { Name: "Widowed", Id: 4 },
    { Name: "Separated", Id: 5 },
  ]

  const YesNoOptions = [
    { Id: "Y", Name: "Yes" },
    { Id: "N", Name: "No" },
    { Id: "U", Name: "Unknown" }
  ];

  const classes = useStyles(props);
  const [nationalityTypeId, setNationalityTypeId] = React.useState(null);
  const [callArrestID, setCallArrestID] = React.useState("");
  const [individualTypeID, setIndividualTypeID] = React.useState(null);
  const [arrestID, setArrestID] = React.useState("");
  const [associationTypeID, setAssociationTypeID] = React.useState(null);
  const [driverCategoryID, setDriverCategory] = React.useState(null);
  const [probableCauseID, setPropbableCause] = React.useState(null);
  const [individualTitle, setIndividualTitle] = React.useState(null);
  const [sexValue, setSex] = React.useState(null);
  const [individualRace, setIndividualRace] = React.useState(null);
  const [individualEthnicity, setindividualEthnicity] = React.useState(null);
  const [legalAlien, SetlegalAlien] = React.useState(null);
  const [phoneType, SetPhoneType] = React.useState(null);
  const [residentStatus, SetResidentStatus] = React.useState(null);
  const [immigDocTypeID, setImmigDocTypeID] = React.useState(null);
  const [immigDocNum, setImmigDocNum] = React.useState(null);
  const [ageType, setAgeType] = React.useState(null);
  const [individualID, setIndividualID] = React.useState(0);
  const [date, setDate] = React.useState(new Date());
  const [arrestDateTime, setArrestDateTime] = React.useState(new Date());
  const [maritalStatus, setMaritalStatus] = React.useState(null);
  const [USCitizenStatus, setUSCitizenStatus] = React.useState(YesNoOptions.find(x => x.Name === "Yes") || null);
  const [ArrestedStatus, setArrestedStatus] = React.useState(false);

  const [vehicleSearched, setVehicleSearched] = React.useState('Yes');
  const [dirPerson, setPersonDir] = React.useState(null);
  const [typePerson, setPersonType] = React.useState(null);
  const [postDirPerson, setPersonPostDir] = React.useState(null);
  const [statePerson, setPersonState] = React.useState(null);
  const [officerID, setOfficerID] = React.useState(null);
  const [arrestTypeID, setArrestTypeID] = React.useState(null);
  const [locationTypeID, setLocationTypeID] = React.useState(null);
  const [zoneID, setZoneID] = React.useState(null);
  const [dir, setDir] = React.useState(null);
  const [type, setType] = React.useState(null);
  const [postDir, setPostDir] = React.useState(null);
  const [state, setState] = React.useState(null);
  const [address, setAddress] = React.useState("Address");
  const [associatedPersonValue, setAssociatedPersonValue] = React.useState("associatedPerson");
  const [selectedTime, setSelectedTime] = React.useState(new Date());
  const [note, setNotes] = React.useState({});
  const individualNationalities = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.individualNationalities);
  const individualImmingDocs = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.individualImmingDocs);
  const individualTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.individualTypes);
  const individualAgeTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.individualAgeTypes);
  const associationTypesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.associationTypesList);
  const driverCategoryList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.driverCategoryList);
  const probableCauseList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.probableCauseList);
  const arrestTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestTypes);
  const arrestZoneList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestZoneList);
  const arrestOfficerList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestOfficerList);
  const arrestLocationTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestLocationTypes);
  const currentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
  // const currentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.currentCall);
  const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.isloading);
  const personDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.personDetails);
  const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);

  const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({ mode: "onChange", });

  const handleInfo = () => {
    const payload = {
      "firstname": personDetails.fName,
      "middlename": personDetails.mName,
      "lastname": personDetails.lName,
      "dob": personDetails.dob,
      "sex": personDetails.sex,
      "dlNumber": personDetails.dlNumber,
      "dlState": personDetails.dlState,
      "ssn": personDetails.ssn
    }
    dispatch(GetPersonAlerts(payload));
    personAlertsRef.current.openPersonAlerts();
  };

  const getDrivingLicenseData = (data) => {
    if (data.length > 0) {
      const mappedData = data.reduce((acc, element) => {
        acc[element.key] = element.value;
        return acc;
      }, {});

      setValue("FName", mappedData.firstNames || "");
      setValue("MName", mappedData.middleNames || "");
      setValue("LName", mappedData.familyName || "");
      setValue("Sex", mappedData.sex === "Male" || "");
      setValue("PersonZip", mappedData.zip || "");
      setValue("PersonCity", mappedData.city || "");
      setSex(getGender(mappedData.sex));
      setIndividualRace(getRace(mappedData.raceEthnicity) || "");
      setindividualEthnicity(getEthnicity(mappedData.raceEthnicity) || "");
      setPersonState(mappedData.state || null);
      setDate(formatDateFromString(mappedData.dateOfBirth) || new Date());
    }
  }

  const getGender = (value) => {
    switch (value) {
      case "Male":
        return "M";
      case "Female":
        return "F";
      case "Unknown":
        return "U";
      default:
        return "U";
    }
  }

  const getEthnicity = (value) => {
    switch (value) {
      case "U":
        return "U";
      case "H":
        return "H";
      case "N":
        return "N";
      default:
        return "U";
    }
  }

  const getRace = (value) => {
    switch (value) {
      case "U":
        return "U";
      case "W":
        return "W";
      case "B":
        return "B";
      case "I":
        return "I";
      case "A":
        return "A";
      case "P":
        return "P";
      default:
        return "U";
    }
  }

  const formatDateFromString = (dateString) => {
    if (dateString.length !== 8) {
      throw new Error('Date string must be in MMddyyyy format.');
    }
    // Parse the date string
    const month = parseInt(dateString.substring(0, 2));
    const day = parseInt(dateString.substring(2, 4));
    const year = parseInt(dateString.substring(4, 8));

    const date = new Date(`${month}/${day}/${year}`);
    return date;
  }

  const ClearAll = () => {
    setDriverCategory(null);
    setPropbableCause(null);
    setNationalityTypeId(null);
    setImmigDocTypeID(null);
    setImmigDocNum(null);
    setAgeType(null);
    setDate(new Date());
    setMaritalStatus(null);
    setArrestedStatus(false);
    ArrestedStatusFlag = false
    setValue("SSN", "");
    setValue("Title", "");
    setValue("FName", "");
    setValue("MName", "");
    setValue("LName", "");
    setValue("Suffix", "");
    setValue("Aliases", "");
    setValue("DLNumber", "");
    setValue("DLState", "");
    setValue("BirthCity", "");
    setValue("BirthState", "");
    setValue("AgeFrom", "");
    setValue("AgeTo", "");
    setValue("Race", "");
    setValue("Sex", "");
    setValue("Ethnicity", "");
    setValue("ArrestNotes", "");
    setValue("WarrantNumber", "");
    setCallArrestID("");
    setArrestID("");
    setAssociationTypeID(null);
    setUSCitizenStatus(YesNoOptions.find(x => x.Name === "Yes") || null);
    setIndividualTypeID(null);
    setArrestDateTime(new Date());
    setPersonDir(null);
    setPersonType(null);
    setPersonPostDir(null);
    setPersonState(null);
    setValue("PersonNumber", "");
    setValue("PersonStreet", "");
    setValue("PersonApt", "");
    setValue("PersonZip", "");
    setValue("PersonExt", "");
    setValue("PersonCity", "");
    setValue("WarrantNumber", "");
    setValue("Number", "");
    setValue("Street", "");
    setValue("Apt", "");
    setValue("Zip", "");
    setValue("Ext", "");
    setValue("City", "");
    setValue("email", "");
    setValue("Age", "");
    setValue("PhoneNumber", "");
    setNotes({});
    setOfficerID(null);
    setArrestTypeID(null);
    setLocationTypeID(null);
    setZoneID(null);
    setDir(null);
    setType(null);
    setPostDir(null);
    setState(null);
    setAddress("Address");
    setIndividualTitle(null)
    setSelectedTime(new Date());
    setSex(null);
    setIndividualRace(null);
    setindividualEthnicity(null);
    SetlegalAlien(null);
    SetPhoneType(null);
    SetResidentStatus(null);
    setIndividualID(0);
    setAssociatedPersonValue("");
    setValue("DrivingLicense", "");
    setValue("Extension", "");
  };

  useEffect(() => {
    if (personDetails !== null) {
      setIndividualID(personDetails.indivID != 0 ? personDetails.indivID : personDetails.ngMasterNameID);

      const maritalStatus = MaritalStatusList && MaritalStatusList.find(x => x.Id == personDetails.maritalStatus)
      setMaritalStatus(maritalStatus ?? null);

      const title = ndxData?.titles && ndxData?.titles?.find(x => x.Code == personDetails.title);
      setIndividualTitle(title ?? null);

      const ageType = ageTypes && ageTypes.find(x => x.Code == personDetails.ageType);
      setAgeType(ageType ?? null);

      setValue("SSN", personDetails.ssn);
      setValue("FName", personDetails.fName);
      setValue("MName", personDetails.mName);
      setValue("LName", personDetails.lName);
      setValue("Suffix", personDetails.suffix);
      setValue("Aliases", personDetails.aliases);
      setValue("DLNumber", personDetails.dlNumber);
      setValue("DLState", personDetails.dlState);
      setValue("BirthCity", personDetails.birthCity);
      setValue("BirthState", personDetails.birthState);
      setValue("AgeFrom", personDetails.ageFrom);
      setValue("AgeTo", personDetails.ageTo);
      setValue("Age", personDetails.Age);

      const sexValue = ndxData?.NDX_SEXCodeType && ndxData?.NDX_SEXCodeType?.find(x => x.Code === personDetails.sex);
      setSex(sexValue ?? null);

      const race = ndxData?.NDX_RACCodeType && ndxData?.NDX_RACCodeType?.find(x => x.Id == personDetails.race);
      setIndividualRace(race ?? null);

      const ethinicity = ndxData?.NDX_EthnicityCodeType && ndxData?.NDX_EthnicityCodeType?.find(x => x.Id == personDetails.ethnicity);
      setindividualEthnicity(ethinicity ?? null);

      const nationalityType = individualNationalities && individualNationalities.find(x => x.natTypeID == personDetails.natTypeID);
      setNationalityTypeId(nationalityType ?? null);

      const individualType = individualTypes && individualTypes.find(x => x.code == personDetails.individualType);
      setIndividualTypeID(individualType ?? null);

      const legalAlien = YesNoOptions.find(x => x.Id == personDetails.legalAlien);
      SetlegalAlien(legalAlien ?? null);

      const usCitizen = YesNoOptions.find(x => x.Id == personDetails.usCitizen);
      setUSCitizenStatus(usCitizen ?? null);

      const residentStatus = ndxData?.NDX_ResidentCodeType && ndxData?.NDX_ResidentCodeType.find(x => x.Code == personDetails.residentStatus);
      SetResidentStatus(residentStatus ?? null);

      setValue("email", personDetails.email);

      setImmigDocNum(personDetails.immigDocNum);

      const immigDocType = individualImmingDocs && individualImmingDocs.find(x => x.immigDocTypeID === personDetails.immigDocTypeID);
      setImmigDocTypeID(immigDocType ?? null);

      setPersonDir(null);
      setPersonType(null);
      setPersonPostDir(null);
      setPersonState(null);
      setValue("PersonNumber", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.streetNumber);
      setValue("PersonStreet", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.streetName);
      setValue("PersonApt", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.buildingName);
      setValue("PersonZip", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.zipCode);
      setValue("PersonExt", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.zipExt);
      setValue("PersonCity", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.city);
      // setValue("WarrantNumber", "");
      // setValue("Number", "");
      // setValue("Street", "");
      // setValue("Apt", "");
      // setValue("Zip", "");
      // setValue("Ext", "");
      // setValue("City", "");
      // setValue("Age", "");
      // setValue("PhoneNumber", "");
      // setNotes({});
      // setOfficerID("");
      // setArrestTypeID("");
      // setLocationTypeID("");
      // setZoneID("");
      // setDir(personDetails.indivHomeAddress === null ? "" : personDetails.indivHomeAddress.postDir);
      // setType("");
      // setPostDir("");
      // setState("");
      // setAddress("Address");
      // setIndividualTitle(null)
      setSelectedTime(new Date());

      if (Array.isArray(personDetails?.phoneNumbers) && personDetails?.phoneNumbers?.length > 0) {
        const phoneType = PhoneType && PhoneType.find(x => x.phoneTypeId == personDetails?.phoneNumbers[0].phoneType);
        SetPhoneType(phoneType ?? null);
        setValue("PhoneNumber", personDetails?.phoneNumbers[0].phoneNumber);
        setValue("Extension", personDetails?.phoneNumbers[0].ext);
      }

    }

  }, [personDetails])

  const handleChangeNationalityType = (value, newValue) => {
    if (newValue) {
      setNationalityTypeId(newValue);
    } else {
      setNationalityTypeId(null);
    }
  }

  const handleChangeIndividualType = (value, newValue) => {
    if (newValue) {
      setIndividualTypeID(newValue);
    } else {
      setIndividualTypeID(null);
    }
  }

  const handleChangeRace = (value, newValue) => {
    if (newValue) {
      setIndividualRace(newValue);
    } else {
      setIndividualRace(null);
    }
  }

  const handleChangeIndividualEthnicity = (value, newValue) => {
    if (newValue) {
      setindividualEthnicity(newValue);
    } else {
      setindividualEthnicity(null);
    }
  }

  const handleChangeAssociationType = (value, newValue) => {
    if (newValue) {
      setAssociationTypeID(newValue);
    } else {
      setAssociationTypeID(null);
    }
  }

  const handleChangeDriverCategory = (value, newValue) => {
    if (newValue) {
      setDriverCategory(newValue)
    } else {
      setDriverCategory(null)
    }
  }

  const handleChangePropbableCause = (value, newValue) => {
    if (newValue) {
      setPropbableCause(newValue);
    } else {
      setPropbableCause(null);
    }
  }

  const handleChangeImmigDocTypeID = (value, newValue) => {
    if (newValue) {
      setImmigDocTypeID(newValue);
    } else {
      setImmigDocTypeID(null);
    }
  }

  const handleChangeImmigDocNum = (value, newValue) => {
    if (newValue) {
      setImmigDocNum(newValue);
    } else {
      setImmigDocNum(null);
    }
  }

  const handleChangeAgeType = (value, newValue) => {
    if (newValue) {
      setAgeType(newValue);

      setValue("ageFrom", "");
      setValue("ageTo", "");
      setDate(null);
      setValue("Age", "");
    } else {
      setAgeType(null);
    }
  }

  const handleChangeSexType = (value, newValue) => {
    if (newValue) {
      setSex(newValue);
    } else {
      setSex(null)
    }
  }

  const handleIndividualTitle = (value, newValue) => {
    if (newValue) {
      setIndividualTitle(newValue);
    } else {
      setIndividualTitle(null);
    }
  }

  // const handledate = (event) => { 
  //   setDate(event); 
  // }
  const handledate = (newValue) => {
    // setValue("DateOfBirth", newValue);
    setDate(newValue);
    if (newValue && moment(newValue).isValid()) {
      const calculatedAge = Math.min(moment().diff(moment(newValue), "years"), 99).toString();
      setValue("Age", calculatedAge);
    } else {
      setValue("Age", null);
    }
  };

  const handleMaritalStatusChange = (value, newValue) => {
    if (newValue) {
      setMaritalStatus(newValue);
    } else {
      setMaritalStatus(null);
    }
  };

  const handleUSCitizenStatusChange = (event, newValue) => {
    if (newValue) {
      setUSCitizenStatus(newValue);
      // setValue('USCitizen', event);
    } else {
      setUSCitizenStatus(null);
    }
  };

  const handleChangeLegalAlien = (value, newValue) => {
    if (newValue) {
      SetlegalAlien(newValue);
    } else {
      SetlegalAlien(null);
    }
  };

  const handleChangePhonetype = (value, newValue) => {
    if (newValue) {
      SetPhoneType(newValue);
    } else {
      SetPhoneType(null);
    }
  };

  const handleChangeResidentStatus = (value, newValue) => {
    if (newValue) {
      SetResidentStatus(newValue);
    } else {
      SetResidentStatus(null);
    }
  };

  const handleChange = (event) => {
    ArrestedStatusFlag = event.target.checked
    setArrestedStatus(event.target.checked);
    setValue('Arrested', event.target.checked);
  };

  const handleChangeVehicleSearched = (event) => { setVehicleSearched(event.target.checked); };
  const onSubmit = (model) => {
    if (currentCall.callID !== undefined) {
      let individualDetails = {
        "indivID": individualID,
        "ssn": model.SSN !== undefined ? model.SSN : "",
        "title": isEmptyOrNull(individualTitle) ? null : individualTitle?.Code,
        "fName": model.FName !== undefined ? model.FName : "",
        "mName": model.MName !== undefined ? model.MName : "",
        "lName": model.LName !== undefined ? model.LName : "",
        "email": model.email !== undefined ? model.email : "",
        "suffix": model.Suffix !== undefined ? model.Suffix : "",
        "Age": model.Age !== undefined ? model.Age : "",
        "aliases": "",
        "dlNumber": model.DLNumber !== undefined ? model.DLNumber : "",
        "dlState": model.DLState !== undefined ? model.DLState : "",
        "birthCity": model.BirthCity !== undefined ? model.BirthCity : "",
        "birthState": model.BirthState !== undefined ? model.BirthState : "",
        "maritalStatus": isEmptyOrNull(maritalStatus) ? null : maritalStatus?.Id,
        "natTypeID": isEmptyOrNull(nationalityTypeId) ? null : nationalityTypeId?.natTypeID,
        "immigDocTypeID": isEmptyOrNull(immigDocTypeID) ? null : immigDocTypeID?.immigDocTypeID,
        "immigDocNum": "",
        "legalAlien": isEmptyOrNull(legalAlien) ? null : legalAlien?.Id,
        "usCitizen": isEmptyOrNull(USCitizenStatus) ? null : USCitizenStatus?.Id,
        "ageType": isEmptyOrNull(ageType) ? null : ageType?.Code,
        "dob": date,
        "ageFrom": model.AgeFrom !== undefined ? model.AgeFrom : "",
        "ageTo": model.AgeTo !== undefined ? model.AgeTo : "",
        "race": isEmptyOrNull(individualRace) ? null : individualRace?.Code,
        "sex": isEmptyOrNull(sexValue) ? null : sexValue?.Code,
        "ethnicity": isEmptyOrNull(individualEthnicity) ? null : individualEthnicity?.Code,
        "residentStatus": isEmptyOrNull(residentStatus) ? null : residentStatus?.Code,
        "IndivAddress": {
          "addressType": typePerson,
          "streetNumber": model.PersonNumber !== undefined ? model.PersonNumber : "",
          "dir": isEmptyOrNull(dirPerson) ? null : dirPerson?.Code,
          "streetName": model.PersonStreet !== undefined ? model.PersonStreet : "",
          "city": model.PersonCity !== undefined ? model.PersonCity : "",
          "state": isEmptyOrNull(statePerson) ? null : statePerson?.StateCode,
          "zipCode": model.PersonZip !== undefined ? model.PersonZip : "",
          "intersection": address,
          "locationID": 0,
          "apartmentNum": "A3",
          "streetType": model.PersonApt !== undefined ? model.PersonApt : "",
          "style": 0,
          "postDir": isEmptyOrNull(postDirPerson) ? null : postDirPerson?.Code,
          "apt": 0,
          "zipExt": model.PersonExt !== undefined ? model.PersonExt : "",
          "addressID": 0,
          "latitude": 0.0,
          "longitude": 0.0
        },
        "phoneNumbers": [
          {
            "phoneID": 0,
            "indivID": 0,
            "phoneType": isEmptyOrNull(phoneType) ? null : phoneType?.name,
            "phoneNumber": model.PhoneNumber !== undefined ? model.PhoneNumber : "",
            "ext": model.Ext !== undefined ? model.Ext : ""
          }

        ]
      }

      let ArrestAddress = {
        "addressType": isEmptyOrNull(type) ? null : type?.id,
        "streetNumber": model.Number !== undefined ? model.Number : "",
        "dir": dir,
        "streetName": model.Street !== undefined ? model.Street : "",
        "city": model.City !== undefined ? model.City : "",
        "state": state,
        "zipCode": model.Zip !== undefined ? model.Zip : "",
        "intersection": "",
        "locationID": 0,
        "apartmentNum": "",
        "streetType": "",
        "style": 0,
        "postDir": "",
        "apt": model.Apt !== undefined ? model.Apt : "",
        "zipExt": model.Ext !== undefined ? model.Ext : "",
        "addressID": 0,
        "latitude": 0.0,
        "longitude": 0.0
      }

      let data = {
        "callID": currentCall.callID,
        "callArrestID": ArrestedStatusFlag == true ? callArrestID : 0,
        "arrestID": ArrestedStatusFlag == true ? arrestID : 0,
        "arrestType": ArrestedStatusFlag == true ? isEmptyOrNull(arrestTypeID) ? null : arrestTypeID?.arrestTypeID : 0,
        "arrestDateTime": arrestDateTime,
        "arrestingOfficerID": ArrestedStatusFlag == true ? isEmptyOrNull(officerID) ? null : officerID?.officerID : 0,
        "locationTypeID": ArrestedStatusFlag == true ? isEmptyOrNull(locationTypeID) ? null : locationTypeID.locationTypeID : 25,
        "zoneID": ArrestedStatusFlag == true ? isEmptyOrNull(zoneID) ? null : zoneID.zoneID : 0,
        "warrantNumber": ArrestedStatusFlag == true ? model.WarrantNumber !== undefined ? model.WarrantNumber : "" : "",
        "arrestNotes": ArrestedStatusFlag == true ? note : "",
        "associationTypeID": ArrestedStatusFlag == true ? associationTypeID : "",
        "arrested": ArrestedStatusFlag == true ? ArrestedStatusFlag : 0,
        "CategoryID": ArrestedStatusFlag == true ? driverCategoryID : 0,
        "ProbableCauseID": ArrestedStatusFlag == true ? probableCauseID : "",
        "ProbableCauseOther": model.ProbableCauseOther !== undefined ? model.ProbableCauseOther : "",
        "VehicleSearched": vehicleSearched == true ? 1 : 0,
        "SearchPositive": 0,
        individualDetails: individualDetails,
        ArrestAddress: ArrestAddress
      }
      dispatch(AddAssociatedPerson(data))
    }
    ClearAll();
    handleClose();
  };

  const handleChangePersonDir = (value) => {
    if (value) {
      setPersonDir(value)
    } else {
      setPersonDir(null);
    }
  }

  const handleChangePersonType = (value, newValue) => {
    if (newValue) {
      setPersonType(newValue);
    } else {
      setPersonType(null);
    }
  }

  const handleChangePersonPostDir = (value, newValue) => {
    if (newValue) {
      setPersonPostDir(newValue);
    } else {
      setPersonPostDir(null);
    }
  }

  const handleChangePersonState = (value, newValue) => {
    if (newValue) {
      setPersonState(newValue);
    } else {
      setPersonState(null);
    }
  }

  const handleChangeOfficer = (value, newValue) => {
    if (newValue) {
      setOfficerID(newValue);
    } else {
      setOfficerID(null);
    }
  }

  const handleChangeArrestType = (value, newValue) => {
    if (newValue) {
      setArrestTypeID(newValue);
    } else {
      setArrestTypeID(null);
    }
  }

  const handleChangeLocationType = (value, newValue) => {
    if (newValue) {
      setLocationTypeID(newValue);
    } else {
      setLocationTypeID(null);
    }
  }

  const handleChangeZoneType = (value, newValue) => {
    if (newValue) {
      setZoneID(newValue);
    } else {
      setZoneID(null)
    }
  }

  const handleChangeDir = (value, newValue) => {
    if (newValue) {
      setDir(newValue);
    } else {
      setDir(null);
    }
  }

  const handleChangeType = (value, newValue) => {
    if (newValue) {
      setType(newValue);
    } else {
      setType(null);
    }
  }

  const handleChangePostDir = (value, newValue) => {
    if (newValue) {
      setPostDir(newValue);
    } else {
      setPostDir(null);
    }
  }

  const handleChangeState = (value, newValue) => {
    if (newValue) {
      setState(newValue);
    } else {
      setState(null);
    }
  }

  const handleArrestDateTime = (event) => { setArrestDateTime(event) }

  const handleTimeChange = (event) => { setSelectedTime(event) }

  const handleAddressChange = (event) => {
    setAddress(event.target.value);
    setValue('address', event.target.value);
  };

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="xl"
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
          <div>
            {t("individualEntryCaps")}
          </div>
          <div style={{ display: "flex" }}>
            <div className="flex flex-row">
              <div>
                <Typography className="font-semibold mb-4 mt-10 text-15">{t("scanLicense")}: </Typography>
              </div>
              <div>
                <span>
                  <Tooltip title="Scan License">
                    <IconButton
                      className="Muibutton"
                      onClick={() => drivingLicenseRef.current.handleClickOpen()}
                      fullWidth={false}
                    >
                      <CropFreeIcon />
                    </IconButton>
                  </Tooltip>
                </span>
              </div>
            </div>
            <div>
              <IconButton
                onClick={handleClose}
                aria-label="show more"
              >
                <Icon>close</Icon>
              </IconButton>
            </div>
          </div>
        </DialogTitle>
        <DialogContent dividers>
          <Backdrop className={classes.backdrop} open={isloadingvalue}>
            <FuseLoading variant="determinate" />
          </Backdrop>
          <form onSubmit={handleSubmit(onSubmit)} ref={formRef}>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <label className="headingCss">{t("associatedPersonDetail")}</label>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_AssociationType" />}
                      onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeAssociationType}
                        options={associationTypesList || []}
                        value={associationTypeID}
                        fieldName={t('associationType')}
                        optionLabel={"associationName"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_DriverCategory" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeDriverCategory}
                        options={driverCategoryList || []}
                        value={driverCategoryID}
                        fieldName={t('driverCategory')}
                        optionLabel={"driverCategory"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ProbableCauseFor" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePropbableCause}
                        options={[...probableCauseList, { probableCauseReason: "Other" }] || []}
                        value={probableCauseID}
                        fieldName={t('probableCauseFor')}
                        optionLabel={"probableCauseReason"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="ProbableCauseOther"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("probableCauseOther")}
                          variant="outlined"
                          disabled={probableCauseID?.probableCauseReason == "Other" ? false : true}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4} md={4} lg={4} xl={4} className="flex flex-row">
                    <FormControl component="fieldset" >
                      <FormGroup style={{ display: "flow" }}>
                        <FormControlLabel control={<Checkbox onChange={handleChangeVehicleSearched} />} label={t("vehicleSearched")} />
                        <FormControlLabel control={<Checkbox onChange={handleChange} />} label={t("contrabandFound")} />
                        <FormControlLabel control={<Checkbox onChange={handleChange} />} label={t("arrested")} />
                      </FormGroup>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>
              {ArrestedStatus == true &&
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-4 mt-4">
                  <Accordion elevation={2} defaultExpanded>
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      aria-controls="panel2a-content"
                    >
                      <label className="headingCss">  {t("arrestDetails")}</label>

                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={1}>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ArrestingOfficer" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeOfficer}
                                  options={arrestOfficerList || []}
                                  value={officerID}
                                  fieldName={t('arrestingOfficer')}
                                  optionLabel={"name"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <DesktopDatePicker
                                name="ArrestDateTime"
                                label={t('arrestDate')}
                                inputFormat="MM/dd/yyyy"
                                defaultDate={" "}
                                value={arrestDateTime}
                                onChange={handleArrestDateTime}
                                renderInput={(field) => <TextField  {...field} />}
                              />
                            </Grid>
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <TimePicker
                                renderInput={(params) => (
                                  <TextField {...params} />
                                )}
                                label={t("arrestTime")}
                                // ampm={false}
                                openTo="hours"
                                format="HH:mm"
                                value={selectedTime}
                                onChange={handleTimeChange}
                              />
                            </Grid>
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ArrestType" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeArrestType}
                                  options={arrestTypes || []}
                                  value={arrestTypeID}
                                  fieldName={t('arrestType')}
                                  optionLabel={"arrestTypeDescription"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <Controller
                                name="WarrantNumber"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("warrantNumber")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>
                          </Grid>
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          {t("arrestLocation")}
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_LocationType" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeLocationType}
                                  options={arrestLocationTypes || []}
                                  value={locationTypeID}
                                  fieldName={t('locationType')}
                                  optionLabel={"locationTypeDescription"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Zone" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeZoneType}
                                  options={arrestZoneList || []}
                                  value={zoneID}
                                  fieldName={t('zone')}
                                  optionLabel={"zoneName"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                          </Grid>
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                              <FormControl component="fieldset">
                                <RadioGroup
                                  row aria-label="address"
                                  name="address"
                                  value={address}
                                  onChange={handleAddressChange}
                                >
                                  <FormControlLabel value="Address" control={<Radio />} label={t("address")} />
                                  <FormControlLabel value="DefinedLocation" control={<Radio />} label={t("definedLocation")} />
                                  <FormControlLabel value="Intersection" control={<Radio />} label={t("intersection")} />
                                  <FormControlLabel value="LatitudeLongitude" control={<Radio />} label={t("latitudeLongitude")} />
                                  <FormControlLabel value="Freeform" control={<Radio />} label={t("freeform")} />
                                </RadioGroup>
                              </FormControl>
                            </Grid>
                          </Grid>
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <Controller
                                name="Number"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("number")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Dir" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeDir}
                                  options={[]}
                                  value={dir}
                                  fieldName={t('dir')}
                                  optionLabel={"name"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <Controller
                                name="Street"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("street")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Type" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeType}
                                  options={AddressTypeData || []}
                                  value={type}
                                  fieldName={t('type')}
                                  optionLabel={"type"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_PostDir" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangePostDir}
                                  options={[]}
                                  value={postDir}
                                  fieldName={t('postDir')}
                                  optionLabel={"name"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <Controller
                                name="Apt"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("apt")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <Controller
                                name="Zip"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("zip")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <Controller
                                name="Ext"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("ext")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                              <Controller
                                name="City"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("city")}
                                    variant="outlined"
                                  />
                                )}
                              />
                            </Grid>

                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                              <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_State" />} onReset={() => { }}>
                                <CommonAutoComplete
                                  parentCallback={handleChangeState}
                                  options={[]}
                                  value={state}
                                  fieldName={t('state')}
                                  optionLabel={"name"}
                                  onKeyDown={handleKeyDown}
                                />
                              </ErrorBoundary>
                            </Grid>
                          </Grid>
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          {t("narrative")}
                        </Grid>

                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                          <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                              <CKEditor
                                editor={ClassicEditor}
                                data={note}
                                onReady={(editor) => {
                                  editor.editing.view.focus();
                                  editor.ui.getEditableElement("main").editor = editor;
                                }}
                                onChange={(event, editor) => {
                                  const data = editor.getData();
                                  setNotes(data);
                                }}
                              />
                            </Grid>
                          </Grid>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              }
              <Grid item xs={12} sm={12} md={8} lg={8} xl={12}>
                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <label className="headingCss">{t("personDetails")}</label>
                  </Grid>
                  <Grid spacing={1} item xs={12} sm={12} md={12} lg={12} xl={12} className="ml-8">
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SearchComponent" />} onReset={() => { }}>
                      <SearchComponent isTrafficStop={false} />
                    </ErrorBoundary>
                  </Grid>
                </Grid>

                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="SSN"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("ssn")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Title" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleIndividualTitle}
                        options={ndxData?.titles || []}
                        value={individualTitle}
                        fieldName={t('title')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="Suffix"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("suffix")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="LName"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("lastName")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="FName"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("firstName")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="MName"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("middleName")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_AgeType" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeAgeType}
                        options={ageTypes || []}
                        value={ageType}
                        fieldName={t('ageType')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>


                  {
                    ageType?.Code === "DB" && (
                      <>
                        <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                          <DesktopDatePicker
                            name="DateOfBirth"
                            label={t('dateOfBirth')}
                            inputFormat="MM/dd/yyyy"
                            defaultDate={" "}
                            value={date}
                            onChange={handledate}
                            renderInput={(field) => <TextField  {...field} />}
                          />
                        </Grid>

                        <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                          <Controller
                            name="Age"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                className="w-full"
                                type="text"
                                label={t("age")}
                                variant="outlined"
                                disabled
                              />
                            )}
                          />
                        </Grid>
                      </>
                    )
                  }

                  {
                    ageType?.Code === "RA" && (
                      <>
                        <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                          <Controller
                            name="AgeFrom"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                className="w-full"
                                type="text"
                                label={t("ageFrom")}
                                variant="outlined"
                              />
                            )}
                          />
                        </Grid>

                        <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                          <Controller
                            name="AgeTo"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                className="w-full"
                                type="text"
                                label={t("ageTo")}
                                variant="outlined"
                              />
                            )}
                          />
                        </Grid>
                      </>
                    )
                  }


                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_SEX" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeSexType}
                        options={ndxData?.NDX_SEXCodeType || []}
                        value={sexValue || null}
                        fieldName={t('sex')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_RACE" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeRace}
                        options={ndxData?.NDX_RACCodeType || []}
                        value={individualRace}
                        fieldName={t('race')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Ethnicity" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeIndividualEthnicity}
                        options={ndxData?.NDX_EthnicityCodeType || []}
                        value={individualEthnicity}
                        fieldName={t('ethnicity')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                </Grid>

                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="email"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("email")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_MaritalStatus" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleMaritalStatusChange}
                        options={MaritalStatusList || []}
                        value={maritalStatus}
                        fieldName={t('maritalStatus')}
                        optionLabel={"Name"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="BirthCity"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("birthCity")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="BirthState"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("birthState")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_USCitizen" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleUSCitizenStatusChange}
                        options={YesNoOptions || []}
                        value={USCitizenStatus}
                        fieldName={t('usCitizen')}
                        optionLabel={"Name"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_LegalAlien" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeLegalAlien}
                        options={YesNoOptions || []}
                        value={legalAlien}
                        fieldName={t('legalAlien')}
                        optionLabel={"Name"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                    <Controller
                      name="DLNumber"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("dlNumber")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                    <Controller
                      name="DLState"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("dlState")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Phonetype" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePhonetype}
                        options={dropdownTypes?.PhoneData || []}
                        value={phoneType}
                        fieldName={t('phoneType')}
                        optionLabel={"name"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                    <Controller
                      name="Extension"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("extension")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="PhoneNumber"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("phoneNumber")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                    <Controller
                      name="DrivingLicense"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("drivingLicense")}
                          variant="outlined"
                        />
                      )}
                    />

                  </Grid>
                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ResidentStatus" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeResidentStatus}
                        options={ndxData?.NDX_ResidentCodeType || []}
                        value={residentStatus}
                        fieldName={t('residentStatus')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                </Grid>

                <Grid container spacing={1} className="mb-4 mt-4">

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_IndividualType" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeIndividualType}
                        options={individualTypes || []}
                        value={individualTypeID}
                        fieldName={t('individualType')}
                        optionLabel={"individualTypeDescription"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_immigDocType" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeImmigDocTypeID}
                        options={individualImmingDocs || []}
                        value={immigDocTypeID}
                        fieldName={t('immigDocType')}
                        optionLabel={"immigDocType"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ImmigDocNum" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeImmigDocNum}
                        options={[]}
                        value={immigDocNum}
                        fieldName={t('immigDocNum')}
                        optionLabel={"description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_NationalityType" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangeNationalityType}
                        options={individualNationalities || []}
                        value={nationalityTypeId}
                        fieldName={t('nationalityType')}
                        optionLabel={"nationality"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                </Grid>
              </Grid>


              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <label className="headingCss">{t("addressDetails")}</label>
              </Grid>

              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Grid container spacing={1} className="mb-4 mt-4">
                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="PersonNumber"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("number")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Dir" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePersonDir}
                        options={[]}
                        value={dirPerson}
                        fieldName={t('dir')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="PersonStreet"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("street")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Type" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePersonType}
                        options={AddressTypeData || []}
                        value={typePerson}
                        fieldName={t('type')}
                        optionLabel={"type"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_PostDir" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePersonPostDir}
                        options={ndxData?.NDX_StreetDirectionCodeType || []}
                        value={postDirPerson}
                        fieldName={t('postDir')}
                        optionLabel={"Description"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="PersonApt"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("apt")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="PersonZip"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("zip")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Controller
                      name="PersonExt"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("ext")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <Controller
                      name="PersonCity"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          className="w-full"
                          type="text"
                          label={t("city")}
                          variant="outlined"
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <ErrorBoundary
                      inputLable={t("State")}
                      FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_State" />} onReset={() => { }}>
                      <CommonAutoComplete
                        parentCallback={handleChangePersonState}
                        options={stateList || []}
                        value={statePerson}
                        fieldName={t('state')}
                        optionLabel={"StateName"}
                        onKeyDown={handleKeyDown}
                      />
                    </ErrorBoundary>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>

            <div className="float-right">
              {personDetails !== null && personDetails !== undefined && user?.showPersonAlert &&
                <Button
                  autoFocus
                  onClick={handleInfo}
                  color="primary"
                  variant="contained"
                  className="m-4"
                >
                  {t("Alert")}
                </Button>
              }
              <Button
                type="submit"
                color="primary"
                autoFocus
                variant="contained"
                className="m-4"
              >
                {t("save")}
              </Button>
              <Button
                autoFocus
                onClick={handleClose}
                color="primary"
                variant="contained"
                className="m-4"
              >
                {t("cancel")}
              </Button>
            </div>
          </form>
        </DialogContent>
        <ErrorBoundary
          FallbackComponent={(props) => <ErrorPage {...props} componentName="DrivingLicenses" />} onReset={() => { }}>
          <DrivingLicenses ref={drivingLicenseRef} getDrivingLicenseData={getDrivingLicenseData} />
        </ErrorBoundary>
        <ErrorBoundary
          FallbackComponent={(props) => <ErrorPage {...props} componentName="PersonAlerts" />} onReset={() => { }}>
          <PersonAlerts ref={personAlertsRef} />
        </ErrorBoundary>
      </Dialog>
    </div>
  );
});

export default AddPersonDialog;
