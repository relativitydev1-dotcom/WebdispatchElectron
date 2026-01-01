import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import { OTHER } from "src/app/constants";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import { showMessage } from "app/store/fuse/messageSlice";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import DisplayLabelsForVehicle from "src/app/main/SharedComponents/DisplayLabelsForVehicle/DisplayLabelsForVehicle";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import VehicleDriverDetailsForm from "src/app/main/SharedComponents/FormComponents/Vehicle/VehicleDriverDetailsForm";
import VehicleForm from "src/app/main/SharedComponents/FormComponents/Vehicle/VehicleForm";
import VehicleOwnerDetailsForm from "src/app/main/SharedComponents/FormComponents/Vehicle/VehicleOwnerDetailsForm";
import RecentEntitiesComponent from "src/app/main/SharedComponents/RecentEntitiesComponent/RecentEntitiesComponent";
import SaveCancelButtonGroup from "src/app/main/SharedComponents/SharedFormFields/SaveCancelButtonGroup";
import VehicleSearchReactAutoComplete from "src/app/main/SharedComponents/SharedFormFields/VehicleSearchReactAutoComplete";
import UserEntityHistory from "src/app/main/SharedComponents/UserEntityHistory/UserEntityHistory";
import {
  getMongoVehicleTagStateList,
  getMongoVehicleTagYearList,
  getMongoVehicleTagTypeList,
  getMongoVehicleStyleList,
  getMongoVehicleColorList,
  getMongoVehicleMakeList,
  getMongoVehicleModelList,
  getVehicleOptionsListFromDB,
} from "src/app/main/store/vehicleSlice";
import { addMasterAddressRequest } from "src/app/main/store/updateRequestSlice";
import {
  checkDifferentObject,
  checkHistory,
  checkValueEmptyOrNull,
  getSortedList,
  isEmptyOrNull,
} from "src/app/main/utils/utils";
import { ClearVehiclenData } from "../../../../store/incidentSlice";
import {
  clearVehicleHistoryData,
  CreateIncidentVehicle,
  getVehicleHistory,
} from "../../../../store/incidentVehicleSlice";
import "./AddIncidentVehicle.css";
import IncidentVehicleSearch from "./IncidentVehicleSearch";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

let OldData;

const tabs = [
  //{ id: 0, label: "registrationScan" },
  { id: 1, label: "nCICSearch" },
  { id: 2, label: "localSearch" },
  //{ id: 3, label: "globalSearch" },
  { id: 4, label: "manualEntry" },
  { id: 5, label: "recentList" },
];

const defaultValues = {
  tagState: "",
  estimatedValue: "",
  isImpounded: false,
  towingCompany: "",
  notes: "",
  tagNumber: "",
  tagYear: "",
  tagType: "",
  vin: "",
  modelYear: "",
  makeDesc: "",
  modelDesc: "",
  vehicleStyle: "",
  primaryColor: "",
  secondaryColor: "",
  owner: {
    name: {
      FirstName: "",
      MiddleName: "",
      LastName: "",
    },
    address: {
      Address1: "",
      Address2: "",
      City: "",
      State: "",
      Post_Code: "",
    },
  },
  driver: {
    name: {
      FirstName: "",
      MiddleName: "",
      LastName: "",
    },
    address: {
      Address1: "",
      Address2: "",
      City: "",
      State: "",
      Post_Code: "",
    },
  },
};

