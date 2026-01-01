import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { List, ListItem, ListItemText, Select, TextField } from "@mui/material";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Box } from "@mui/system";
import moment from 'moment';
import { v4 as uuidv4 } from "uuid";
import { showMessage } from "app/store/fuse/messageSlice";
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import DrivingLicenses from "src/app/main/SharedComponents/DrivingLicenses/DrivingLicenses";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import CommonButton from "src/app/main/SharedComponents/CommonButton/CommonButton";
import CommonAddressReactAutoComplete from "src/app/main/SharedComponents/CommonAddressReactAutoComplete/CommonAddressReactAutoComplete";
import FormDatePicker from "src/app/main/SharedComponents/SharedFormFields/FormDatePicker";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import PersonSearchReactAutoComplete from "src/app/main/SharedComponents/SharedFormFields/PersonSearchReactAutoComplete";
import { addMasterAddressRequest } from "src/app/main/store/updateRequestSlice";
import ErrorPage from "../../../../SharedComponents/ErrorPage/ErrorPage";
import BasicAddressForm from "src/app/main/SharedComponents/FormComponents/BasicAddressForm";
import UserEntityHistory from "src/app/main/SharedComponents/UserEntityHistory/UserEntityHistory";
import UserRecentEntities from "src/app/main/SharedComponents/UserRecentEntities/UserRecentEntities";
import InvolvementTags from "../../../InvolvementTags/InvolvementTags";
import {
  clearPersonhistory, clearPersonInvolmentTagsHistory, createIncidentPerson,
  getPersonHistory, getPersonInvolmentTagHistory, getRecentUsedEntities, setAddressValidated,
} from "../../../../store/PersonIncidentSlice";
import { ClearAddressEntityData, ClearPersonEntityData, } from "../../../../store/incidentSlice";
import {
  checkDifferentObject, checkHistory, checkValueEmptyOrNull, formatValues,
  getFeetAndInches, getNDXSelectMenuOptions, isEmptyOrNull,
  isViolationAllowed, sanitizeProperty, formatViolationSearchData,
} from "../../../../utils/utils";
import ExtendedDescription from "./ExtendedDescription"
import IncidentPersonInvolvementTagsHistory from "./IncidentPersonInvolvementTagsHistory";
import SocialMediaTypes from "./SocialMediaTypes";
import { getLEOKAInformation } from "./LEOKA-services";
import { shouldShowInjuryFields } from "src/app/main/utils/nibrs-utils";
import ArrestArmed from "./ArrestArmed";
import DisplayIncidentPerson from "../DisplayIncidentPerson";
import VictimSuspectRelationship from '../VictimSuspectRelationship';
import SMTFormComponent from "../../SMTs/SMTFormComponent"
import { getCityCountyStateZipCode } from "src/app/main/store/masterAddressSlice";
import IdType from "./IdTypeComponent/IdTypeComponent";
import LeokaInformation from "./LeokaInformation";
import PhoneNumberTypes from "./PhoneNumberTypes"
import IncidentNcicPerson from "./IncidentNcicPerson";
import BasicDescriptionForm from "./BasicDescription/BasicDescriptionForm";
import EmailTypes from "./EmailTypes";
import OffenseConnectedToVictim from "./OffenseConnectedToVictim";
import VictimCircumstances from "./VictimCircumstances";
import InjuryType from "./InjuryType";

let selectedOldPersonObjValue;
let SelectedAddress;
let personList = [];
let OfficeAddress = null;
let controlEnterFlag = true;
const personKey = Date.now().toString(36) + Math.random().toString(36).substring(2);

const defaultValues = {
  address: {
    Address1: "",
    Address2: "",
    City: "",
    State: "",
    Post_Code: "",
  },
  PhoneNumbers: [{ Value: null, Type: null, Extension: null }],
  Emails: [{ Value: null, Type: null }],
  SocialMedia: [{ Platform: null, Handle: null, CustomUrl: null }],
  Id: [{
    Value: "",
    Type: "",
    Country: "",
    State: "",
    IssueAuthority: "",
    IssuedDate: null,
    ExpireDate: null,
    Revoked: false,
    RevokedDate: null,
    Notes: "",
  },
  ],
  AgeType: null,
  ageFrom: null,
  ageTo: null,
  Age: null,
  DateOfBirth: null,
};
const tabs = [
  // { id: 0, label: "dLScan" },
  { id: 1, label: "nCICSearch" },
  { id: 2, label: "localSearch" },
  // { id: 3, label: "globalSearch" },
  { id: 4, label: "manualEntry" },
  { id: 5, label: "recentList" },
];