const AddIncidentVehicle = ({ code, open, onOpen, onClose, initialData }) => {
  const methods = useForm({
    mode: "onChange",
    defaultValues,
  });

  const {
    control,
    setValue,
    formState,
    handleSubmit,
    reset,
    trigger,
    setError,
    watch,
  } = methods;

  const { isValid, dirtyFields, errors } = formState;
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();
  const inputRef = useRef(null);
  const involveInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchGlobalInputRef = useRef(null);
  const isLoadingValue = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.vehicleIncident.isloading
  );

  // Consolidate incident-related selectors into a single selector
  const { selectedIncidentCall, SetRecentVehicleEntityData, agencyState } =
    useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident);

  const vehicleHistoryData = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.vehicleIncident.SetVehicleHistoryData
  );
  const propertyInvolvements = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incidentProperty.propertyInvolvements
  );

  const {
    MongoVehicleTagStateList: tagStateList,
    MongoVehicleTagYearList: vehicleYearsList,
    MongoVehicleTagTypeList: vehicleTagTypeList,
    MongoVehicleMakeList: vehicleMakeList,
    MongoVehicleColorList: vehicleColorList,
    MongoVehicleModelList: vehicleModelList,
    MongoVehicleStyleList: vehicleStyleList,
  } = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle);

  useEffect(() => {
    if (tagStateList.length === 0) {
      dispatch(getMongoVehicleTagStateList());
    }
  }, [dispatch, tagStateList]);

  useEffect(() => {
    if (vehicleYearsList.length === 0) {
      dispatch(getMongoVehicleTagYearList());
    }
  }, [dispatch, vehicleYearsList]);

  useEffect(() => {
    if (vehicleTagTypeList.length === 0) {
      dispatch(getMongoVehicleTagTypeList());
    }
  }, [dispatch, vehicleTagTypeList]);

  useEffect(() => {
    if (vehicleStyleList.length === 0) {
      dispatch(getMongoVehicleStyleList());
    }
  }, [dispatch, vehicleStyleList]);

  useEffect(() => {
    if (!vehicleMakeList || vehicleMakeList.length === 0) {
      dispatch(getMongoVehicleMakeList());
    }
  }, [dispatch, vehicleMakeList]);

  useEffect(() => {
    if (!vehicleModelList || vehicleModelList.length === 0) {
      dispatch(getMongoVehicleModelList());
    }
  }, [dispatch, vehicleModelList]);

  useEffect(() => {
    if (!vehicleColorList || vehicleColorList.length === 0) {
      dispatch(getMongoVehicleColorList());
    }
    dispatch(getVehicleOptionsListFromDB());
  }, [dispatch, vehicleColorList]);

  // Reusable function for sorting lists
  const useSortedList = ({ list, sortKey, filterFn = null, sortFn = null }) => {
    return useMemo(
      () => getSortedList({ list, sortKey, filterFn, sortFn }),
      [list, sortKey, filterFn, sortFn]
    );
  };

  // Optimize all sorted lists using the reusable function
  const sortedVehicleTagTypeList = useSortedList({
    list: vehicleTagTypeList,
    sortKey: "description",
  });
  const sortedVehicleStyleList = useSortedList({
    list: vehicleStyleList,
    sortKey: "description",
  });
  const sortedVehicleMakeList = useSortedList({
    list: vehicleMakeList,
    sortKey: "MAKE_DESCRIPTION",
  });
  const sortedVehicleColorList = useSortedList({
    list: vehicleColorList,
    sortKey: "description",
  });
  const sortedVehicleModelsList = useSortedList({
    list: vehicleModelList,
    sortKey: "MODEL_DESCRIPTION",
  });
  const sortedTagStateList = useSortedList({
    list: tagStateList,
    sortKey: "state",
  });

  // Special case for years list with custom filter and sort
  const sortedVehicleYearsList = useSortedList({
    list: vehicleYearsList,
    sortKey: "year",
    filterFn: (yearObj) => {
      const year = yearObj?.year;
      return (
        typeof year === "number" &&
        year >= 1920 &&
        year <= new Date().getFullYear() + 1
      );
    },
    sortFn: (a, b) => (b?.year || 0) - (a?.year || 0),
  });

  const RecentVehicleUsedEntities = SetRecentVehicleEntityData;

  const [data, setData] = useState([]);
  const user = useSelector(({ auth }) => auth.user);
  const [involvementTags, setInvolvementTags] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [VehicleIdValue, setVehicleIdValue] = useState(null);
  const [driverIdValue, setDriverIdValue] = useState(null);
  const [ownerIdValue, setOwnerIdValue] = useState(null);
  const [editData, setEditData] = useState(null);
  const [dialogTitle, setDialogTitle] = useState("");
  const [uniqueID, setUniqueID] = useState(null);
  const [editFlag, setEditFlag] = useState(false);
  const [editButtonFlag, setButtonEditFlag] = useState(false);
  const [editButtonData, setButtonEditData] = useState(null);
  const [formGridWidth, setFormGridWidth] = useState(12);
  const [recentGridWidth, setRecentGridWidth] = useState(0);
  const [sameAsOwner, setSameAsOwner] = useState({ checkedA: false });
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState();
  const [state, setState] = useState("");
  const [county, setCounty] = useState("");
  const [sendUpdateRequest, setSendUpdateRequest] = useState(false);
  const [outOfJurisdiction, setOutOfJurisdiction] = useState(false);
  const [sendUpdateRequestDriver, setSendUpdateRequestDriver] = useState(false);
  const [outOfJurisdictionDriver, setOutOfJurisdictionDriver] = useState(false);
  const [
    ownerAddressSelectedFromAutoComplete,
    setOwnerAddressSelectedFromAutoComplete,
  ] = useState(null);
  const [
    driverAddressSelectedFromAutoComplete,
    setDriverAddressSelectedFromAutoComplete,
  ] = useState(null);
  const [modelList, setModelList] = useState([]);
  const [ownerInfoOption, setOwnerInfoOption] = useState("ReportedPersonOwner");
  const [ownerInfo, setOwnerInfo] = useState(null);
  const [driverInfoOption, setDriverInfoOption] = useState(
    "ReportedPersonOwner"
  );
  const [driverInfo, setDriverInfo] = useState(null);
  const [tabValue, setTabValue] = useState(2);

  // Add new state for vehicle form values
  // const [vehicleFormValues, setVehicleFormValues] = useState({
  //   year: null,
  //   primaryColor: null,
  //   secondaryColor: null,
  //   vehicleModel: null,
  //   tagState: null,
  //   tagNumber: "",
  //   tagYear: "",
  //   tagType: "",
  //   makeDesc: "",
  //   modelDesc: "",
  //   vehicleStyle: "",
  //   vin: "",
  //   estimatedValue: "",
  //   isImpounded: false,
  //   towingCompany: "",
  //   notes: "",
  // });

  // Add new handler for vehicle form changes
  // const handleVehicleFormChange = useCallback(
  //   (newValues) => {
  //     setVehicleFormValues(newValues);
  //     // Batch all form updates together
  //     const updates = {
  //       modelYear: newValues.modelYear?.year || null,
  //       make: newValues.make?.makeDesc || null,
  //       model: newValues.model?.modelDesc || null,
  //       tagState: newValues.tagState?.state || null,
  //       primaryColor: newValues.primaryColor?.description || null,
  //       secondaryColor: newValues.secondaryColor?.description || null,
  //       tagNumber: newValues.tagNumber || "",
  //       tagYear: newValues.tagYear?.year || "",
  //       tagType: newValues.tagType?.description || null,
  //       vehicleStyle: newValues.vehicleStyle?.description || null,
  //       vin: newValues.vin || "",
  //       isImpounded: newValues.isImpounded || false,
  //       towingCompany: newValues.towingCompany || "",
  //       estimatedValue: newValues.estimatedValue || "",
  //       notes: newValues.notes || "",
  //     };

  //     Object.entries(updates).forEach(([key, value]) => {
  //       setValue(key, value);
  //     });
  //   },
  //   [setValue]
  // );

  const setVehicleInitialAndSelectedData = (initialData) => {
    setValue(
      "makeDesc",
      vehicleMakeList &&
        vehicleMakeList.find(
          (make) => make.MAKE_DESCRIPTION === initialData?.makeDesc
        )
    );
    setValue(
      "modelDesc",
      vehicleModelList &&
        vehicleModelList.find(
          (model) => model.MODEL_DESCRIPTION === initialData?.modelDesc
        )
    );
    setValue(
      "tagState",
      tagStateList &&
        tagStateList.find((state) => state.state === initialData?.tagState)
    );
    setValue(
      "primaryColor",
      vehicleColorList &&
        vehicleColorList.find(
          (color) => color.Definition === initialData?.vehicleColor1
        )
    );
    setValue(
      "secondaryColor",
      vehicleColorList &&
        vehicleColorList.find(
          (color) => color.Definition === initialData?.vehicleColor2
        )
    );
    setValue(
      "tagYear",
      vehicleYearsList &&
        vehicleYearsList.find((year) => year.year === initialData?.tagYear)
    );
    setValue(
      "tagType",
      vehicleTagTypeList &&
        vehicleTagTypeList.find(
          (type) => type.description === initialData?.tagType
        )
    );
    setValue("vehicleStyle", initialData.vehicleStyle);
    setValue("modelYear", initialData?.modelYear);
    setValue("tagNumber", initialData?.tagNumber);
    setValue("notes", initialData?.notes);
    setValue("vin", initialData?.vin);
    setValue("isImpounded", initialData?.isImpounded);
    setValue("towingCompany", initialData?.towingCompany);
    setValue("estimatedValue", initialData?.estimatedValue);

    // Map initialData to vehicleFormValues
    // setVehicleFormValues({
    //   year: initialData.modelYear ? { year: initialData.modelYear } : null,
    //   primaryColor: initialData.vehicleColor1 ? { description: initialData.vehicleColor1 } : null,
    //   secondaryColor: initialData.vehicleColor2 ? { description: initialData.vehicleColor2 } : null,
    //   make: initialData.makeDesc ? { makeDesc: initialData.makeDesc } : null,
    //   vehicleModel: initialData.modelDesc ? { modelDesc: initialData.modelDesc } : null,
    //   tagState: initialData.tagState ? { state: initialData.tagState } : null,
    //   tagNumber: initialData.tagNumber || "",
    //   vin: initialData.vin || "",
    //   estimatedValue: initialData.estimatedValue || "",
    //   isImpounded: initialData.isImpounded || false,
    //   towingCompany: initialData.towingCompany || "",
    // });

    // Set owner information if available
    if (initialData.ownerInformation) {
      setValue(
        "owner.name.FirstName",
        initialData.ownerInformation.FName || ""
      );
      setValue(
        "owner.name.MiddleName",
        initialData.ownerInformation.MName || ""
      );
      setValue("owner.name.LastName", initialData.ownerInformation.LName || "");
      setValue(
        "owner.address.Address1",
        initialData.ownerInformation.Address1 || ""
      );
      setValue(
        "owner.address.Address2",
        initialData.ownerInformation.Address2 || ""
      );
      setValue("owner.address.City", initialData.ownerInformation.City || "");
      setValue("owner.address.State", initialData.ownerInformation.State || "");
      setValue(
        "owner.address.Post_Code",
        initialData.ownerInformation.Post_Code || ""
      );
      // Set ownerInfo state for autocomplete
      setOwnerInfo({
        personId: initialData.ownerInformation.OwnerPersonId || "other",
        FirstName: initialData.ownerInformation.FName || "",
        MiddleName: initialData.ownerInformation.MName || "",
        LastName: initialData.ownerInformation.LName || "",
        FullName: `${initialData.ownerInformation.FName || ""}${
          initialData.ownerInformation.MName
            ? ` ${initialData.ownerInformation.MName}`
            : ""
        } ${initialData.ownerInformation.LName || ""}`.trim(),
      });
    }

    // Set driver information if available
    if (initialData.driverInformation) {
      setValue(
        "driver.name.FirstName",
        initialData.driverInformation.DFName || ""
      );
      setValue(
        "driver.name.MiddleName",
        initialData.driverInformation.DMName || ""
      );
      setValue(
        "driver.name.LastName",
        initialData.driverInformation.DLName || ""
      );
      setValue(
        "driver.address.Address1",
        initialData.driverInformation.DAddress1 || ""
      );
      setValue(
        "driver.address.Address2",
        initialData.driverInformation.DAddress2 || ""
      );
      setValue(
        "driver.address.City",
        initialData.driverInformation.DCity || ""
      );
      setValue(
        "driver.address.State",
        initialData.driverInformation.DState || ""
      );
      setValue(
        "driver.address.Post_Code",
        initialData.driverInformation.DPost_Code || ""
      );
      // Set driverInfo state for autocomplete
      setDriverInfo({
        personId: initialData.driverInformation.DriverPersonId || "other",
        FirstName: initialData.driverInformation.DFName || "",
        MiddleName: initialData.driverInformation.DMName || "",
        LastName: initialData.driverInformation.DLName || "",
        FullName: `${initialData.driverInformation.DFName || ""}${
          initialData.driverInformation.DMName
            ? ` ${initialData.driverInformation.DMName}`
            : ""
        } ${initialData.driverInformation.DLName || ""}`.trim(),
      });
    }

    // Set other fields
    setValue("estimatedValue", initialData.estimatedValue || "");
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (searchInputRef.current) {
          const inputElement = searchInputRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (involveInputRef.current) {
        involveInputRef.current.focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (agencyState) {
      setState(agencyState.state);
      setCounty(agencyState.county);
    }
  }, [agencyState]);

  useEffect(() => {
    setLoading(isLoadingValue);
  }, [isLoadingValue]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (editButtonFlag && inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open, editButtonFlag]);

  const ClearAll = () => {
    // setVehicleFormValues({
    //   year: null,
    //   primaryColor: null,
    //   secondaryColor: null,
    //   makeDesc: "",
    //   modelDesc: "",
    //   vehicleModel: null,
    //   tagState: null,
    //   tagNumber: "",
    //   tagYear: "",
    //   tagType: "",
    //   vehicleStyle: "",
    //   vin: "",
    //   estimatedValue: "",
    //   isImpounded: false,
    //   towingCompany: "",
    //   notes: "",
    // });
    setValue("isImpounded", false);
    setValue("towingCompany", "");
    setValue("tagNumber", "");
    setValue("tagYear", { year: "" });
    setValue("tagType", { description: "" });
    setValue("vehicleStyle", "");
    setValue("notes", "");
    setValue("LastName", "");
    setValue("MiddleName", "");
    setValue("FirstName", "");
    setValue("Email", "");
    setValue("Number", "");
    setValue("Suffix", "");
    setValue("DLNumber", "");
    setOwnerAddressControlValue({});
    setValue("notes", "");
    setValue("DLastName", "");
    setValue("DMiddleName", "");
    setValue("DFirstName", "");
    setValue("DEmail", "");
    setValue("DNumber", "");
    setValue("DSuffix", "");
    setValue("DDLNumber", "");
    setValue("vin", "");
    setSameAsOwner({ checkedA: false });
    setEditData(null);
    setEditFlag(false);
    setSendUpdateRequest(false);
    setOutOfJurisdiction(false);
    setSendUpdateRequestDriver(false);
    setOutOfJurisdictionDriver(false);
    setOwnerAddressSelectedFromAutoComplete(null);
    setDriverAddressSelectedFromAutoComplete(null);
    setDriverAddressControlValue({});
    setButtonEditFlag(false);
    setButtonEditData(null);
    dispatch(clearVehicleHistoryData());
    setVehicleIdValue(null);
    handleDropdownClose();
    setInvolvementTags([]);
    setData([]);
    dispatch(ClearVehiclenData([]));
    setOwnerInfoOption("ReportedPersonOwner");
    setDriverInfoOption("ReportedPersonOwner");
    setOwnerInfo(null);
    setDriverInfo(null);
    setTabValue(2);
  };

  useEffect(() => {
    if (initialData) {
      setTabValue(4);
      setInvolvementTags(initialData.Involvement);
      setValue("modelYear", initialData.modelYear);
      setValue(
        "makeDesc",
        vehicleMakeList.find(
          (make) => make.MAKE_DESCRIPTION === initialData.makeDesc
        )
      );
      setValue(
        "modelDesc",
        vehicleModelList.find(
          (model) => model.MODEL_DESCRIPTION === initialData.modelDesc
        )
      );
      setValue(
        "tagState",
        tagStateList.find((state) => state.state === initialData.tagState)
      );
      setValue(
        "primaryColor",
        vehicleColorList.find(
          (color) => color.Definition === initialData.vehicleColor1
        )
      );
      setValue(
        "secondaryColor",
        vehicleColorList.find(
          (color) => color.Definition === initialData.vehicleColor2
        )
      );
      setValue("tagNumber", initialData.tagNumber);
      setValue(
        "tagYear",
        vehicleYearsList.find((year) => year.year === initialData.tagYear)
      );
      setValue(
        "tagType",
        vehicleTagTypeList.find(
          (type) => type.description === initialData.tagType
        )
      );
      setValue("vehicleStyle", initialData.vehicleStyle);
      setValue("notes", initialData.notes);
      setValue("vin", initialData.vin);
      setValue("isImpounded", initialData.isImpounded);
      setValue("towingCompany", initialData.towingCompany);
      setValue("estimatedValue", initialData.estimatedValue);

      // Map initialData to vehicleFormValues
      // setVehicleFormValues({
      //   year: initialData.modelYear ? { year: initialData.modelYear } : null,
      //   primaryColor: initialData.vehicleColor1
      //     ? { description: initialData.vehicleColor1 }
      //     : null,
      //   secondaryColor: initialData.vehicleColor2
      //     ? { description: initialData.vehicleColor2 }
      //     : null,
      //   makeDesc: initialData.makeDesc
      //     ? { makeDesc: initialData.makeDesc }
      //     : null,
      //   modelDesc: initialData.modelDesc
      //     ? { modelDesc: initialData.modelDesc }
      //     : null,
      //   tagState: initialData.tagState ? { state: initialData.tagState } : null,
      //   tagNumber: initialData.tagNumber || "",
      //   tagYear: initialData.tagYear || "",
      //   tagType: initialData.tagType
      //     ? { description: initialData.tagType }
      //     : null,
      //   vehicleStyle: initialData.vehicleStyle
      //     ? { description: initialData.vehicleStyle }
      //     : null,
      //   vin: initialData.vin || "",
      //   estimatedValue: initialData.estimatedValue || "",
      //   isImpounded: initialData.isImpounded || false,
      //   towingCompany: initialData.towingCompany || "",
      //   notes: initialData.notes || "",
      // });

      // Set owner information if available
      if (initialData.ownerInformation) {
        setValue(
          "owner.name.FirstName",
          initialData.ownerInformation.FName || ""
        );
        setValue(
          "owner.name.MiddleName",
          initialData.ownerInformation.MName || ""
        );
        setValue(
          "owner.name.LastName",
          initialData.ownerInformation.LName || ""
        );
        setValue(
          "owner.address.Address1",
          initialData.ownerInformation.Address1 || ""
        );
        setValue(
          "owner.address.Address2",
          initialData.ownerInformation.Address2 || ""
        );
        setValue("owner.address.City", initialData.ownerInformation.City || "");
        setValue(
          "owner.address.State",
          initialData.ownerInformation.State || ""
        );
        setValue(
          "owner.address.Post_Code",
          initialData.ownerInformation.Post_Code || ""
        );
        // Set ownerInfo state for autocomplete
        setOwnerInfo({
          personId: initialData.ownerInformation.OwnerPersonId || OTHER,
          FirstName: initialData.ownerInformation.FName || "",
          MiddleName: initialData.ownerInformation.MName || "",
          LastName: initialData.ownerInformation.LName || "",
          FullName: `${initialData.ownerInformation.FName || ""}${
            initialData.ownerInformation.MName
              ? ` ${initialData.ownerInformation.MName}`
              : ""
          } ${initialData.ownerInformation.LName || ""}`.trim(),
        });
      }

      // Set driver information if available
      if (initialData.driverInformation) {
        setValue(
          "driver.name.FirstName",
          initialData.driverInformation.DFName || ""
        );
        setValue(
          "driver.name.MiddleName",
          initialData.driverInformation.DMName || ""
        );
        setValue(
          "driver.name.LastName",
          initialData.driverInformation.DLName || ""
        );
        setValue(
          "driver.address.Address1",
          initialData.driverInformation.DAddress1 || ""
        );
        setValue(
          "driver.address.Address2",
          initialData.driverInformation.DAddress2 || ""
        );
        setValue(
          "driver.address.City",
          initialData.driverInformation.DCity || ""
        );
        setValue(
          "driver.address.State",
          initialData.driverInformation.DState || ""
        );
        setValue(
          "driver.address.Post_Code",
          initialData.driverInformation.DPost_Code || ""
        );
        // Set driverInfo state for autocomplete
        setDriverInfo({
          personId: initialData.driverInformation.DriverPersonId || OTHER,
          FirstName: initialData.driverInformation.DFName || "",
          MiddleName: initialData.driverInformation.DMName || "",
          LastName: initialData.driverInformation.DLName || "",
          FullName: `${initialData.driverInformation.DFName || ""}${
            initialData.driverInformation.DMName
              ? ` ${initialData.driverInformation.DMName}`
              : ""
          } ${initialData.driverInformation.DLName || ""}`.trim(),
        });
      }

      // Set other fields
      setValue("estimatedValue", initialData.estimatedValue || "");
      setEditFlag(true);
      setButtonEditFlag(true);
      setButtonEditData(initialData);
    } else {
      reset(defaultValues);
      setEditFlag(false);
      setButtonEditFlag(false);
      setButtonEditData(null);
      setOwnerInfo(null);
      setDriverInfo(null);
    }
  }, [initialData, setValue, reset]);

  const formatData = (prefix = "", keys, data) => {
    return keys.reduce(
      (acc, key) => ({
        ...acc,
        [`${prefix}${key}`]: checkValueEmptyOrNull(data[`${key}`]),
      }),
      {}
    );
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
  };

  const generateAddressData = (prefix, data) => {
    return formatData(
      prefix,
      ["Address1", "Address2", "City", "State", "Post_Code"],
      data
    );
  };

  const onSubmit = async (model) => {
    const uniqueId = editFlag
      ? uniqueID
      : Date.now().toString(36) + Math.random().toString(36).substring(2);

    const OwnerAddressData = generateAddressData("", model.owner.address);
    const OwnerInfoData = {
      OwnerPersonId: ownerIdValue,
      FName: checkValueEmptyOrNull(model.owner.name.FirstName),
      MName: checkValueEmptyOrNull(model.owner.name.MiddleName),
      LName: checkValueEmptyOrNull(model.owner.name.LastName),
      Email: checkValueEmptyOrNull(model.owner.Email),
      PhoneNumber: checkValueEmptyOrNull(model.Number),
      Suffix: checkValueEmptyOrNull(model.Suffix),
      DLNumber: checkValueEmptyOrNull(model.owner.DLNumber),
      ...OwnerAddressData,
    };

    const DriverAddressData = generateAddressData("D", model.driver.address);
    const DriverInfoData = {
      DriverPersonId: driverIdValue,
      DFName: checkValueEmptyOrNull(model.driver.name.FirstName),
      DMName: checkValueEmptyOrNull(model.driver.name.MiddleName),
      DLName: checkValueEmptyOrNull(model.driver.name.LastName),
      DEmail: checkValueEmptyOrNull(model.driver.Email),
      DPhoneNumber: checkValueEmptyOrNull(model.driver.PhoneNumber),
      DSuffix: checkValueEmptyOrNull(model.driver.Suffix),
      DDLNumber: checkValueEmptyOrNull(model.driver.DLNumber),
      ...DriverAddressData,
    };

    const NewData = {
      modelYear: model.modelYear ?? null,
      makeDesc: model.makeDesc?.MAKE_DESCRIPTION ?? null,
      modelDesc: model.modelDesc?.MODEL_DESCRIPTION ?? null,
      vehicleColor1: model.primaryColor?.Definition ?? null,
      vehicleColor2: model.secondaryColor?.Definition ?? null,
      tagState: model.tagState?.state ?? null,
      tagNumber: checkValueEmptyOrNull(model.tagNumber),
      tagYear: checkValueEmptyOrNull(model.tagYear?.year),
      tagType: model.tagType?.description ?? null,
      vehicleStyle: model.vehicleStyle ?? null,
      vin: checkValueEmptyOrNull(model.vin),
      estimatedValue: model.estimatedValue ?? null,
      isImpounded:
        typeof model.isImpounded === "boolean" ? model.isImpounded : false,
      towingCompany: model.towingCompany ?? null,
      notes: checkValueEmptyOrNull(model.notes),
    };

    const VehicleData = {
      vehicleId: initialData?.vehicleId || VehicleIdValue,
      vehicleKey: initialData?.vehicleKey || uniqueId,
      ...NewData,
      ownerInformation: OwnerInfoData,
      driverInformation: DriverInfoData,
      Involvement: involvementTags ?? [],
      notes: checkValueEmptyOrNull(model.notes),
      incidentId: selectedIncidentCall._id,
      code: code,
      isEdit: false,
    };

    let vehicleHistorySaved, incidentHistory;

    if (VehicleIdValue) {
      const vehicleHistory = await checkDifferentObject(OldData, NewData);
      incidentHistory = await checkHistory(OldData, NewData);

      if (JSON.stringify(OldData) !== JSON.stringify(NewData)) {
        VehicleData.isEdit = true;
      }

      vehicleHistorySaved = {
        fieldChanged: Object.keys(vehicleHistory),
        oldValues: Object.values(vehicleHistory),
        modifiedBy: user.data.fullName,
        modifiedByEmail: user.data.email,
        modifiedByUserId: user.data.id,
      };
    }

    //editFlag is for the incident vehicle edit or add
    //isEdit is for the vehicle details edited or added
    dispatch(
      CreateIncidentVehicle(
        VehicleData,
        user,
        selectedIncidentCall._id,
        vehicleHistorySaved,
        editFlag,
        incidentHistory,
        NewData
      )
    );

    const generateChangeRequest = (selectedData, newData) => {
      if (selectedData) {
        const changes = checkHistory(selectedData, newData);
        if (Object.keys(changes).length === 0) return null; // No changes, return null

        return {
          addressId: selectedData._id,
          fieldChanged: Object.keys(changes),
          oldValues: Object.values(changes).map((change) => change.oldValue),
          newValues: Object.values(changes).map((change) => change.newValue),
          updateAddress: "Fields",
        };
      }

      // If no selectedData, consider it a new address
      return {
        addressId: "",
        fieldChanged: Object.keys(newData),
        oldValues: [],
        newValues: Object.values(newData),
        updateAddress: "New Address",
      };
    };

    const removePrefix = (data, prefix) => {
      return Object.keys(data).reduce((acc, key) => {
        const newKey = key.startsWith(prefix) ? key.slice(prefix.length) : key;
        acc[newKey] = data[key];
        return acc;
      }, {});
    };

    // Owner Address Update Request
    const ownerChangeRequest = generateChangeRequest(
      ownerAddressSelectedFromAutoComplete,
      OwnerAddressData
    );
    if ((sendUpdateRequest || outOfJurisdiction) && ownerChangeRequest) {
      const textfieldOwnerState =
        ownerAddressSelectedFromAutoComplete?.State ?? OwnerAddressData.State;
      if (state === textfieldOwnerState) {
        dispatch(
          addMasterAddressRequest({
            ...ownerChangeRequest,
            updatedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
            updatedOn: new Date(),
            state,
            county,
            status: "Pending",
            // outOfJurisdiction: !!outOfJurisdiction
            outOfJurisdiction: false,
          })
        );
      } else {
        ShowErrorMessage(t("stateMsg"));
      }
    }

    // Driver Address Update Request
    const driverChangeRequest = generateChangeRequest(
      driverAddressSelectedFromAutoComplete,
      removePrefix(DriverAddressData, "D")
    );
    if (
      (sendUpdateRequestDriver || outOfJurisdictionDriver) &&
      driverChangeRequest
    ) {
      const textfieldDriverState =
        driverAddressSelectedFromAutoComplete?.State ??
        DriverAddressData.DState;
      if (state === textfieldDriverState) {
        dispatch(
          addMasterAddressRequest({
            ...driverChangeRequest,
            updatedBy: user.data.fullName,
            modifiedByEmail: user.data.email,
            modifiedByUserId: user.data.id,
            updatedOn: new Date(),
            state,
            county,
            status: "Pending",
            // outOfJurisdiction: !!outOfJurisdictionDriver
            outOfJurisdiction: false,
          })
        );
      } else {
        ShowErrorMessage(t("stateMsg"));
      }
    }

    handleClose();
  };

  const handleExpandChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const getChildDataChange = (data) => {
    // data.tagNumber = data.tagNumber.split(",")[0].trim();
    const tagNumber = data?.tagNumber.split(",")[0].trim();
    const dataToSet = { ...data, tagNumber };
    setButtonEditData(dataToSet);
    setButtonEditFlag(false);
    dispatch(clearVehicleHistoryData());
    dispatch(getVehicleHistory(dataToSet?._id));
    setVehicleInitialAndSelectedData(dataToSet);
  };

  const handleDropdownClose = () => {
    setDropdownOpen(false);
  };

  const handleDropdownOpen = () => {
    setDropdownOpen(true);
  };

  const handleInvolvementChange = (event) => {
    setInvolvementTags(event.target.value);
  };

  const handleOnSelect = (item) => {
    if (item.itemFrom === "Recent") {
      setTabValue(5); // Set to Recent tab
      const itemWithSource = {
        ...item,
        itemFrom: "Recent",
      };
      getChildDataChange(itemWithSource);
    } else {
      // Your existing logic for other sources
      // const itemWithSource = {
      //     ...item,
      //     itemFrom: toggleValue === false ? "Local" : "Global"
      // };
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
      getChildDataChange(itemWithSource);
    }
  };

  const handleOnClear = useCallback(() => {
    setButtonEditData(null);
    setButtonEditFlag(false);
    dispatch(clearVehicleHistoryData());
  }, [dispatch]);

  const setControlOwnerValue = useCallback(
    (data = {}) => {
      setOwnerIdValue(data?._id ?? "");
      setValue("owner.name.LastName", data?.LastName ?? "");
      setValue("owner.name.MiddleName", data?.MiddleName ?? "");
      setValue("owner.name.FirstName", data?.FirstName ?? "");
      setValue("owner.name.Suffix", data?.Suffix ?? "");
      setValue("owner.Email", data?.Email ?? "");
      setValue("owner.Number", data?.PhoneNumber ?? "");
      setValue("owner.DLNumber", data?.DLNumber ?? "");
    },
    [setValue]
  );

  const setOwnerAddressControlValue = useCallback(
    (ownerData = {}) => {
      setValue("owner.address.Address1", ownerData.Address1 ?? "");
      setValue("owner.address.Address2", ownerData.Address2 ?? "");
      setValue("owner.address.City", ownerData.City ?? "");
      setValue("owner.address.State", ownerData.State ?? "");
      setValue("owner.address.Post_Code", ownerData.Post_Code ?? "");
    },
    [setValue]
  );

  const setDriverAddressControlValue = useCallback(
    (driverData = {}) => {
      setValue("driver.address.Address1", driverData.Address1 ?? "");
      setValue("driver.address.Address2", driverData.Address2 ?? "");
      setValue("driver.address.City", driverData.City ?? "");
      setValue("driver.address.State", driverData.State ?? "");
      setValue("driver.address.Post_Code", driverData.Post_Code ?? "");
    },
    [setValue]
  );

  const setControlDriverValues = useCallback(
    (data = {}) => {
      setDriverIdValue(data?._id ?? "");
      setValue("driver.name.LastName", data?.LastName ?? "");
      setValue("driver.name.MiddleName", data?.MiddleName ?? "");
      setValue("driver.name.FirstName", data?.FirstName ?? "");
      setValue("driver.name.Suffix", data?.Suffix ?? "");
      setValue("driver.Email", data?.Email ?? "");
      setValue("driver.Number", data?.PhoneNumber ?? "");
      setValue("driver.DLNumber", data?.DLNumber ?? "");
    },
    [setValue]
  );

  const handleOwnerChangeAutocomplete = useCallback(
    (event, newValue) => {
      setControlOwnerValue({});
      setOwnerAddressControlValue({});
      setOwnerInfo(newValue);

      if (newValue?.personId === OTHER) {
        // Batch clear all form values for OTHER selection
        const clearUpdates = {
          "owner.name.FirstName": "",
          "owner.name.MiddleName": "",
          "owner.name.LastName": "",
          "owner.address.Address1": "",
          "owner.address.Address2": "",
          "owner.address.City": "",
          "owner.address.State": "",
          "owner.address.Post_Code": "",
        };
        Object.entries(clearUpdates).forEach(([key, value]) => {
          setValue(key, value);
        });
      } else if (newValue) {
        // Batch set form values for regular selection
        const updates = {
          "owner.name.FirstName": newValue.FirstName || "",
          "owner.name.MiddleName": newValue.MiddleName || "",
          "owner.name.LastName": newValue.LastName || "",
        };

        if (newValue.ResidenceAddress) {
          Object.assign(updates, {
            "owner.address.Address1": newValue.ResidenceAddress.Address1 || "",
            "owner.address.Address2": newValue.ResidenceAddress.Address2 || "",
            "owner.address.City": newValue.ResidenceAddress.City || "",
            "owner.address.State": newValue.ResidenceAddress.State || "",
            "owner.address.Post_Code":
              newValue.ResidenceAddress.Post_Code || "",
          });
        } else {
          Object.assign(updates, {
            "owner.address.Address1": "",
            "owner.address.Address2": "",
            "owner.address.City": "",
            "owner.address.State": "",
            "owner.address.Post_Code": "",
          });
        }

        Object.entries(updates).forEach(([key, value]) => {
          setValue(key, value);
        });
      }
    },
    [setValue, setControlOwnerValue, setOwnerAddressControlValue]
  );

  const handleDriverChangeAutocomplete = useCallback(
    (event, newValue) => {
      setControlDriverValues({});
      setDriverAddressControlValue({});
      setDriverInfo(newValue);

      if (newValue?.personId === OTHER) {
        // Batch clear all form values for OTHER selection
        const clearUpdates = {
          "driver.name.FirstName": "",
          "driver.name.MiddleName": "",
          "driver.name.LastName": "",
          "driver.address.Address1": "",
          "driver.address.Address2": "",
          "driver.address.City": "",
          "driver.address.State": "",
          "driver.address.Post_Code": "",
        };
        Object.entries(clearUpdates).forEach(([key, value]) => {
          setValue(key, value);
        });
      } else if (newValue) {
        // Batch set form values for regular selection
        const updates = {
          "driver.name.FirstName": newValue.FirstName || "",
          "driver.name.MiddleName": newValue.MiddleName || "",
          "driver.name.LastName": newValue.LastName || "",
        };

        if (newValue.ResidenceAddress) {
          Object.assign(updates, {
            "driver.address.Address1": newValue.ResidenceAddress.Address1 || "",
            "driver.address.Address2": newValue.ResidenceAddress.Address2 || "",
            "driver.address.City": newValue.ResidenceAddress.City || "",
            "driver.address.State": newValue.ResidenceAddress.State || "",
            "driver.address.Post_Code":
              newValue.ResidenceAddress.Post_Code || "",
          });
        } else {
          Object.assign(updates, {
            "driver.address.Address1": "",
            "driver.address.Address2": "",
            "driver.address.City": "",
            "driver.address.State": "",
            "driver.address.Post_Code": "",
          });
        }

        Object.entries(updates).forEach(([key, value]) => {
          setValue(key, value);
        });
      }
    },
    [setValue, setControlDriverValues, setDriverAddressControlValue]
  );

  const manualEntry = () => {
    return (
      <>
        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
          <Grid container spacing={1} className="mt-4">
            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
              <FormControl className="w-full" sx={{ minWidth: 80 }}>
                <InputLabel id="demo-multiple-checkbox-label">
                  {t("involvement")}
                </InputLabel>
                <Select
                  labelId="demo-multiple-checkbox-label"
                  id="demo-multiple-checkbox"
                  multiple
                  value={involvementTags}
                  open={dropdownOpen}
                  onChange={handleInvolvementChange}
                  input={<OutlinedInput label={t("involvement")} />}
                  renderValue={(selected) => selected.join(", ")}
                  MenuProps={MenuProps}
                  onClose={handleDropdownClose}
                  onOpen={handleDropdownOpen}
                  inputRef={involveInputRef}>
                  {propertyInvolvements.map((ele) => (
                    <MenuItem key={ele.id} value={ele.name}>
                      <Checkbox
                        name={ele.id}
                        checked={involvementTags?.indexOf(ele.name) > -1}
                      />
                      <ListItemText key={ele.id} primary={ele.name} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Grid>

        <VehicleForm
          vehicleTagTypeList={sortedVehicleTagTypeList}
          vehicleStyleList={sortedVehicleStyleList}
          vehicleYearsList={sortedVehicleYearsList}
          vehicleColorList={sortedVehicleColorList}
          vehicleMakeList={sortedVehicleMakeList}
          vehicleModelList={sortedVehicleModelsList}
          tagStateList={sortedTagStateList}
        />

        <VehicleOwnerDetailsForm
          ownerInfo={ownerInfo}
          handleOwnerChangeAutocomplete={handleOwnerChangeAutocomplete}
          selectedIncidentCall={selectedIncidentCall}
        />

        <VehicleDriverDetailsForm
          driverInfo={driverInfo}
          handleDriverChangeAutocomplete={handleDriverChangeAutocomplete}
          selectedIncidentCall={selectedIncidentCall}
          ownerInfo={ownerInfo}
        />
      </>
    );
  };

  const handleTabChange = (newValue) => {
    setTabValue(newValue);
    setButtonEditFlag(false);
    dispatch(clearVehicleHistoryData());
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

    // Return null if tab not found in map
    if (!expectedItemFrom || editButtonData?.itemFrom !== expectedItemFrom) {
      return null;
    }

    return (
      <div>
        {editButtonFlag ? (
          <>{manualEntry()}</>
        ) : (
          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            lg={12}
            xl={12}
            style={{ display: "flex" }}
            className="pb-4">
            {editButtonData !== null && (
              <>
                <Grid item xs={12} sm={9} md={9} lg={9} xl={9}>
                  <DisplayLabelsForVehicle editButtonData={editButtonData} />
                </Grid>
              </>
            )}
          </Grid>
        )}
      </div>
    );
  };

  const handleClickOpen = (title, dialogTitle, data) => {
    setDialogTitle(dialogTitle);
    setEditData(data);
    if (onOpen) onOpen();
  };

  const handleClose = () => {
    setInvolvementTags([]);
    reset(defaultValues);
    setOwnerInfo(null);
    setDriverInfo(null);
    if (onClose) onClose();
    ClearAll();
  };

  const saveNcicVehicle = (data) => {
    const uniqueId = editFlag
      ? uniqueID
      : Date.now().toString(36) + Math.random().toString(36).substring(2);
    debugger;
    const NewData = {
      makeDesc: data.MakeID?.MAKE_DESCRIPTION ?? null,
      modelDesc: data.ModelID?.MODEL_DESCRIPTION ?? null,
      vehicleColor1: data.Color1ID?.Definition ?? null,
      vehicleColor2: data.Color2ID?.Definition ?? null,
      tagState: data.TagState ?? null,
      tagNumber: checkValueEmptyOrNull(data.TagNumber),
      tagYear: checkValueEmptyOrNull(data.TagYear?.year),
      tagType: data.TagTypeID?.description ?? null,
      vehicleStyle: data.StyleID?.description ?? null,
      vin: checkValueEmptyOrNull(data.VIN),
      estimatedValue: null,
      isImpounded: false,
      towingCompany: null,
      notes: "",
    };

    const VehicleData = {
      vehicleId: initialData?.vehicleId || VehicleIdValue,
      vehicleKey: initialData?.vehicleKey || uniqueId,
      ...NewData,
      ownerInformation: {},
      driverInformation: {},
      Involvement: [],
      notes: "",
      incidentId: selectedIncidentCall._id,
      code: code,
      isEdit: false,
    };
    dispatch(
      CreateIncidentVehicle(
        VehicleData,
        user,
        selectedIncidentCall._id,
        {},
        false,
        {},
        NewData
      )
    );

    handleClose();
  };

  const handleNcicCancel = () => {
    setTabValue(2);
  };

  return (
    <div>
      {loading && <CircularProgressLoader loading={loading} />}
      <Dialog
        fullWidth={true}
        maxWidth={"lg"}
        open={open}
        onClose={handleClose}
        aria-labelledby="responsive-dialog-title">
        <FormProvider {...methods}>
          <DialogTitle
            style={{ display: "flex", justifyContent: "space-between" }}
            id="responsive-dialog-title">
            <div>
              {dialogTitle} {"Incident"} {t("vehicles")}
            </div>
            <div className="display">
              <div>
                <IconButton onClick={handleClose} aria-label="show more">
                  <CloseIcon />
                </IconButton>
              </div>
            </div>
          </DialogTitle>
          <DialogContent
            dividers
            style={{
              height: "720px",
              overflow: "auto",
            }}>
            <Grid container spacing={1}>
              <Grid
                item
                xs={12}
                sm={formGridWidth}
                md={formGridWidth}
                lg={formGridWidth}
                xl={formGridWidth}
                className="mb-4 mt-0">
                {editData === null ? (
                  <>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {tabs.map(({ id, label }) => (
                        <Button
                          key={id}
                          variant="contained"
                          color={tabValue === id ? "secondary" : "primary"}
                          onClick={() => handleTabChange(id)}>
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
                          onReset={() => {}}>
                          {/* <DrivingLicenses
                            SetControlEnterFlag={SetControlEnterFlag}
                          /> */}
                        </ErrorBoundary>
                      </div>
                    )}
                    {/* NCIC search  */}
                    {tabValue === 1 && (
                      <div className="mt-10">
                        <IncidentVehicleSearch
                          saveVehicle={saveNcicVehicle}
                          handleCancel={handleNcicCancel}
                          incidentId={selectedIncidentCall?._id}
                        />
                      </div>
                    )}
                    {/* Local Search */}
                    {tabValue === 2 && (
                      <div className="mt-10">
                        <Grid container spacing={1} className="mb-8">
                          <Grid
                            item
                            xs={12}
                            sm={12}
                            md={12}
                            lg={12}
                            xl={12}
                            className="pb-4">
                            <div ref={searchInputRef}>
                              <ErrorBoundary
                                FallbackComponent={(props) => (
                                  <ErrorPage
                                    {...props}
                                    componentName="ReactAutoCompleteSearch"
                                  />
                                )}
                                onReset={() => {}}>
                                <VehicleSearchReactAutoComplete
                                  onSelect={handleOnSelect}
                                  handleClear={handleOnClear}
                                  code={code}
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
                            className="pb-4">
                            <div ref={searchGlobalInputRef}>
                              <ErrorBoundary
                                FallbackComponent={(props) => (
                                  <ErrorPage
                                    {...props}
                                    componentName="ReactAutoCompleteSearch"
                                  />
                                )}
                                onReset={() => {}}>
                                <VehicleSearchReactAutoComplete
                                  onSelect={handleOnSelect}
                                  handleClear={handleOnClear}
                                  code={code}
                                  isGlobal={true}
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
                          onReset={() => {}}>
                          <RecentEntitiesComponent
                            recentGridWidth={recentGridWidth}
                            RecentVehicleUsedEntities={
                              RecentVehicleUsedEntities
                            }
                            handleOnSelect={handleOnSelect}
                          />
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
              }}>
              <SaveCancelButtonGroup
                onSave={handleSubmit(onSubmit)}
                onCancel={handleClose}
                saveText={t("save")}
                cancelText={t("cancel")}
                saveButtonId="save"
                cancelButtonId="cancel"
              />
            </DialogActions>
          )}
        </FormProvider>
        {vehicleHistoryData.length > 0 && (
          <Accordion
            expanded={expanded}
            onChange={handleExpandChange("panel1")}
            TransitionProps={{ unmountOnExit: true }}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel1a-content"
              id="panel1a-header">
              <h3>{t("vehicleChangeHistory")}</h3>
            </AccordionSummary>
            <AccordionDetails expandIcon={<ExpandMoreIcon />}>
              <Typography className="modelContentDiv">
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="UserEntityHistory" />
                  )}
                  onReset={() => {}}>
                  <UserEntityHistory
                    userEntityHistoryData={vehicleHistoryData}
                  />
                </ErrorBoundary>
              </Typography>
            </AccordionDetails>
          </Accordion>
        )}
      </Dialog>
    </div>
  );
};

export default AddIncidentVehicle;