const AddIncidentPerson = forwardRef((props, ref) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();

  const [defaultIdType, setDefaultIdType] = useState({
    Type: null,
    Value: null,
    Country: null,
    State: null,
    IssueAuthority: "",
    IssuedDate: null,
    ExpireDate: null,
    Revoked: false,
    Notes: "",
    isEdit: true,
  });

  const user = useSelector(({ auth }) => auth.user);
  const dropdownTypes = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.dropdownTypes
  );
  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );
  const agencyState = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyState
  );
  const personHistoryData = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.personIncident.personHistoryData
  );
  const involvementTagsHistory = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.personIncident.involementTagsHistory
  );
  const RecentPersonUsedEntities = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.SetRecentPersonEntityData
  );
  const RecentAddressUsedEntities = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.SetRecentAddressEntityData
  );
  const validate = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.personIncident.validate
  );
  const unableToValidate = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.personIncident.unableToValidate
  );
  const isLoadingValue = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.personIncident.isloading
  );
  const ndxData = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
  );
  const countryList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.masterAddress.countryList
  );
  const ageTypes = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ageTypes
  );
  const violationMappingJson = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson
  );
  const stateList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.masterAddress.stateList
  );

  useEffect(() => {
    if (Array.isArray(dropdownTypes?.IdData)) {
      setDefaultIdType({
        Type: dropdownTypes.IdData.find((list) => list.name === "Driver License") || null,
        Value: null,
        Country: null,
        State: null,
        IssueAuthority: "",
        IssuedDate: null,
        ExpireDate: null,
        Revoked: false,
        Notes: "",
        isEdit: true,
      });
    }
  }, [dropdownTypes]);

  const methods = useForm({
    mode: "onChange",
    defaultValues
  });

  const {
    control,
    setValue,
    formState,
    handleSubmit,
    watch,
    reset,
    trigger,
    setError,
  } = methods;

  const phoneNumbers = watch("PhoneNumbers");
  const emailTypes = watch("Emails");
  const socialMediaTypes = watch("SocialMedia");
  const height = useWatch({ control, name: "Height" });

  const [open, setOpen] = React.useState(false);
  const [displayExtendedForm, setDisplayExtendedForm] = React.useState(false);
  const [loading, setLoading] = React.useState();
  const [editData, setEditData] = React.useState(null);
  const [checkData, setCheckData] = React.useState([]);
  const [personIdValue, setPersonIdValue] = React.useState(null);
  const [addressId, setAddressId] = React.useState(null);
  const [dialogtitle, setDialogTitle] = React.useState("");
  const [uniqueID, setUniqueID] = React.useState(null);
  const [editFlag, setEditFlag] = React.useState(false);
  const [editButtonFlag, setButtonEditFlag] = React.useState(false);
  const [isAddressValidate, setIsAddressValidate] = React.useState(false);
  const [isAddressUnableToValidate, setIsAddressUnableToValidate] = React.useState(false);
  const [isAddressValidated, setIsAddressValidated] = React.useState(false);
  const [isUnabletoValidate, setIsUnabletoValidate] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const [expandedTags, setExpandedTags] = React.useState(false);
  const [sendUpdateRequest, setSendUpdateRequest] = React.useState(false);
  const [showOtherAgeTypeOptions, setShowOtherAgeTypeOptions] = React.useState(false);
  const [outOfJurisdiction, setOutOfJurisdiction] = React.useState(false);
  const [addressSelectedFromAutoComplete, setAddressSelectedFromAutoComplete] = React.useState(null);
  const [tabValue, setTabValue] = React.useState(2);
  const [searchData, setSearchData] = React.useState(null);
  const [selectedAddressEntity, setSelectedAddressEntity] = React.useState(null);

  // Added states to handle autocomplete data passing from child to parent
  const [hairLength, setHairLength] = useState(null);
  const [eyeWear, setEyeWear] = useState(null);
  const [hairStyle, setHairStyle] = useState(null);
  const [demeanor, setDemeanor] = useState(null);
  const [facialHairColor, setFacialHairColor] = useState(null);
  const [dexterity, setDexterity] = useState(null);
  const [facialHairStyle, setFacialHairStyle] = useState(null);
  const [speech, setSpeech] = useState(null);
  const [build, setBuild] = useState(null);
  const [dental, setDental] = useState(null);
  const [skinTone, setSkinTone] = useState(null);
  const [selectedViolations, setSelectedViolations] = useState([]);
  const [selectedViolationIds, setSelectedViolationIds] = useState(new Set());
  // Initialize injury1 with "N" (No Injury) by default
  const [injury1, setInjury1] = useState(
    ndxData?.NDX_InjuryCategoryCodeType?.filter((x) => x.NIBRSCode === "N")[0] || null
  );
  const [injury2, setInjury2] = useState(null);
  const [injury3, setInjury3] = useState(null);
  const [injury4, setInjury4] = useState(null);
  const [injury5, setInjury5] = useState(null);

  const [selectedWeapons, setSelectedWeapons] = useState({});

  // Victim circumstances state variables
  const [circumstance1, setCircumstance1] = useState(null);
  const [circumstance2, setCircumstance2] = useState(null);
  const [justifiableHomicideFactor, setJustifiableHomicideFactor] = useState(null);


  // SMT
  const [smtList, setSmtList] = useState([
    {
      type: null,
      location: null,
      description: '',
      photo: null,
      fileId: null,
      isEdit: true,
    }
  ]);

  // Person Id Type
  const [idTypeList, setIdTypeList] = useState([{
    IdType: null,
    IdNumber: null,
    Country: null,
    State: null,
    IssueAuthority: "",
    IssuedDate: null,
    ExpireDate: null,
    Revoked: false,
    Notes: "",
    isEdit: true,
  }])

  const formDataRef = useRef(new FormData());

  // Filter injury options based on current selections
  const getFilteredInjuryOptions = (injuryNumber) => {
    if (!ndxData?.NDX_InjuryCategoryCodeType) return [];

    // If injury1 is "N" (No Injury), don't allow any other selections
    if (injury1 && injury1.NIBRSCode === "N" && injuryNumber > 1) {
      return [];
    }

    // Create an array of current injury selections to check for duplicates
    const currentInjuries = [injury1, injury2, injury3, injury4, injury5];

    return ndxData.NDX_InjuryCategoryCodeType.filter(option => {
      // Filter out options that are already selected in other injury fields
      const isAlreadySelected = currentInjuries.some(injury =>
        injury && option && injury.NIBRSCode === option.NIBRSCode
      );

      // Filter out "N" option for injury2-5
      const isNoInjury = option.NIBRSCode === "N" && injuryNumber > 1;

      return !isAlreadySelected && !isNoInjury;
    });
  };

  // Handle injury1 change with special handling for "N" (No Injury)
  const onInjury1Change = (event, value) => {
    // If changing from "N" to something else or vice versa, clear other fields
    if ((injury1?.NIBRSCode === "N" && value?.NIBRSCode !== "N") ||
      (injury1?.NIBRSCode !== "N" && value?.NIBRSCode === "N")) {
      setInjury2(null);
      setInjury3(null);
      setInjury4(null);
      setInjury5(null);
    }

    setInjury1(value);
  };

  // Handle injury2 change
  const onInjury2Change = (event, value) => {
    setInjury2(value);

    // If clearing injury2, also clear injury3-5
    if (!value) {
      setInjury3(null);
      setInjury4(null);
      setInjury5(null);
    }
  };

  // Handle injury3 change
  const onInjury3Change = (event, value) => {
    setInjury3(value);

    // If clearing injury3, also clear injury4-5
    if (!value) {
      setInjury4(null);
      setInjury5(null);
    }
  };

  // Handle injury4 change
  const onInjury4Change = (event, value) => {
    setInjury4(value);

    // If clearing injury4, also clear injury5
    if (!value) {
      setInjury5(null);
    }
  };

  // Handle injury5 change
  const onInjury5Change = (event, value) => {
    setInjury5(value);
  };

  // Handler for circumstance1 change
  const onCircumstance1Change = (event, value) => {
    setCircumstance1(value);

    // If clearing circumstance1, also clear circumstance2
    if (!value) {
      setCircumstance2(null);
    }
  };

  // Handler for circumstance2 change
  const onCircumstance2Change = (event, value) => {
    setCircumstance2(value);
  };

  // Handler for justifiable homicide factor change
  const onJustifiableHomicideFactorChange = (event, value) => {
    setJustifiableHomicideFactor(value);
  };

  const handleHairLength = (value) => {
    setHairLength(value);
  };
  const handleEyeWear = (value) => {
    setEyeWear(value);
  };
  const handleHairStyle = (value) => {
    setHairStyle(value);
  };
  const handleDemeanor = (value) => {
    setDemeanor(value);
  };
  const handleFacialHairColor = (value) => {
    setFacialHairColor(value);
  };
  const handleDexterity = (value) => {
    setDexterity(value);
  };
  const handleFacialHairStyle = (value) => {
    setFacialHairStyle(value);
  };
  const handleSpeech = (value) => {
    setSpeech(value);
  };
  const handleBuild = (value) => {
    setBuild(value);
  };
  const handleDental = (value) => {
    setDental(value);
  };
  const handleSkinTone = (value) => {
    setSkinTone(value);
  };

  const [sexValue, setSexValue] = useState(null);
  const [ethnicityValue, setEthnicityValue] = useState(null);
  const [raceValue, setRaceValue] = useState(null);
  const [eyeColorValue, setEyeColorValue] = useState(null);
  const [hairColor, setHairColor] = useState(null);
  const [ageType, setAgeType] = useState(null);
  const [residence, setResidence] = useState(null);
  const [title, setTitle] = useState(ndxData?.titles?.find((x) => x.Code === "N") || null);
  const [suffix, setSuffix] = useState(ndxData?.suffix?.find((x) => x.Code === "N") || null);
  const [showArresteeInfo, setShowArresteeInfo] = useState(false);
  const [showLEOKAInfo, setShowLEOKAInfo] = useState(false);
  const [isVictim, setIsVictim] = useState(false);
  const [isVictimOrSuspect, setIsVictimOrSuspect] = useState(false);
  const [isVictimAndSuspect, setIsVictimAndSuspect] = useState(false);
  // Add a new state for storing relationships
  const [victimSuspectRelationship, setVictimSuspectRelationship] = useState([]);

  //US Citizen - this is a Yes / No drop down.The default will be Yes
  const USCitizenOptions = [
    { Code: "Y", Description: "Yes" },
    { Code: "N", Description: "No" },
  ];
  const [USCitizen, setUSCitizen] = useState(
    USCitizenOptions.filter((x) => x.Code === "Y")[0] || null
  );
  const [
    multipleArresteeSegmentIndicator,
    setMultipleArresteeSegmentIndicator,
  ] = useState(USCitizenOptions.filter((x) => x.Code === "N")[0] || null);
  const [nationality, setNationality] = useState(null);
  const legalAlienOptions = [
    { Code: "Y", Description: "Yes" },
    { Code: "N", Description: "No" },
    { Code: "U", Description: "Unknown" },
  ];
  const [legalAlien, setLegalAlien] = useState(null);
  const [arrestDate, setArrestDate] = useState(null);


  const [juvenileDisposition, setJuvenileDisposition] = useState(null);
  const [showJuvenileDisposition, setShowJuvenileDisposition] = useState(null);
  const [leokaActivityOptions, setLeokaActivityOptions] = useState([]);
  const [leokaCircumstanceOptions, setLeokaCircumstanceOptions] = useState([]);
  const [leokaOfficerAssignmentOptions, setLeokaOfficerAssignmentOptions] = useState([]);

  const arresteeTypeOptions = [
    { Code: "OV", Description: "On View" },
    { Code: "W", Description: "Warrant" },
    { Code: "CT", Description: "Citation/Ticket" },
  ];
  const [arrestType, setArrestType] = useState(
    arresteeTypeOptions.filter((x) => x.Code === "OV")[0] || null
  );

  const onChangeSex = (event, value) => { setSexValue(value); };
  const onChangeEthnicity = (event, value) => { setEthnicityValue(value); };
  const onChangeRace = (event, value) => { setRaceValue(value); };
  const onChangeEyeColorValue = (event, value) => { setEyeColorValue(value); };
  const onChangeResidenceValue = (event, value) => { setResidence(value); };
  const onChangeUSCitizenValue = (event, value) => {
    setUSCitizen(value);
    if (value?.Code === "Y") {
      setLegalAlien(null);
      setNationality(null);
    }
  };
  const onChangeLegalAlien = (event, value) => { setLegalAlien(value); };
  const onChangeNationality = (event, value) => { setNationality(value); };
  const onArrestType = (event, value) => { setArrestType(value); };
  const onJuvenileDisposition = (event, value) => { setJuvenileDisposition(value); };
  const onMultipleArresteeSegmentIndicator = (event, value) => { setMultipleArresteeSegmentIndicator(value); };

  const convertToSelectedWeapons = (selectedArray) => {
    if (!Array.isArray(selectedArray) || !selectedArray.every(item => typeof item === 'object' && item.Code)) {
      return {};
    }

    const selectedMap = {};
    selectedArray.forEach((item) => {
      selectedMap[item.Code] = true;
    });
    return selectedMap;
  };


  const getSelectedWeaponDetails = () => {
    return ndxData?.NDX_ArresteeWeaponCodeType?.filter((weapon) => selectedWeapons[weapon.Code]);
  };

  const handleWeaponChange = (e, code) => {
    const isChecked = e.target.checked;

    setSelectedWeapons((prev) => {
      const updated = { ...prev };

      if (code === "01" && isChecked) {
        // If Unarmed is selected, uncheck everything else
        return { "01": true };
      }

      if (code !== "01" && isChecked) {
        // If another weapon is selected, uncheck Unarmed
        delete updated["01"];
        updated[code] = true;
      } else if (!isChecked) {
        // If user unchecks any weapon
        delete updated[code];
      }

      return updated;
    });
  };

  const onChangeHairColor = (event, value) => { setHairColor(value); };
  const onChangeTitle = (event, value) => { setTitle(value); };
  const onChangeSuffix = (event, value) => { setSuffix(value); };

  const focusStyle = {
    backgroundColor: "#f0f0f0", // Example highlight color when focused
    border: "2px solid #3f51b5", // Example border color when focused
  };

  const formRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchGlobalInputRef = useRef(null);
  const lastNameInputRef = useRef(null);

  const handleClickOpen1 = () => {
    dispatch(getRecentUsedEntities(props.code));
    setOpen(true);
  };

  const displayTextBoxes = () => {
    setButtonEditFlag(true);
    setSearchedData(searchData);
  };

  const handleClose = () => {
    setOpen(false);
    setEditData(null);
    reset(defaultValues);
    ClearAll();
  };

  useImperativeHandle(ref, () => ({
    async handleClickOpen(dialogTitle, data) {
      ClearAll();
      setDialogTitle(dialogTitle);
      setEditData(data);
      setCheckData(data?.involTagsData ?? []);
      handleClickOpen1();
      setSmtList
        ([{
          type: null,
          location: null,
          description: '',
          photo: null,
          fileId: null,
          isEdit: true
        }
        ]);

      // Set default idTypeList
      setIdTypeList([
        {
          ...defaultIdType,
          fileId: uuidv4(), // Add unique fileId
        },
      ]);
    },
  }));

  useEffect(() => {
    dispatch(getCityCountyStateZipCode(null, null));
  }, [])

  useEffect(() => {
    if (ndxData && ndxData?.NDX_LEOKAActivityCategoryNDExCodeType) {
      setLeokaActivityOptions(
        getNDXSelectMenuOptions(ndxData.NDX_LEOKAActivityCategoryNDExCodeType)
      );
    }
    if (ndxData && ndxData?.NDX_LEOKAOfficerAssignmentCategoryCodeType) {
      setLeokaOfficerAssignmentOptions(
        getNDXSelectMenuOptions(
          ndxData.NDX_LEOKAOfficerAssignmentCategoryCodeType
        )
      );
    }
    if (ndxData && ndxData?.NDX_LEOKACircumstanceCategoryCodeType) {
      setLeokaCircumstanceOptions(
        getNDXSelectMenuOptions(ndxData.NDX_LEOKACircumstanceCategoryCodeType)
      )
    }
  }, [ndxData]);

  useEffect(() => {
    // Set default value if ageType is not set and no editData
    if (!editData && !ageType && ageTypes?.length > 0) {
      const dobOption = ageTypes.find((x) => x.Code === "DB");
      if (dobOption) {
        setValue("AgeType", dobOption);
        setAgeType(dobOption);
      }
    }
  }, [ageTypes, editData, ageType, setValue]);


  // Map editData to form values for reset
  const mapEditDataToFormValues = (editData) => {
    const addressData = editData.ResidenceAddress || {};
    const returnAddress = {
      Address1: addressData.Address1 || "",
      Address2: addressData.Address2 || "",
      City: addressData.City || "",
      State: addressData.State || "",
      Post_Code: addressData.Post_Code || "",
      Add_Number: addressData.Add_Number || "",
      AddNum_Suf: addressData.AddNum_Suf || "",
      St_PreDir: addressData.St_PreDir || "",
      St_PreTyp: addressData.St_PreTyp || "",
      St_Name: addressData.St_Name || "",
      St_PosTyp: addressData.St_PosTyp || "",
      St_PosDir: addressData.St_PosDir || "",
      PlaceType: addressData.PlaceType || addressData.Addr_Type || "",
      Unit: addressData.Unit || "",
      Building: addressData.Building || "",
      Floor: addressData.Floor || "",
      Post_Comm: addressData.Post_Comm || addressData.Post_City || "",
      State: addressData.State || "",
      County: addressData.County || "",
      Post_Code: addressData.Post_Code || addressData.Zip_Code || "",
      PostCodeEx: addressData.PostCodeEx || addressData.Plus_4 || "",
    };

    return {
      address: returnAddress,
      PhoneNumbers:
        editData.PhoneNumbers?.map((x) => ({
          Value: x.Value || "",
          Type: dropdownTypes?.PhoneData?.find((type) => type.name === x.Type) || "",
          Extension: x.Extension || "",
        })) || [{ Value: null, Type: null, Extension: null }],

      Emails:
        editData.Emails?.map((x) => ({
          Value: x.Value || "",
          Type: dropdownTypes?.EmailData?.find((type) => type.name === x.Type) || "",
        })) || [{ Value: "", Type: "" }],
      SocialMedia:
        editData.SocialMedia?.map((x) => ({
          Platform: dropdownTypes?.SocialMediaData?.find((type) => type.name === x.Platform) || "",
          Handle: x.Handle || "",
          CustomUrl: x.CustomUrl || "",
        })) || [{ Platform: "", Handle: "", CustomUrl: "" }],
      Id:
        editData.Id?.map((x) => ({
          Value: x.Value || "",
          Type: dropdownTypes?.IdData?.find((type) => type.name === x.Type) || "",
          Country: countryList?.find((type) => type.name === x.Country) || "",
          State: x.State || "",
          IssueAuthority: x.IssueAuthority || "",
          IssuedDate: x.IssuedDate ? new Date(x.IssuedDate) : null,
          ExpireDate: x.ExpireDate ? new Date(x.ExpireDate) : null,
          Revoked: x.Revoked || false,
          RevokedDate: x.RevokedDate ? new Date(x.RevokedDate) : null,
          Notes: x.Notes || "",
        })) || [
          {
            Value: "",
            Type: "",
            Country: "",
            State: "",
            IssueAuthority: "",
            IssuedDate: null,
            ExpireDate: null,
            Revoked: false,
            RevokedDate: null,
            Notes: "",
          },
        ],
      // Use editData.AgeType directly if it exists and is valid
      AgeType:
        ageTypes?.find((x) => x.Code === editData.AgeType) || null,
      Age: editData?.Age || null,
      DateOfBirth: editData?.DateOfBirth ? new Date(editData.DateOfBirth) : null,
      ageFrom: editData.ageFrom || null,
      ageTo: editData.ageTo || null,
      LastName: editData.LastName || "",
      FirstName: editData.FirstName || "",
      MiddleName: editData.MiddleName || "",
      Height: editData.Height || "",
      Weight: editData.Weight || "",
      clothing: editData.extendedData?.clothing || "",
      leokaActivity: editData.LEOKAInformation?.Activity?.Code || "",
      leokaOfficerAssignment: editData.LEOKAInformation?.OfficerAssignment?.Code || "",
      leokaCircumstance: editData.LEOKAInformation?.Circumstance?.Code || "",
      leokaORI: editData.LEOKAInformation?.OtherORI || "",
    };
  };

  // Reset form when editData changes
  useEffect(() => {
    if (editData) {
      const mappedData = mapEditDataToFormValues(editData);
      reset(mappedData);
      setEditFlag(true);
      setButtonEditFlag(true);
      setEditControlValue(editData);
      // Initialize selectedOldPersonObjValue with editData
      selectedOldPersonObjValue = editData || null; // Ensure null if editData is undefined
      dispatch(
        getPersonInvolmentTagHistory(
          editData.personId,
          selectedIncidentCall?._id,
          props.code
        )
      );
      dispatch(getPersonHistory(editData?.personId));
    }
  }, [editData, reset, dispatch, selectedIncidentCall?._id, props.code, ageTypes, dropdownTypes, countryList]);


  const setSearchedData = (searchData) => {
    setControlValue(searchData);
    dispatch(getPersonHistory(searchData?._id));
    OfficeAddress = searchData?.OfficeAddress ?? null;
  };

  useEffect(() => {
    if (searchData !== null && searchData !== undefined) {
      setSearchedData(searchData);
    }
  }, [searchData]);

  useEffect(() => {
    if (selectedAddressEntity !== null && searchData !== null) {
      setSearchData({
        ...searchData,
        ResidenceAddress: selectedAddressEntity,
      });
    } else if (selectedAddressEntity !== null) {
      // If searchData is null but we have an address, create new object
      setSearchData({
        ResidenceAddress: selectedAddressEntity,
      });
    }
  }, [selectedAddressEntity]);

  useEffect(() => {
    //Unknown will be default value
    if (ndxData && ndxData?.NDX_ResidentCodeType)
      setResidence(
        ndxData?.NDX_ResidentCodeType
          ? ndxData.NDX_ResidentCodeType.filter((x) => x.Code === "U")[0] ||
          null
          : null
      );
  }, [ndxData]);

  useEffect(() => {
    if (!displayExtendedForm) {
      setHairLength(null);
      setEyeWear(null);
      setHairStyle(null);
      setDemeanor(null);
      setFacialHairColor(null);
      setDexterity(null);
      setFacialHairStyle(null);
      setSpeech(null);
      setBuild(null);
      setDental(null);
      setSkinTone(null);
    }
  }, [displayExtendedForm]);

  const setPersonAddressControlValue = (data = {}) => {
    setValue("addUniqueId", data.uniqueId ?? "");
    setValue("address.Address1", data.Address1 ?? formatValues([data.Add_Number, data.St_Name], " ") ?? "");
    setValue("address.Address2", data.Address2 ?? formatValues([data.Unit, data.Building, data.Floor], " ") ?? "");
    setValue("address.City", data.City ?? data.Post_Comm ?? data.Post_City ?? "");
    setValue("Add_Number", data.Add_Number ?? "");
    setValue("AddNum_Suf", data.AddNum_Suf ?? "");
    setValue("St_PreDir", data.St_PreDir ?? "");
    setValue("St_PreTyp", data.St_PreTyp ?? "");
    setValue("St_Name", data.St_Name ?? "");
    setValue("St_PosTyp", data.St_PosTyp ?? "");
    setValue("St_PosDir", data.St_PosDir ?? "");
    setValue("Building", data.Building ?? "");
    setValue("PlaceType", data.PlaceType ?? data.Addr_Type ?? "");
    setValue("Unit", data.Unit ?? "");
    setValue("Floor", data.Floor ?? "");
    setValue("Post_Comm", data.Post_Comm ?? data.Post_City ?? "");
    setValue("State", data.State ?? data.State ?? "");
    setValue("County", data.County ?? "");
    setValue("Post_Code", data.Post_Code ?? data.Post_Code ?? data.Zip_Code ?? "");
    setValue("PostCodeEx", data.PostCodeEx ?? data.Plus_4 ?? "");
    setAddressId(data._id ?? "");
    if (data._id) {
      SelectedAddress = {
        _id: data._id,
        Address1: sanitizeProperty(data.Address1),
        Address2: sanitizeProperty(data.Address2),
        City: sanitizeProperty(data.City),
        State: sanitizeProperty(data.State),
        Post_Code: sanitizeProperty(data.Post_Code),
        Add_Number: sanitizeProperty(data.Add_Number),
        AddNum_Suf: sanitizeProperty(data.AddNum_Suf),
        St_PreDir: sanitizeProperty(data.St_PreDir),
        St_PreTyp: sanitizeProperty(data.St_PreTyp),
        St_Name: sanitizeProperty(data.St_Name),
        St_PosTyp: sanitizeProperty(data.St_PosTyp),
        St_PosDir: sanitizeProperty(data.St_PosDir),
        Building: sanitizeProperty(data.Building),
        PlaceType: sanitizeProperty(data.PlaceType ?? data.Addr_Type),
        Unit: sanitizeProperty(data.Unit),
        Floor: sanitizeProperty(data.Floor),
        Post_Comm: sanitizeProperty(data.Post_Comm ?? data.Post_City),
        State: sanitizeProperty(data.State),
        County: sanitizeProperty(data.County),
        Post_Code: sanitizeProperty(data.Post_Code ?? data.Zip_Code),
        PostCodeEx: sanitizeProperty(data.PostCodeEx ?? data.Plus_4),
      };
    }
  };

  const setCommonPersonValues = async (data) => {
    dispatch(
      setAddressValidated({
        validate: data?.addressValidate ?? false,
        unableToValidate: data?.addressUnableValidate ?? true,
      })
    );
    selectedOldPersonObjValue = data;
    setUniqueID(!isEmptyOrNull(data.PersonKey) ? data.PersonKey : null);
    setPersonIdValue(data.PersonUniqueId ?? data._id ?? data.personId);
    setValue("LastName", checkValueEmptyOrNull(data.LastName));
    setValue("FirstName", checkValueEmptyOrNull(data.FirstName));
    setValue("MiddleName", checkValueEmptyOrNull(data.MiddleName));
    setSuffix(typeof data.Suffix === 'object' && data.Suffix !== null ? data.Suffix : null);
    setTitle(data.Title ?? null);
    setValue("Age", checkValueEmptyOrNull(data.Age));
    setRaceValue(ndxData?.NDX_RACCodeType?.find((x) => x.Code === data.Race) ?? null);
    setSexValue(ndxData?.NDX_SEXCodeType?.find((x) => x.Code === data.Sex) ?? null);
    setEthnicityValue(ndxData?.NDX_EthnicityCodeType?.find((x) => x.Code === data.Ethnicity) ?? null);
    setEyeColorValue(ndxData?.NDX_EYECodeType?.find((x) => x.Code === data?.Eyes) ?? null);
    setHairColor(ndxData?.NDX_HAIRCodeType?.find((x) => x.Code === data?.Hair) ?? null);
    setValue("Height", checkValueEmptyOrNull(data.Height));
    setValue("Weight", checkValueEmptyOrNull(data.Weight));
    setValue("ageFrom", checkValueEmptyOrNull(data.ageFrom));
    setValue("ageTo", checkValueEmptyOrNull(data.ageTo));
    setValue("clothing", data?.extendedData?.clothing ?? "");
    if (data?.AgeType === "RA" && data.ageFrom != null && data.ageTo != null) {
      handleAgeChange(data.ageFrom, data.ageTo);
    }
    setNationality(!isEmptyOrNull(data.nationality) ? data.nationality : null);

    setResidence(
      !isEmptyOrNull(data.residence)
        ? data.residence
        : ndxData?.NDX_ResidentCodeType
          ? ndxData.NDX_ResidentCodeType.filter((x) => x.Code === "U")[0] || null
          : null
    );
    setUSCitizen(!isEmptyOrNull(data.USCitizen) ? data.USCitizen : USCitizenOptions.filter((x) => x.Code === "Y")[0] || null);
    setLegalAlien(!isEmptyOrNull(data.legalAlien) ? data.legalAlien : null);
    setMultipleArresteeSegmentIndicator(
      !isEmptyOrNull(data.multipleArresteeSegmentIndicator)
        ? data.multipleArresteeSegmentIndicator
        : null
    );

    setSelectedWeapons(convertToSelectedWeapons(data.arresteeArmed))
    setJuvenileDisposition(!isEmptyOrNull(data.juvenileDisposition) ? data.juvenileDisposition : null);
    setArrestDate(!isEmptyOrNull(data.arrestDate) ? new Date(data.arrestDate) : new Date());

    const phoneNumbers =
      data.PhoneNumbers !== undefined &&
      data.PhoneNumbers !== null &&
      data?.PhoneNumbers?.map((x) => ({
        Value: x.Value,
        Type: dropdownTypes?.PhoneData?.find((type) => type.name === x.Type),
        Extension: x.Extension,
      }));

    setValue(
      "PhoneNumbers",
      phoneNumbers !== false
        ? phoneNumbers
        : [{ Type: null, Value: null, Extension: null }]
    );

    const emails =
      data.Emails !== undefined &&
      data.Emails !== null &&
      data.Emails.map((x) => ({
        Value: x.Value,
        Type: dropdownTypes?.EmailData?.find((type) => type.name === x.Type),
      }));
    setValue("Emails", emails !== false ? emails : [{ Value: null, Type: null }]);

    // Handle Social Media
    const socialMedia =
      data.SocialMedia !== undefined &&
      data.SocialMedia !== null &&
      data.SocialMedia.map((x) => ({
        Platform: dropdownTypes?.SocialMediaData?.find((type) => type.name === x.Platform),
        Handle: x.Handle,
        CustomUrl: x.CustomUrl,
      }));
    setValue("SocialMedia", socialMedia !== false ? socialMedia : [{ Platform: null, Handle: null, CustomUrl: null }]);

    // Handle LEOKA Information
    const leokaInfo = data?.LEOKAInformation || {};
    setValue("leokaActivity", leokaInfo.Activity?.Code || "");
    setValue("leokaCircumstance", leokaInfo.Circumstance?.Code || "");
    setValue("leokaORI", leokaInfo.OtherORI || "");

    const idNumber =
      data.Id !== undefined &&
      data.Id !== null &&
      data.Id.map((x) => ({
        Value: x.Value,
        Type: dropdownTypes?.IdData.find((type) => type.name === x.Type),
        Country: countryList?.find((type) => type.name === x.Country) ?? "",
        State: x?.State,
        IssueAuthority: x?.IssueAuthority,
        IssuedDate: x?.IssuedDate !== null ? new Date(x?.IssuedDate) : null,
        ExpireDate: x?.ExpireDate !== null ? new Date(x?.ExpireDate) : null,
        Revoked: x?.Revoked,
        RevokedDate: x?.RevokedDate !== null ? new Date(x?.RevokedDate) : null,
        Notes: x?.Notes,
      }));

    setValue(
      "Id",
      idNumber !== false
        ? idNumber
        : [
          {
            Value: "",
            Type: "",
            Country: "",
            State: "",
            IssueAuthority: "",
            IssuedDate: null,
            ExpireDate: null,
            Revoked: false,
            RevokedDate: null,
            Notes: "",
          },
        ]
    );

    // Handle Address Data
    const addressData = data?.ResidenceAddress;
    setPersonAddressControlValue(addressData);

    //Handle Extended Data
    const extendedData = data?.extendedData;
    setHairLength(ndxData?.NDX_PersonHairLengthCodeType?.find((x) => x.Code === extendedData?.hairLength) ?? null);
    setEyeWear(ndxData?.NDX_PersonEyewearCodeType?.find((x) => x.Code === extendedData?.eyeWear) ?? null);
    setHairStyle(ndxData?.NDX_PersonHairStyleCodeType?.find((x) => x.Code === extendedData?.hairStyle) ?? null);
    setDemeanor(ndxData?.REL_DEMEANOR?.find((x) => x.Demeanor === extendedData?.demeanor) ?? null);
    setFacialHairColor(ndxData?.NDX_PersonFacialHairCodeType?.find((x) => x.Code === extendedData?.facialHairColor) ?? null);
    setDexterity(ndxData?.NDX_PersonHandedCodeType?.find((x) => x.Code === extendedData?.dexterity) ?? null);
    setFacialHairStyle(ndxData?.NDX_PersonHairStyleCodeType?.find((x) => x.Code === extendedData?.facialHairStyle) ?? null);
    setSpeech(ndxData?.NDX_PersonSpeechCodeType?.find((x) => x.Code === extendedData?.speech) ?? null);
    setBuild(ndxData?.NDX_PersonBuildCodeType?.find((x) => x.Code === extendedData?.build) ?? null);
    setDental(ndxData?.NDX_PersonDentalCharacteristicCodeType?.find((x) => x.Code === extendedData?.dental) ?? null);
    setSkinTone(ndxData?.NDX_SKINCodeType?.find((x) => x.Codes === extendedData?.skinTone) ?? null);
    setSelectedViolations(data?.victimViolation ?? []);

    setSelectedViolationIds(new Set(data?.victimViolation?.map(v => v.data.violationKey)) ?? new Set());
    setVictimSuspectRelationship(data?.victimSuspectRelationships ?? []);

    // Handle injury fields
    if (data?.injury && data?.injury?.length > 0) {
      await setInjury1(data?.injury[0] ?? null);
      await setInjury2(data?.injury[1] ?? null);
      await setInjury3(data?.injury[2] ?? null);
      await setInjury4(data?.injury[3] ?? null);
      await setInjury5(data?.injury[4] ?? null);
    }

    // Handle circumstance fields
    await setCircumstance1(
      data?.circumstance?.length > 0
        ? data.circumstance[0]
        : null
    );

    await setCircumstance2(
      data?.circumstance?.length > 1
        ? data.circumstance[1]
        : null
    );
    setJustifiableHomicideFactor(data?.justifiableHomicideFactor ?? null);

    setSmtList(
      data?.SMTs?.length > 0
        ? data.SMTs.map((item) => ({
          ...item,
          isEdit: false, // Enable edit mode for existing SMTs
          fileId: item.fileId || uuidv4(), // Ensure fileId exists
        }))
        : [
          {
            type: null,
            location: null,
            description: '',
            photo: null,
            fileId: null,
            isEdit: true,
          },
        ]
    );

    setIdTypeList(
      data?.Id?.length > 0
        ? data.Id.map((item) => ({
          ...item,
          isEdit: false
        }))
        : [{
          Type: null,
          Value: null,
          Country: null,
          State: null,
          IssueAuthority: "",
          IssuedDate: null,
          ExpireDate: null,
          Revoked: false,
          Notes: "",
          isEdit: true
        }]
    )

  };

  const setEditControlValue = (data) => {
    setCommonPersonValues(data);
  };

  const setControlValue = (data) => {
    // Only set form values if we're in the correct tab
    if (
      (tabValue === 2 && data?.itemFrom === "Local") ||
      (tabValue === 3 && data?.itemFrom === "Global") ||
      (tabValue === 5 && data?.itemFrom === "Recent")
    ) {
      setCommonPersonValues(data);
    }
    // If we're in manual entry tab or wrong search tab, clear the form
    else if (
      tabValue === 4 ||
      (tabValue === 2 && data?.itemFrom === "Local") ||
      (tabValue === 3 && data?.itemFrom === "Global") ||
      (tabValue === 5 && data?.itemFrom === "Recent")
    ) {
      clearFormValues();
    }
  };

  const clearFormValues = () => {
    // Reset all form values to empty
    setTitle(null);
    setValue("LastName", "");
    setValue("FirstName", "");
    setValue("MiddleName", "");
    setSuffix(null);
    // Set AgeType to DOB
    const dobOption = ageTypes?.find((x) => x.Code === "DB") ?? null;
    setValue("AgeType", dobOption);
    setAgeType(dobOption);
    setValue("DateOfBirth", null);
    setValue("Age", "");
    setValue("Height", "");
    setValue("Weight", "");
    setValue("ageFrom", "");
    setValue("ageTo", "");
    setValue("clothing", "");
    setValue("PhoneNumbers", [{ Type: null, Value: null, Extension: null, }]);
    setValue("Emails", [{ Value: null, Type: null }]);
    setValue("SocialMedia", [{ Platform: null, Handle: null, CustomUrl: null }]);
    setValue("Id", [
      {
        Value: "",
        Type: "",
        Country: "",
        State: "",
        IssueAuthority: "",
        IssuedDate: null,
        ExpireDate: null,
        Revoked: false,
        RevokedDate: null,
        Notes: "",
      },
    ]);
    setRaceValue(null);
    setSexValue(null);
    setEthnicityValue(null);
    setEyeColorValue(null);
    setHairColor(null);

    // Clear extended form values if they exist
    setHairLength(null);
    setEyeWear(null);
    setHairStyle(null);
    setDemeanor(null);
    setFacialHairColor(null);
    setDexterity(null);
    setFacialHairStyle(null);
    setSpeech(null);
    setBuild(null);
    setDental(null);
    setSkinTone(null);

    // Reset injury fields - set injury1 to "N" (No Injury) by default
    setInjury1(ndxData?.NDX_InjuryCategoryCodeType?.filter((x) => x.NIBRSCode === "N")[0] || null);
    setInjury2(null);
    setInjury3(null);
    setInjury4(null);
    setInjury5(null);
    setPersonAddressControlValue({});
    setResidence(
      ndxData?.NDX_ResidentCodeType
        ? ndxData?.NDX_ResidentCodeType?.filter((x) => x.Code === "U")[0] ||
        null
        : null
    );
    setUSCitizen(USCitizenOptions?.filter((x) => x.Code === "Y")[0] || null);
    setArrestDate(new Date());
    setLegalAlien(null);
    setNationality(null);

    setJuvenileDisposition(null);
    setVictimSuspectRelationship([]);

    //Reset Leoka form values
    setValue("leokaActivity", "");
    setValue("leokaOfficerAssignment", "");
    setValue("leokaCircumstance", "");
    setValue("leokaORI", "");
  };

  const ClearAll = () => {
    clearFormValues();
    setSearchData(null);
    dispatch(clearPersonInvolmentTagsHistory());
    SelectedAddress = {};
    setAddressId(null);
    setUniqueID(null);
    setPersonIdValue(null);
    setSendUpdateRequest(false);
    setOutOfJurisdiction(false);
    setAddressSelectedFromAutoComplete(null);
    dispatch(clearPersonhistory());
    dispatch(ClearPersonEntityData());
    dispatch(ClearAddressEntityData());
    dispatch(setAddressValidated({ validate: false, unableToValidate: true }));
    setEditData(null);
    setCheckData([]);
    setButtonEditFlag(false);
    selectedOldPersonObjValue = null;
    setDisplayExtendedForm(false);
    setTabValue(2);
    setSelectedViolations([]);
    setSelectedViolationIds(new Set());

    // Reset circumstance fields
    setCircumstance1(null);
    setCircumstance2(null);
    setJustifiableHomicideFactor(null);
    setIsVictim(false);
    setIsVictimOrSuspect(false);
    setIsVictimAndSuspect(false);

    setSmtList
      ([{
        type: null,
        location: null,
        description: '',
        photo: null,
        fileId: null,
        isEdit: true,
      }
      ]);

    setIdTypeList([{
      Type: null,
      Value: null,
      Country: null,
      State: null,
      IssueAuthority: "",
      IssuedDate: null,
      ExpireDate: null,
      Revoked: false,
      Notes: "",
    }])
  };

  useEffect(() => {
    if (formState.errors && Object.keys(formState.errors).length > 0) {
      console.log("Form Errors:", formState.errors);
    }
  }, [formState]);

  const isIdEntryEmpty = (item) => {
    return (
      //!item?.Type &&
      !item?.Value &&
      !item?.Country &&
      !item?.State &&
      !item?.IssueAuthority &&
      !item?.IssuedDate &&
      !item?.ExpireDate &&
      !item?.Revoked &&
      !item?.Notes
    );
  };

  const isSMTEntryEmpty = (item) => {
    return (
      !item?.type &&
      !item?.location &&
      !item?.description
    );
  };

  const onSubmit = (model) => {

    const formData = new FormData();
    // Important: Only append raw File or Blob objects to FormData
    smtList?.forEach((file) => {
      if (file.photo instanceof File) {
        formData.append("files", file.photo); // append the File object
        formData.append(`metadata`, JSON.stringify({ fileId: file.fileId, name: file.photo.name }));
      }
    });

    formDataRef.current = formData;

    const uniqueId = editFlag
      ? uniqueID
      : personKey;

    const formatAddress = (data) => ({
      _id: addressId,
      uniqueId: data.addUniqueId !== "" ? data.addUniqueId : uniqueId,
      Address1: checkValueEmptyOrNull(data.address.Address1),
      Address2: checkValueEmptyOrNull(data.address.Address2),
      City: checkValueEmptyOrNull(data.address.City),
      State: checkValueEmptyOrNull(data.address?.State || data.State),
      Post_Code: checkValueEmptyOrNull(data.address?.Post_Code || data.Post_Code),
      Add_Number: checkValueEmptyOrNull(data.address?.Add_Number || data.Add_Number),
      AddNum_Suf: checkValueEmptyOrNull(data.address?.AddNum_Suf || data.AddNum_Suf),
      St_PreDir: checkValueEmptyOrNull(data.address?.St_PreDir || data.St_PreDir),
      St_PreTyp: checkValueEmptyOrNull(data.address?.St_PreTyp || data.St_PreTyp),
      St_Name: checkValueEmptyOrNull(data.address?.St_Name || data.St_Name),
      St_PosTyp: checkValueEmptyOrNull(data.address?.St_PosTyp || data.St_PosTyp),
      St_PosDir: checkValueEmptyOrNull(data.address?.St_PosDir || data.St_PosDir),
      Building: checkValueEmptyOrNull(data.address?.Building || data.Building),
      PlaceType: checkValueEmptyOrNull(data.address?.PlaceType || data.PlaceType),
      Unit: checkValueEmptyOrNull(data.address?.Unit || data.Unit),
      Floor: checkValueEmptyOrNull(data.address?.Floor || data.Floor),
      Post_Comm: checkValueEmptyOrNull(data.address?.Post_Comm || data.Post_Comm),
      County: checkValueEmptyOrNull(data.address?.County || data.County),
      PostCodeEx: checkValueEmptyOrNull(data.address?.PostCodeEx || data.PostCodeEx),
    });

    const formatAddressString = (data) =>
      [
        data?.Address1,
        data?.Address2,
        data?.City,
        data?.State,
        data?.Post_Code,
        data?.Add_Number,
        data?.AddNum_Suf,
        data?.St_PreDir,
        data?.St_PreType,
        data?.St_Name,
        data?.St_PosTyp,
        data?.St_PosDir,
        data?.Building,
        data?.PlaceType,
        data?.Unit,
        data?.Floor,
        data?.Post_Comm,
        data?.State,
        data?.County,
        data?.Post_Code,
        data?.PostCodeEx,
      ]
        .map(checkValueEmptyOrNull)
        .join(", ");

    const formatPersonData = (data, address, isEdit = false) => ({
      personId: personIdValue,
      PersonKey: uniqueId,
      Title: checkValueEmptyOrNull(title ?? null),
      LastName: checkValueEmptyOrNull(data.LastName),
      FirstName: checkValueEmptyOrNull(data.FirstName),
      MiddleName: checkValueEmptyOrNull(data.MiddleName),
      Suffix: checkValueEmptyOrNull(suffix ?? null),
      Race: checkValueEmptyOrNull(raceValue?.Code ?? null),

      AgeType: checkValueEmptyOrNull(model?.AgeType?.Code ?? null),
      DateOfBirth: checkValueEmptyOrNull(model?.DateOfBirth),
      Age: checkValueEmptyOrNull(model?.Age),
      ageFrom: checkValueEmptyOrNull(model?.ageFrom),
      ageTo: checkValueEmptyOrNull(model?.ageTo),

      Sex: checkValueEmptyOrNull(sexValue?.Code ?? null),
      Ethnicity: checkValueEmptyOrNull(ethnicityValue?.Code ?? null),
      Height: checkValueEmptyOrNull(data.Height),
      Weight: checkValueEmptyOrNull(data.Weight),
      Hair: checkValueEmptyOrNull(hairColor?.Code ?? null),
      Eyes: checkValueEmptyOrNull(eyeColorValue?.Code ?? null),
      PhoneNumbers:
        (data.PhoneNumbers || [])
          // Filter out records where all fields (Type, Value, Extension) are null, empty, or undefined
          .filter(
            (item) =>
              item &&
              Object.values(item).some((v) => v !== null && v !== "" && v !== undefined)
          )
          .map((item) => ({
            Value: item.Value,
            Type: item.Type?.name,
            Extension: item?.Extension,
          })),


      Emails:
        (data?.Emails || [])
          // Filter out records where all fields (Type, Value) are null, empty, or undefined
          .filter(
            (item) =>
              item &&
              Object.values(item).some((v) => v !== null && v !== "" && v !== undefined)
          )
          .map((item) => ({
            Value: item.Value,
            Type: item.Type?.name,
          })),

      SocialMedia:
        (data?.SocialMedia || [])
          // Filter out records where all fields (Type, Value) are null, empty, or undefined
          .filter(
            (item) =>
              item &&
              Object.values(item).some((v) => v !== null && v !== "" && v !== undefined)
          )
          .map((item) => ({
            Platform: item.Platform?.name || "",
            Handle: item.Handle,
            CustomUrl: item.CustomUrl,
          })),

      Id: idTypeList?.filter((item) => !isIdEntryEmpty(item)) || [],
      involTagsData: checkData,
      incidentId: selectedIncidentCall._id,
      code: props.code,
      ResidenceAddress: address,
      residence: residence,
      USCitizen: USCitizen,
      arrestDate: showArresteeInfo === true ? arrestDate : null,
      legalAlien: legalAlien,
      nationality: nationality,
      arresteeArmed: getSelectedWeaponDetails(),
      juvenileDisposition: juvenileDisposition,
      arrestType: arrestType,
      multipleArresteeSegmentIndicator: multipleArresteeSegmentIndicator,
      isEdit,
      victimViolation: selectedViolations,
      victimSuspectRelationships: victimSuspectRelationship || {}, // Add the suspect relationships
      injury: [injury1, injury2, injury3, injury4, injury5],
      circumstance: [circumstance1, circumstance2],
      justifiableHomicideFactor: justifiableHomicideFactor,
      SMTs: smtList?.filter((item) => !isSMTEntryEmpty(item)) || [],
    });

    const PersonAddress = formatAddress(model);
    const OldPersonAddress = formatAddressString(SelectedAddress);
    const NewPersonAddress = formatAddressString(model.address);

    let incidentHistory = null;
    let personHistoryToAdd = null;
    let oldValue = null;

    //For Incident History Add
    const NewPersonData = formatPersonData(model, NewPersonAddress);

    if (personIdValue && selectedOldPersonObjValue) {
      oldValue = formatPersonData(selectedOldPersonObjValue, OldPersonAddress);
      if (oldValue.PhoneNumbers || NewPersonData.PhoneNumbers) {
        let arr =
          Array.isArray(oldValue?.PhoneNumbers) &&
            oldValue.PhoneNumbers.length > 0
            ? oldValue.PhoneNumbers?.map(
              (x) => `${x.Type}:${x.Extension} ${x.Value}`
            ).join(", ")
            : null;

        oldValue.PhoneNumbers = arr;
        let arr2 =
          Array.isArray(NewPersonData?.PhoneNumbers) &&
            NewPersonData.PhoneNumbers.length > 0
            ? NewPersonData.PhoneNumbers?.map(
              (x) => `${x.Type}:${x.Extension} ${x.Value}`
            ).join(", ")
            : null;

        NewPersonData.PhoneNumbers = arr2;
      }
      if (oldValue.Emails || NewPersonData.Emails) {
        let email =
          Array.isArray(oldValue?.Emails) && oldValue.Emails.length > 0
            ? oldValue.Emails?.map((x) => `${x.Type}:${x.Value}`).join(", ")
            : null;

        oldValue.Emails = email;
        let email2 =
          Array.isArray(NewPersonData?.Emails) &&
            NewPersonData.Emails.length > 0
            ? NewPersonData.Emails?.map((x) => `${x.Type}:${x.Value}`).join(
              ", "
            )
            : null;

        NewPersonData.Emails = email2;
      }
      if (oldValue.Id || NewPersonData.Id) {
        let id =
          Array.isArray(oldValue?.Id) && oldValue.Id.length > 0
            ? oldValue.Id?.map(
              (x) =>
                `${x.Type}:${x.Value} ${x.Country} ${x.State} ${x.IssueAuthority} ${x.IssuedDate} ${x.ExpireDate} ${x.Revoked} ${x.RevokedDate} ${x.Notes}`
            ).join(", ")
            : null;

        oldValue.Id = id;
        let id2 =
          Array.isArray(NewPersonData?.Id) && NewPersonData.Id.length > 0
            ? NewPersonData.Id?.map(
              (x) =>
                `${x.Type}:${x.Value} ${x.Country} ${x.State} ${x.IssueAuthority} ${x.IssuedDate} ${x.ExpireDate} ${x.Revoked} ${x.RevokedDate} ${x.Notes}`
            ).join(", ")
            : null;

        NewPersonData.Id = id2;
      }
      const personHistory = checkDifferentObject(oldValue, NewPersonData);
      incidentHistory = checkHistory(oldValue, NewPersonData);

      personHistoryToAdd =
        personHistory && Object.keys(personHistory).length
          ? {
            fieldChanged: Object.keys(personHistory),
            oldValues: Object.values(personHistory),
            modifiedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
          }
          : {};
    }

    let InvolvementTagsFlagData = {};
    if (editFlag && selectedOldPersonObjValue) {
      const oldInvolvementTags =
        selectedOldPersonObjValue?.involTagsData &&
          Array.isArray(selectedOldPersonObjValue.involTagsData)
          ? selectedOldPersonObjValue.involTagsData.join(", ")
          : "";
      const newInvolvementTags = checkData?.join(", ");
      const InvolvementTagsFlag = oldInvolvementTags !== newInvolvementTags;
      if (InvolvementTagsFlag) {
        InvolvementTagsFlagData = {
          oldInvolvementTags: oldInvolvementTags,
          newInvolvementTags: newInvolvementTags,
        };
      }
    }

    const PersonData = formatPersonData(model, PersonAddress);
    PersonData.isEdit =
      oldValue !== null
        ? JSON.stringify(oldValue) !== JSON.stringify(NewPersonData) &&
        oldValue.personId != null
        : false;

    if (!validate && !unableToValidate) {
      return ShowErrorMessage(t("addressValidateMsg"));
    }

    const extendedData = {
      hairLength: hairLength?.Code ?? "",
      eyeWear: eyeWear?.Code ?? "",
      hairStyle: hairStyle?.Code ?? "",
      demeanor: demeanor?.Demeanor ?? "",
      facialHairColor: facialHairColor?.Code ?? "",
      dexterity: dexterity?.Code ?? "",
      facialHairStyle: facialHairStyle?.Code ?? "",
      speech: speech?.Code ?? "",
      build: build?.Code ?? "",
      dental: dental?.Code ?? "",
      skinTone: skinTone?.Codes ?? "",
      clothing: model.clothing ?? "", // Use form data
      injury1: injury1?.NIBRSCode ?? "",
      injury2: injury2?.NIBRSCode ?? "",
      injury3: injury3?.NIBRSCode ?? "",
      injury4: injury4?.NIBRSCode ?? "",
      injury5: injury5?.NIBRSCode ?? "",
      circumstance1: circumstance1 ?? null,
      circumstance2: circumstance2 ?? null,
      justifiableHomicideFactor: justifiableHomicideFactor ?? null,
    };

    PersonData.addressValidate = validate;
    PersonData.addressUnableValidate = unableToValidate;
    PersonData.extendedData = extendedData;
    PersonData.LEOKAInformation = getLEOKAInformation({
      model,
      activities: ndxData?.NDX_LEOKAActivityCategoryNDExCodeType,
      officerAssignments: ndxData?.NDX_LEOKAOfficerAssignmentCategoryCodeType,
      circumstances: ndxData?.NDX_LEOKACircumstanceCategoryCodeType,
    });

    dispatch(
      createIncidentPerson(
        formData,
        PersonData,
        user,
        personHistoryToAdd,
        OfficeAddress,
        editFlag,
        InvolvementTagsFlagData,
        incidentHistory,
        NewPersonData
      )
    );

    if (sendUpdateRequest || outOfJurisdiction) {
      const generateAddressChangeRequest = () => {
        if (addressSelectedFromAutoComplete) {
          const changes = checkHistory(
            addressSelectedFromAutoComplete,
            PersonAddress
          );
          return {
            addressId: addressSelectedFromAutoComplete._id,
            fieldChanged: Object.keys(changes),
            oldValues: Object.values(changes).map((change) => change.oldValue),
            newValues: Object.values(changes).map((change) => change.newValue),
            updatedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
            updatedOn: new Date(),
            updateAddress: "Fields",
            state: agencyState.state,
            county: agencyState.county,
            status: "Pending",
            outOfJurisdiction: !!outOfJurisdiction,
          };
        } else {
          return {
            addressId: "",
            fieldChanged: Object.keys(PersonAddress),
            oldValues: [],
            newValues: Object.values(PersonAddress),
            updatedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
            updatedOn: new Date(),
            updateAddress: "New Address",
            state: agencyState.state,
            county: agencyState.county,
            status: "Pending",
            outOfJurisdiction: !!outOfJurisdiction,
          };
        }
      };
      const textfieldState =
        addressSelectedFromAutoComplete?.State ?? PersonAddress.State;
      if (agencyState.state === textfieldState) {
        const body = generateAddressChangeRequest();
        if (body.fieldChanged.length > 0) {
          dispatch(addMasterAddressRequest(body));
        } else {
          ShowErrorMessage(t("addAddress"));
        }
      } else {
        ShowErrorMessage(t("stateMsg"));
      }
    }

    handleClose();
  };

  const ShowErrorMessage = (message) => {
    dispatch(
      showMessage({
        message: message,
        autoHideDuration: 2000,
        anchorOrigin: { vertical: "top", horizontal: "center" },
        variant: "warning",
      })
    );
  }

  let violationConvertData = [];
  if (
    !isEmptyOrNull(selectedIncidentCall) &&
    checkValueEmptyOrNull(violationMappingJson)
  ) {
    if (!isEmptyOrNull(selectedIncidentCall?.incidentViolations)) {
      violationConvertData = formatViolationSearchData(
        selectedIncidentCall?.incidentViolations,
        violationMappingJson
      );

      if (ndxData?.nibrsCodes) {
        // Filter violations based on NIBRS code comparison
        violationConvertData = violationConvertData.filter(violation =>
          isViolationAllowed(violation, ndxData?.nibrsCodes)
        );
      }
    }
  }

  const InvolvementTagCall = (value) => {
    setCheckData(value);
    const shouldShowArresteeInfo = value.some((tag) =>
      tag.includes("ARRESTEE")
    );

    const tmpShowLEOKAInfo =
      value.some((tag) => /victim$/i.test(tag)) &&
      value.some((tag) => /law enforcement$/i.test(tag));

    setShowArresteeInfo(shouldShowArresteeInfo);
    setShowLEOKAInfo(tmpShowLEOKAInfo);

    const shouldShowExtendedForm = value.some(
      (tag) => tag.includes("SUSPECT") || tag.includes("ARRESTEE")
    );
    setDisplayExtendedForm(shouldShowExtendedForm);
    const isPersonVictim = value.some((tag) => tag.includes("VICTIM"));
    setIsVictim(isPersonVictim);
    if (!isPersonVictim) {
      setSelectedViolations([]);
      setSelectedViolationIds(new Set());

      // Reset injury fields if the person is no longer a victim
      setInjury1(ndxData?.NDX_InjuryCategoryCodeType?.filter((x) => x.NIBRSCode === "N")[0] || null);
      setInjury2(null);
      setInjury3(null);
      setInjury4(null);
      setInjury5(null);

      // Reset circumstance fields
      setCircumstance1(null);
      setCircumstance2(null);
      setJustifiableHomicideFactor(null);
    }
    const isPersonSuspectAndVictim = value.some(
      (tag) => tag.includes("SUSPECT")
    ) && value.some(
      (tag) => tag.includes("VICTIM")
    );
    setIsVictimAndSuspect(isPersonSuspectAndVictim);
    //TODO: Need to verify this
    // if (isPersonSuspectAndVictim) {
    //   setVictimSuspectRelationship(ndxData?.RelationshipofVictim?.find(x => x.FacetValue === "VO") ?? []);
    // } else {
    //   setVictimSuspectRelationship(victimSuspectRelationship);
    // }
    const isPersonSuspectOrVictim = value.some(
      (tag) => tag.includes("SUSPECT")
    ) || value.some(
      (tag) => tag.includes("VICTIM")
    );
    setIsVictimOrSuspect(isPersonSuspectOrVictim);

    const tmpShowOtherAgeTypeOptions = value?.some(
      (tag) =>
        tag.includes("VICTIM") ||
        tag.includes("ASSOCIATED") ||
        tag.includes("PASSENGER")
    );
    setShowOtherAgeTypeOptions(tmpShowOtherAgeTypeOptions && !shouldShowExtendedForm);
  };

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleChange1 = (panel) => (event, isExpanded) => {
    setExpandedTags(isExpanded ? panel : false);
  };

  useEffect(() => {
    setLoading(isLoadingValue);
  }, [isLoadingValue]);

  const hideTextBoxes = () => {
    setButtonEditFlag(false);
  };

  const SetControlEnterFlag = (value) => {
    controlEnterFlag = value;
  };

  const handleOnSelect = (item) => {
    if (item.itemFrom === "Recent") {
      setTabValue(5); // Set to Recent tab
      const itemWithSource = {
        ...item,
        itemFrom: "Recent",
      };
      setSearchData(itemWithSource);
    } else {
      // Your existing logic for other sources
      const itemWithSource = {
        ...item,
        itemFrom:
          tabValue === 2
            ? "Local"
            : tabValue === 3
              ? "Global"
              : tabValue === 5
                ? "Recent"
                : null,
      };
      setSearchData(itemWithSource);
    }
  };

  const handleOnClear = () => {
    setSearchData(null);
  };

  const handleChangeAddressValidate = (event) => {
    dispatch(
      setAddressValidated({
        validate: event.target.checked,
        unableToValidate: false,
      })
    );
  };

  const handleChangeAddressUnableToValidate = (event) => {
    dispatch(
      setAddressValidated({
        validate: false,
        unableToValidate: event.target.checked,
      })
    );
  };

  const getParsedHeight = (rawHeight) => {
    let displayHeight = null;

    if (rawHeight > 0 && rawHeight < 108) {
      const { feet, inches } = getFeetAndInches(rawHeight);

      if (feet <= 0) {
        displayHeight = t("heightInches", { inches });
      }

      if (feet > 0 && inches <= 0) {
        displayHeight = t("heightFeet", { feet });
      }

      if (feet > 0 && inches > 0) {
        displayHeight = t("heightFeetInches", { feet, inches });
      }
    } else {
      const matches = /^(\d)(\d\d)$/.exec(rawHeight);

      if (matches) {
        const feet = parseInt(matches[1]);
        const inches = parseInt(matches[2]);

        if (feet < 9 && inches < 12) {
          setValue("Height", feet * 12 + inches);
        }
      }
    }

    if (displayHeight) {
      return <div className="m-8 text-sm">{displayHeight}</div>;
    }

    return (
      <div className="m-8 text-sm text-red-600">{t("invalidHeightEntry")}</div>
    );
  };

  const parsedHeight = useMemo(
    () => (height ? getParsedHeight(height) : null),
    [height]
  );

  useEffect(() => {
    if (tabValue === 2) {
      if (searchData?.itemFrom === "Local") {
        setSearchedData(searchData);
      }
      if (searchInputRef.current) {
        const input = searchInputRef.current.querySelector("input");
        if (input) {
          input.focus();
        }
      }
    }
    if (tabValue === 3) {
      if (searchData?.itemFrom === "Global") {
        setSearchedData(searchData);
      }
      if (searchGlobalInputRef.current) {
        const input = searchGlobalInputRef.current.querySelector("input");
        if (input) {
          input.focus();
        }
      }
    }
    if (tabValue === 4) {
      clearFormValues();
      if (lastNameInputRef.current) {
        lastNameInputRef.current.focus();
      }
    }
  }, [tabValue]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (searchInputRef.current) {
          const inputElement = searchInputRef.current.querySelector("input"); // Find the input element
          if (inputElement) inputElement.focus();
        }
      }, 100);
    }
  }, [open]);

  useEffect(() => {
    let updatedPersonList = [];

    if (isVictimOrSuspect) {
      if (isVictim) {
        // Get all suspects
        updatedPersonList = selectedIncidentCall?.incidentPersons?.filter(person =>
          person.involTagsData?.some(tag => tag.includes("SUSPECT"))
        ) || [];
      } else {
        // Get all victims
        updatedPersonList = selectedIncidentCall?.incidentPersons?.filter(person =>
          person.involTagsData?.some(tag => tag.includes("VICTIM"))
        ) || [];
      }

      // Set the personList variable
      personList = updatedPersonList;
    }

    if (isVictimAndSuspect && editData?.PersonKey) {
      // If the person is both victim and suspect

      // Create a self-relationship with VO (Offender) relationship
      const selfRelationship = ndxData?.RelationshipofVictim?.find(x => x.FacetValue === "VO");

      if (selfRelationship) {
        // Create a copy of the relationship object
        const newRelationship = {
          ...selfRelationship,
          victimKey: editData.PersonKey,
          suspectKey: editData.PersonKey
        };

        // Update the relationship array
        setVictimSuspectRelationship(prevRelationships => {
          // Check if this self-relationship already exists
          const existingRelationship = prevRelationships.find(
            rel => rel.victimKey === editData.PersonKey && rel.suspectKey === editData.PersonKey
          );

          if (existingRelationship) {
            // If it exists, don't add it again
            return prevRelationships;
          } else {
            // If it doesn't exist, add it
            return [...prevRelationships, newRelationship];
          }
        });
      }

      // Also add the current person to the personList if they're not already there
      if (isVictim && !personList.some(person => person.PersonKey === editData.PersonKey)) {
        personList = [...personList, editData];
      }
    }
  }, [isVictimOrSuspect, isVictimAndSuspect, editData, selectedIncidentCall, ndxData]);

  const handleOnClearAddress = () => {
    setAddressSelectedFromAutoComplete(null);
    setPersonAddressControlValue({});
  };

  const handleOnSelectAddress = (data) => {
    setAddressSelectedFromAutoComplete(data);
    setPersonAddressControlValue(data);
  };

  const handleCheckBox = () => {
    setSendUpdateRequest(!sendUpdateRequest);
  };

  const handleJurisdictionCheckBox = () => {
    setOutOfJurisdiction(!outOfJurisdiction);
  };

  const handleTabChange = (newValue) => {
    setTabValue(newValue);
  };

  // Watch these fields for changes and run handleAgeChange for juvenile disposition
  const ageFrom = watch("ageFrom");
  const ageTo = watch("ageTo");
  const age = watch("Age");
  const dateOfBirth = watch("DateOfBirth");
  useEffect(() => {
    if (ageFrom !== undefined && ageTo !== undefined && ageFrom !== "" && ageTo !== "") {
      handleAgeChange(ageFrom, ageTo);
    }
  }, [ageFrom, ageTo]);

  useEffect(() => {
    if(age && age !== '' && dateOfBirth && dateOfBirth !== '') {
      if(age < 18) {
        setShowJuvenileDisposition(true);
      }
    }
  }, [age, dateOfBirth]);

  // Existing Event Handler
  const handleAgeChange = (ageFrom, ageTo) => {
    const minAge = Number(ageFrom);
    const maxAge = Number(ageTo);
    // Show Juvenile Disposition if under 18
    if (maxAge > minAge) {
      if (shouldEnableJuvenileDisposition(minAge, maxAge)) {
        setShowJuvenileDisposition(true);
      } else {
        setShowJuvenileDisposition(false);
      }
    } else {
      setShowJuvenileDisposition(false);
    }
  };

  // Function to determine if Juvenile Disposition should be shown
  function shouldEnableJuvenileDisposition(minAge, maxAge) {
    // Calculate truncated average age from range
    const averageAge = (minAge + maxAge) / 2;
    const age = Math.floor(averageAge); // Truncate decimal part
    // Return whether juvenile disposition should be enabled
    return age < 18;
  }

  const handleToggle = (violation) => {
    const key = violation.data.violationKey;

    // Create new Set and Array for updated values
    const updatedIds = new Set(selectedViolationIds);
    let updatedViolations = [...selectedViolations];

    if (updatedIds.has(key)) {
      updatedIds.delete(key);
      updatedViolations = updatedViolations.filter(
        (v) => v.data.violationKey !== key
      );
    } else {
      updatedIds.add(key);
      updatedViolations.push(violation);
    }

    // Update both states
    setSelectedViolationIds(updatedIds);
    setSelectedViolations(updatedViolations);

    if (updatedIds.size === 0) {
      setSelectedViolations([]);
    }
  };

  // Reset injury and circumstance fields when selected violations change
  useEffect(() => {
    // If the victim doesn't have any of the NIBRS codes that require injury fields,
    // reset the injury fields to default values
    if (selectedViolations.length > 0) {
      const result = shouldShowInjuryFields(selectedViolations);
      if (!result) {
        setInjury1(ndxData?.NDX_InjuryCategoryCodeType?.filter((x) => x.NIBRSCode === "N")[0] || null);
        setInjury2(null);
        setInjury3(null);
        setInjury4(null);
        setInjury5(null);
      }
      // Reset circumstance fields
      setCircumstance1(null);
      setCircumstance2(null);
      setJustifiableHomicideFactor(null);
    }
  }, [selectedViolations, ndxData?.NDX_InjuryCategoryCodeType]);

  // Add a handler for relationship changes
  const handleRelationshipChange = (value) => {
    const updatedRelationship = victimSuspectRelationship.filter(
      (rel) =>
        !(
          rel.victimKey === value.victimKey &&
          rel.suspectKey === value.suspectKey
        )
    );

    // Add the new value
    updatedRelationship.push(value);

    setVictimSuspectRelationship(updatedRelationship);
  };

  const manualEntry = () => {
    return (
      <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
        <Grid container spacing={1} className="mb-8">
          <Grid item xs={12} sm={12} md={1.3} lg={1.3} xl={1.3}>
            <CommonAutoComplete
              value={title}
              parentCallback={onChangeTitle}
              options={ndxData?.titles || []}
              fieldName={t("title")}
              optionLabel={"Description"}
              onKeyDown={handleKeyDown}
              required={true}
            />
          </Grid>
          <FormTextField
            name="LastName"
            label={t("lastName")}
            control={control}
            inputRef={lastNameInputRef}
            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
          />
          <FormTextField
            name="FirstName"
            label={t("firstName")}
            control={control}
            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
          />
          <FormTextField
            name="MiddleName"
            label={t("middleName")}
            control={control}
            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
          />
          <Grid item xs={12} sm={12} md={1.2} lg={1.2} xl={1.2}>
            <CommonAutoComplete
              value={suffix}
              parentCallback={onChangeSuffix}
              options={ndxData?.suffix || []}
              fieldName={t("suffix")}
              optionLabel={"Description"}
              onKeyDown={handleKeyDown}
              required={true}
            />
          </Grid>
          {tabValue !== 4 && editData === null && (
            <Grid item xs={12} sm={12} md={0.5} lg={0.5} xl={0.5}>
              <Tooltip title="Close" placement="right">
                <IconButton onClick={hideTextBoxes} aria-label="show more">
                  <Icon>close</Icon>
                </IconButton>
              </Tooltip>
            </Grid>
          )}
        </Grid>

        {/* Adddress fields */}
        <Grid container spacing={1} className="mb-8">
          <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
            <ErrorBoundary
              FallbackComponent={(props) => (
                <ErrorPage {...props} componentName="ReactAutoCompleteSearch" />
              )}
              onReset={() => { }}
            >
              <CommonAddressReactAutoComplete
                onSelect={handleOnSelectAddress}
                handleClear={handleOnClearAddress}
              />
            </ErrorBoundary>
          </Grid>
        </Grid>

        {!addressSelectedFromAutoComplete && <BasicAddressForm />}

        {/* <Grid container spacing={1} className="mb-8">
          <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={sendUpdateRequest}
                  onChange={handleCheckBox}
                />
              }
              label={t("sendUpdateRequest")}
            />
          </Grid>
        </Grid> */}
        {/* End of address fields */}

        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("basicDescription")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <BasicDescriptionForm
                showOtherAgeTypeOptions={showOtherAgeTypeOptions}
                setShowJuvenileDisposition={setShowJuvenileDisposition}
                ndxData={ndxData}
                raceValue={raceValue}
                onChangeRace={onChangeRace}
                sexValue={sexValue}
                onChangeSex={onChangeSex}
                ethnicityValue={ethnicityValue}
                onChangeEthnicity={onChangeEthnicity}
                hairColor={hairColor}
                onChangeHairColor={onChangeHairColor}
                eyeColorValue={eyeColorValue}
                onChangeEyeColorValue={onChangeEyeColorValue}
                parsedHeight={parsedHeight}
                residence={residence}
                onChangeResidenceValue={onChangeResidenceValue}
                USCitizen={USCitizen}
                onChangeUSCitizenValue={onChangeUSCitizenValue}
                USCitizenOptions={USCitizenOptions}
                legalAlien={legalAlien}
                onChangeLegalAlien={onChangeLegalAlien}
                legalAlienOptions={legalAlienOptions}
                nationality={nationality}
                onChangeNationality={onChangeNationality}
              />
            </Grid>
          </Grid>
        </Box>

        {displayExtendedForm && (
          <ErrorBoundary
            FallbackComponent={(props) => (
              <ErrorPage {...props} componentName="ExtendedDescription" />
            )}
            onReset={() => { }}
          >
            <ExtendedDescription
              handleHairLength={handleHairLength}
              hairLength={hairLength}
              handleEyeWear={handleEyeWear}
              eyeWear={eyeWear}
              handleSkinTone={handleSkinTone}
              skinTone={skinTone}
              handleDental={handleDental}
              dental={dental}
              handleBuild={handleBuild}
              build={build}
              handleSpeech={handleSpeech}
              speech={speech}
              handleFacialHairStyle={handleFacialHairStyle}
              facialHairStyle={facialHairStyle}
              handleDexterity={handleDexterity}
              dexterity={dexterity}
              handleFacialHairColor={handleFacialHairColor}
              facialHairColor={facialHairColor}
              handleDemeanor={handleDemeanor}
              demeanor={demeanor}
              handleHairStyle={handleHairStyle}
              hairStyle={hairStyle}
              control={control} // Pass the parent's control
            />
          </ErrorBoundary>
        )}

        {showArresteeInfo && (
          <Box
            component="fieldset"
            sx={{
              border: "1px solid #ccc",
              padding: 2,
              borderRadius: "5px",
              marginBottom: 1,
            }}
          >
            <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
              {t("arrestInformation")}
            </legend>
            <Grid container spacing={1} className="mb-8">
              <FormDatePicker
                label={t("arrestDate")}
                value={arrestDate}
                onChange={(newDate) =>
                  setArrestDate(
                    newDate === null && newDate === undefined
                      ? new Date()
                      : new Date(newDate)
                  )
                }
                disableFuture={false} // Optional
                gridProps={{ xs: 12, sm: 3, md: 3, lg: 3, xl: 3 }}
              />

              <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                <CommonAutoComplete
                  value={arrestType}
                  parentCallback={onArrestType}
                  options={arresteeTypeOptions || []}
                  fieldName={t("arrestType")}
                  optionLabel={"Description"}
                  onKeyDown={handleKeyDown}
                />
              </Grid>

              <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                <CommonAutoComplete
                  value={multipleArresteeSegmentIndicator}
                  parentCallback={onMultipleArresteeSegmentIndicator}
                  options={USCitizenOptions || []}
                  fieldName={t("multipleArresteeSegmentIndicator")}
                  optionLabel={"Description"}
                  onKeyDown={handleKeyDown}
                />
              </Grid>

            </Grid>
            <Grid container spacing={1} className="mb-8">
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <ArrestArmed weaponList={ndxData?.NDX_ArresteeWeaponCodeType}
                  selectedWeapons={selectedWeapons}
                  onChange={handleWeaponChange}
                  fieldName={t("arresteeArmed")}
                />
              </Grid>
            </Grid>

            <Grid container spacing={1} className="mb-8">


              {showJuvenileDisposition && (
                <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                  <CommonAutoComplete
                    value={juvenileDisposition}
                    parentCallback={onJuvenileDisposition}
                    options={ndxData?.NDX_JuvenileDispositionCodeType || []}
                    fieldName={t("juvenileDisposition")}
                    optionLabel={"Description"}
                    onKeyDown={handleKeyDown}
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        )
        }

        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("phoneNumber")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <PhoneNumberTypes
                phoneNumbers={phoneNumbers}
                setPhoneNumbers={(val) => setValue("PhoneNumbers", val)}
                t={t}
                control={control}
                watch={watch}
                phoneNumberOptions={dropdownTypes?.PhoneData ?? []}
              />
            </Grid>
          </Grid>
        </Box>
        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("email")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <EmailTypes
                emailTypes={emailTypes}
                setEmailTypes={(val) => setValue("Emails", val)}
                t={t}
                control={control}
                watch={watch}
                emailTypesOptions={dropdownTypes?.EmailData ?? []}
              />
            </Grid>
          </Grid>
        </Box>
        {/* Social Media Section */}
        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("socialMedia")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>

              <SocialMediaTypes
                socialMediaTypes={socialMediaTypes}
                setSocialMediaTypes={(val) => setValue("SocialMedia", val)}
                t={t}
                control={control}
                watch={watch}
                socialMediaTypesOptions={dropdownTypes?.SocialMediaData ?? []}
              />
            </Grid>
          </Grid>
        </Box>
        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("idInfo")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <IdType
                idList={dropdownTypes.IdData}
                value={idTypeList}
                onChange={(updatedArray) => setIdTypeList(updatedArray)}
                countryList={countryList}
                stateList={stateList}
                defaultIdType={defaultIdType}
              />
            </Grid>
          </Grid>
        </Box>

        {
          isVictim && (
            <OffenseConnectedToVictim
              violationConvertData={violationConvertData}
              selectedViolationIds={selectedViolationIds}
              handleToggle={handleToggle}
              t={t}
            />
          )
        }

        {
          isVictim && selectedViolations.length > 0 && (
            <VictimCircumstances
              selectedViolations={selectedViolations}
              circumstance1={circumstance1}
              onCircumstance1Change={onCircumstance1Change}
              circumstance2={circumstance2}
              onCircumstance2Change={onCircumstance2Change}
              justifiableHomicideFactor={justifiableHomicideFactor}
              onJustifiableHomicideFactorChange={onJustifiableHomicideFactorChange}
              ndxData={ndxData}
              handleKeyDown={handleKeyDown}
              t={t}
            />
          )
        }

        {
          isVictimOrSuspect && (
            <VictimSuspectRelationship
              personList={personList}
              viewMode={isVictim ? "victim" : "suspect"}
              relationships={victimSuspectRelationship}
              onRelationshipChange={handleRelationshipChange}
              relationshipOptions={ndxData?.RelationshipofVictim || []}
              currentPerson={editData || {PersonKey: personKey}}
              selectedIncidentCall={selectedIncidentCall}
            />
          )
        }

        {
          isVictim && shouldShowInjuryFields(selectedViolations) && (
            <InjuryType
              injury1={injury1}
              onInjury1Change={onInjury1Change}
              injury2={injury2}
              onInjury2Change={onInjury2Change}
              injury3={injury3}
              onInjury3Change={onInjury3Change}
              injury4={injury4}
              onInjury4Change={onInjury4Change}
              injury5={injury5}
              onInjury5Change={onInjury5Change}
              getFilteredInjuryOptions={getFilteredInjuryOptions}
              ndxData={ndxData}
              handleKeyDown={handleKeyDown}
              t={t}
            />
          )
        }

        {
          showLEOKAInfo &&
          <LeokaInformation
            leokaActivityOptions={leokaActivityOptions}
            leokaCircumstanceOptions={leokaCircumstanceOptions}
            leokaOfficerAssignmentOptions={leokaOfficerAssignmentOptions}
          />
        }

        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            padding: 2,
            borderRadius: "5px",
            marginBottom: 1,
          }}
        >
          <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
            {t("SMTs")}
          </legend>
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <SMTFormComponent
                value={smtList}
                onChange={(updatedArray) => setSmtList(updatedArray)}
              />
            </Grid>
          </Grid>
        </Box>

        <Grid container spacing={1}>
          <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
            <FormGroup className="col-span-1">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={validate}
                    name="AddressValidated"
                    style={isAddressValidate ? focusStyle : {}}
                  />
                }
                label={t("addressValidated")}
              />
            </FormGroup>
          </Grid>
          <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
            <FormGroup className="col-span-1 whitespace-no-wrap">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={unableToValidate}
                    name="unabletoValidate"
                    onChange={handleChangeAddressUnableToValidate}
                    onFocus={() => setIsAddressUnableToValidate(true)}
                    onBlur={() => setIsAddressUnableToValidate(false)}
                    style={isAddressUnableToValidate ? focusStyle : {}}
                  />
                }
                label={t("unableToValidate")}
              />
            </FormGroup>
          </Grid>
        </Grid>
      </Grid >
    );
  };

  const displaySearchedData = () => {
    // Don't show anything in manual entry tab
    if (tabValue === 4) {
      return manualEntry();
    }

    // Map tab values to their corresponding itemFrom values
    const tabToItemMap = {
      2: "Local",
      3: "Global",
      5: "Recent",
    };

    const expectedItemFrom = tabToItemMap[tabValue];

    // Return null if tab not found in map or searchData doesn't match expected source
    if (!expectedItemFrom || searchData?.itemFrom !== expectedItemFrom) {
      return null;
    }

    return (
      <div className="flex flex-row justify-between">
        {editButtonFlag ? (
          <>{manualEntry()}</>
        ) : (
          <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ display: "flex" }} className="pb-4" >
            {searchData !== null && (
              <>
                <Grid item xs={12} sm={9} md={9} lg={9} xl={9} style={{ padding: '10px 20px 15px' }}>
                  <DisplayIncidentPerson SocialMediaData={dropdownTypes.SocialMediaData ?? []} isPdfView={false} element={searchData} index={0} isLabelView={true} />
                </Grid>
                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                  <FormGroup className="col-span-1">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={validate}
                          onChange={handleChangeAddressValidate}
                          name="AddressValidated"
                          onFocus={() => setIsAddressValidated(true)}
                          onBlur={() => setIsAddressValidated(false)}
                          style={isAddressValidated ? focusStyle : {}}
                        />
                      }
                      label={t("addressValidated")}
                    />
                  </FormGroup>
                  <FormGroup className="col-span-1 whitespace-no-wrap">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={unableToValidate}
                          onChange={handleChangeAddressUnableToValidate}
                          name="unabletoValidate"
                          onFocus={() => setIsUnabletoValidate(true)}
                          onBlur={() => setIsUnabletoValidate(false)}
                          style={isUnabletoValidate ? focusStyle : {}}
                        />
                      }
                      label={t("unableToValidate")}
                    />
                  </FormGroup>
                </Grid>
              </>
            )}
          </Grid>
        )}
      </div>
    );
  };

  // Memoize the RecentEntities component instance
  const RecentEntitiesComponent = useMemo(
    () => (
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="UserRecentEntities_Person" />
        )}
        onReset={() => { }}
      >
        <UserRecentEntities
          person={RecentPersonUsedEntities}
          address={RecentAddressUsedEntities}
          personSelected={handleOnSelect}
          addressSelected={setSelectedAddressEntity}
        />
      </ErrorBoundary>
    ),
    [RecentPersonUsedEntities, RecentAddressUsedEntities]
  );

  const handleNcicCancel = () => {
    setTabValue(2);
  };

  const handleNcicSave = (person, address) => {
    const personAddress = {
      City: isEmptyOrNull(address) ? "" : address.city,
      Post_Comm: isEmptyOrNull(address) ? "" : address.city,
      State: isEmptyOrNull(address) ? "" : address.state,
      Add_Number: isEmptyOrNull(address) ? "" : address.streetNumber,
      St_Name: person.ADDRESS ?? isEmptyOrNull(address) ? "" : address.streetName,
      Post_Code: isEmptyOrNull(address) ? "" : address.zip,
    }

    const PersonData = {
      personId: "",
      PersonKey: Date.now().toString(36) + Math.random().toString(36).substring(2),
      FirstName: person.FIRST_NAME ?? "",
      MiddleName: person.MIDDLE_NAME ?? "",
      LastName: person.LAST_NAME ?? person.NAM ?? "",
      Race: person.RACE ?? person.RAC,
      DateOfBirth: person.DOB,
      Sex: person.SEX,
      Height: person.HGT,
      Weight: person.WGT,
      Hair: person.HAIR,
      Eyes: person.EYE,
      PhoneNumbers: [],
      Emails: [],
      SocialMedia: [],
      Id: [],
      involTagsData: checkData,
      incidentId: selectedIncidentCall._id,
      code: props.code,
      ResidenceAddress: personAddress,
      SMTs: [],
    }

    dispatch(
      createIncidentPerson(
        null,
        PersonData,
        user,
        null,
        personAddress,
        false,
        {},
        null,
        PersonData
      )
    );

    handleClose();
  };

  return (
    <div>
      {loading && <CircularProgressLoader loading={loading} />}
      <Dialog
        fullWidth={true}
        maxWidth="lg"
        open={open}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle
          style={{ display: "flex", justifyContent: "space-between" }}
          id="responsive-dialog-title"
        >
          <div>
            {dialogtitle} {t("incidentPerson")}
          </div>
          <div className="display">
            <div>
              <IconButton onClick={handleClose} aria-label="show more">
                <Icon>close</Icon>
              </IconButton>
            </div>
          </div>
        </DialogTitle>
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            ref={formRef}
            autoSave={false}
            autoComplete={false}
          >
            <DialogContent
              dividers
              style={{ height: "calc(100vh - 200px)", overflow: "auto" }}
            >
              <Grid container spacing={1}>
                <Grid item xs={12}>
                  <ErrorBoundary
                    FallbackComponent={(props) => (
                      <ErrorPage {...props} componentName="InvolvementTags" />
                    )}
                    onReset={() => { }}
                  >
                    <InvolvementTags
                      involvmentarray={InvolvementTagCall}
                      checkData={checkData}
                      editFlag={editFlag}
                      setAgeType={setAgeType}
                    />
                  </ErrorBoundary>
                  {editData === null ? (
                    <>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {tabs.map(({ id, label }) => (
                          <Button
                            key={id}
                            variant="contained"
                            color={tabValue === id ? "secondary" : "primary"}
                            onClick={() => handleTabChange(id)}
                          >
                            {t(label)}
                          </Button>
                        ))}
                      </div>
                      {/* Dl Scan */}
                      {tabValue === 0 && (
                        <div className="mt-10">
                          <ErrorBoundary
                            FallbackComponent={(props) => (
                              <ErrorPage
                                {...props}
                                componentName="DrivingLicenses"
                              />
                            )}
                            onReset={() => { }}
                          >
                            <DrivingLicenses
                              SetControlEnterFlag={SetControlEnterFlag}
                            />
                          </ErrorBoundary>
                        </div>
                      )}
                      {/* NCIC search  */}
                      {tabValue === 1 && (
                        <div className="mt-10">
                          <ErrorBoundary
                            FallbackComponent={(props) => (
                              <ErrorPage
                                {...props}
                                componentName="NCICPersonSearchForm"
                              />
                            )}
                            onReset={() => { }}
                          >
                            <IncidentNcicPerson
                              onSave={handleNcicSave}
                              callId={0} incidentId={selectedIncidentCall?._id} handleCancel={handleNcicCancel}
                            />
                          </ErrorBoundary>
                        </div>
                      )}
                      {/* Local Search */}
                      {tabValue === 2 && (
                        <div className="mt-10">
                          <Grid container spacing={1} className="mb-8">
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-4" >
                              <div ref={searchInputRef}>
                                <ErrorBoundary
                                  FallbackComponent={(props) => (
                                    <ErrorPage
                                      {...props}
                                      componentName="ReactAutoCompleteSearch"
                                    />
                                  )}
                                  onReset={() => { }}
                                >
                                  <PersonSearchReactAutoComplete
                                    onSelect={handleOnSelect}
                                    handleClear={handleOnClear}
                                    code={props.code}
                                  />
                                </ErrorBoundary>
                              </div>
                            </Grid>
                          </Grid>
                          {displaySearchedData()}
                        </div>
                      )}
                      {/* Global Search */}
                      {tabValue === 3 && (
                        <div className="mt-10">
                          <Grid container spacing={1} className="mb-8">
                            <Grid
                              item
                              xs={12}
                              sm={12}
                              md={12}
                              lg={12}
                              xl={12}
                              className="pb-4"
                            >
                              <div ref={searchGlobalInputRef}>
                                <ErrorBoundary
                                  FallbackComponent={(props) => (
                                    <ErrorPage
                                      {...props}
                                      componentName="ReactAutoCompleteSearch"
                                    />
                                  )}
                                  onReset={() => { }}
                                >
                                  <PersonSearchReactAutoComplete
                                    onSelect={handleOnSelect}
                                    handleClear={handleOnClear}
                                    isGlobal={true}
                                    code={props.code}
                                  />
                                </ErrorBoundary>
                              </div>
                            </Grid>
                          </Grid>
                          {displaySearchedData()}
                        </div>
                      )}
                      {/* Manual Entry */}
                      {tabValue === 4 && (
                        <div className="mt-10">{manualEntry()}</div>
                      )}
                      {/* Recent List */}
                      {tabValue === 5 && (
                        <div className="mt-10">
                          <ErrorBoundary
                            FallbackComponent={(props) => (
                              <ErrorPage
                                {...props}
                                componentName="UserRecentEntities_Person"
                              />
                            )}
                            onReset={() => { }}
                          >
                            {RecentEntitiesComponent}
                            <br />
                            {displaySearchedData()}
                          </ErrorBoundary>
                        </div>
                      )}
                    </>
                  ) : (
                    <>{manualEntry()}</>
                  )}
                </Grid>
              </Grid>
            </DialogContent>
            {tabValue !== 1 && (
              <DialogActions
                style={{
                  position: "sticky",
                  bottom: 0,
                  zIndex: 1,
                  padding: "8px 24px",
                  borderTop: "1px solid rgba(0, 0, 0, 0.12)",
                }}
              >
                <>
                  <Button
                    id="savePerson"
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
                  {searchData !== null && (
                    <CommonButton
                      styleClass="m-4"
                      btnName={t("edit")}
                      parentCallback={displayTextBoxes}
                      color="primary"
                    />
                  )}
                </>
              </DialogActions>
            )}
          </form>
        </FormProvider>
        {editFlag && involvementTagsHistory.length > 0 && (
          <Accordion
            expanded={expandedTags}
            onChange={handleChange1("panel1")}
            TransitionProps={{ unmountOnExit: true }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel1a-content"
              id="panel1a-header"
            >
              <DialogTitle
                style={{ height: "40px" }}
                id="responsive-dialog-title"
              >
                <div>{t("personInvolmentTagsChangeHistory")}</div>
              </DialogTitle>
            </AccordionSummary>
            <AccordionDetails expandIcon={<ExpandMoreIcon />}>
              <Typography className="modelContentDiv">
                <DialogContent dividers>
                  <ErrorBoundary
                    FallbackComponent={(props) => (
                      <ErrorPage
                        {...props}
                        componentName="IncidentPersonInvolvementTagsHistory"
                      />
                    )}
                    onReset={() => { }}
                  >
                    <IncidentPersonInvolvementTagsHistory
                      userEntityHistoryData={involvementTagsHistory}
                    />
                  </ErrorBoundary>
                </DialogContent>
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
        {personHistoryData.length > 0 && (
          <Accordion
            expanded={expanded}
            onChange={handleChange("panel1")}
            TransitionProps={{ unmountOnExit: true }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel1a-content"
              id="panel1a-header"
            >
              <DialogTitle
                style={{ height: "40px" }}
                id="responsive-dialog-title"
              >
                <div>{t("personChangeHistory")}</div>
              </DialogTitle>
            </AccordionSummary>
            <AccordionDetails expandIcon={<ExpandMoreIcon />}>
              <Typography className="modelContentDiv">
                <DialogContent dividers>
                  <ErrorBoundary
                    FallbackComponent={(props) => (
                      <ErrorPage {...props} componentName="UserEntityHistory" />
                    )}
                    onReset={() => { }}
                  >
                    <UserEntityHistory
                      userEntityHistoryData={personHistoryData}
                    />
                  </ErrorBoundary>
                </DialogContent>
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
      </Dialog>
    </div>
  );
});

export default AddIncidentPerson;

