import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { showMessage } from "app/store/fuse/messageSlice";
import {
  forwardRef,
  useState,
  useEffect,
  useImperativeHandle,
  useRef,
  useCallback,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import CommonAddressReactAutoComplete from "src/app/main/SharedComponents/CommonAddressReactAutoComplete/CommonAddressReactAutoComplete";
import SaveCancelButtonGroup from "src/app/main/SharedComponents/SharedFormFields/SaveCancelButtonGroup";
import { addMasterAddressRequest } from "src/app/main/store/updateRequestSlice";
import {
  createIncident,
  IncidentAuditHistory,
  updateIncident,
} from "../../../store/incidentSlice";
import { checkHistory, sanitizeProperty } from "../../../utils/utils";
import "./AddIncident.css";
import IncidentAddressDisplay from "./IncidentAddressDisplay";
import IncidentAddressForm from "./IncidentAddressForm";

const AddIncident = forwardRef((props, ref) => {

  const ndxData = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
  );
  const user = useSelector(({ auth }) => auth.user);
  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");

  const methods = useForm({
    mode: "onChange",
  });

  const { control, setValue, handleSubmit } = methods;

  const [open, setOpen] = useState(false);
  const [incidentIdValue, setincidentIdValue] = useState("");
  const [buttonType, setbuttonType] = useState("Save");
  const [dialogtitle, setdialogtitle] = useState("");
  const [editButtonFlag, setEditButtonFlag] = useState(false);
  const [editButtonData, setEditButtonData] = useState(null);
  const [pagingDetails, setPagingDetails] = useState(null);
  const [incidentNumber, setIncidentNumber] = useState(null);
  const [dataForHistory, setDataForHistory] = useState(null);
  const [users, setusers] = useState([]);
  const [state, setState] = useState("");
  const [county, setCounty] = useState("");
  const [addressId, setAddressId] = useState("");
  const [locationType, setLocationType] = useState(null);
  const [earliestDate, setEarliestDate] = useState(new Date());
  const [latestDate, setLatestDate] = useState(new Date());
  const [disableLocationType, setDisableLocationType] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [sendUpdateRequest, setSendUpdateRequest] = useState(false);
  const [reportDate, setReportDate] = useState(new Date());

  const inputRef = useRef(null);
  const formRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (searchInputRef.current) {
          const inputElement = searchInputRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, 100);
    }
  }, [open]);

  const handleClickOpen1 = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    ClearAll();
  };

  const displayWarningMessage = (msg) => {
    dispatch(
      showMessage({
        message: t(msg),
        autoHideDuration: 2000,
        anchorOrigin: { vertical: "top", horizontal: "center" },
        variant: "warning",
      })
    );
  };

  const handleEarliestDateChange = (date) => {
    if (new Date(date) > new Date(latestDate)) {
      displayWarningMessage("EarliestLessLatestDate");
    }
    if (new Date(date) > new Date(reportDate)) {
      displayWarningMessage("EarliestLessReportDate");
    }
    if (new Date(earliestDate).getTime() === new Date(latestDate).getTime()) {
      setLatestDate(new Date(date));
    }
    setEarliestDate(new Date(date));
  };

  const handleLatestDateChange = (date) => {
    if (new Date(date) < new Date(earliestDate)) {
      displayWarningMessage("LatestLessEarliestDate");
    }
    if (new Date(date) > new Date(reportDate)) {
      displayWarningMessage("LatestLessReportDate");
    }
    setLatestDate(new Date(date));
  };

  const handleReportDateChange = (date) => {
    if (
      new Date(date) < new Date(earliestDate) ||
      new Date(date) < new Date(latestDate)
    ) {
      displayWarningMessage("ReportDateGreater");
    }
    setReportDate(new Date(date));
  };

  useImperativeHandle(ref, () => ({
    handleClickOpen(type, PagingDetails, data, agencyState) {
      setbuttonType(data === undefined ? "Save" : type);
      setdialogtitle(type);
      setState(agencyState?.state);
      setCounty(agencyState?.county);
      handleClickOpen1();
      if (data !== undefined) {
        setControlValues(data);
        setEditButtonFlag(true);
        setDataForHistory(data);
        setincidentIdValue(data?._id);
        setIncidentNumber(data?.incidentNumber);
        setDisableLocationType(false);
      }
      if (PagingDetails != undefined) {
        setPagingDetails(PagingDetails);
      }
      setusers({
        value: user.data.id,
        label: user.data.fullName,
        email: user.data.email,
        defaultAgency: user.data.defaultAgency,
        type: "owner",
      });
    },
  }));

  const setControlValues = (data) => {
    setEditButtonData(data);
    setValue("address.Add_Number", data.Add_Number);
    setValue("address.AddNum_Suf", data.AddNum_Suf);
    setValue("address.St_PreDir", data.St_PreDir);
    setValue("address.St_PreTyp", data.St_PreTyp);
    setValue("address.St_Name", data.St_Name);
    setValue("address.St_PosTyp", data.St_PosTyp);
    setValue("address.St_PosDir", data.St_PosDir);
    setValue("address.PlaceType", data.PlaceType);
    setValue("address.Building", data.Building);
    setValue("address.Unit", data.Unit);
    setValue("address.Floor", data.Floor);
    setValue("address.Post_Comm", data.Post_Comm);
    setValue("address.State", data.State);
    setValue("address.Post_Code", data.Post_Code);
    setValue("address.PostCodeEx", data.PostCodeEx);
    setValue("address.Latitude", data.Latitude);
    setValue("address.Longitude", data.Longitude);
    const location = ndxData?.NDX_LocationCategoryCodeType?.find(
      (location) => location.Code === data.locationType
    );
    setLocationType(location !== undefined ? location : null);
    if (data.locationType !== undefined && data.locationType !== null) {
      setDisableLocationType(true);
    }
    setAddressId(data.addressId !== undefined ? data.addressId : data._id);
    setEarliestDate(
      data.earliestDate !== undefined ? new Date(data.earliestDate) : new Date()
    );
    setLatestDate(
      data.latestDate !== undefined ? new Date(data.latestDate) : new Date()
    );
    setReportDate(
      data.reportDate !== undefined ? new Date(data.reportDate) : new Date()
    );
  };

  const ClearAll = () => {
    setValue("Add_Number", "");
    setValue("AddNum_Suf", "");
    setValue("St_PreDir", "");
    setValue("St_Name", "");
    setValue("St_PosTyp", "");
    setValue("St_PosDir", "");
    setValue("PlaceType", "");
    setValue("Unit", "");
    setValue("Floor", "");
    setValue("Post_Comm", "");
    setValue("State", "");
    setValue("Post_Code", "");
    setValue("Building", "");
    setValue("PostCodeEx", "");
    setValue("Latitude", "");
    setValue("Longitude", "");
    setEditButtonFlag(false);
    setEditButtonData(null);
    setPagingDetails(null);
    setIncidentNumber(null);
    setDataForHistory(null);
    setDisableLocationType(false);
    setSelectedAddress(null);
    setSendUpdateRequest(false);
    setEarliestDate(new Date());
    setLatestDate(new Date());
    setReportDate(new Date());
    setLocationType(null);
  };

  const getSanitizedAddressData = (model) => ({
    Add_Number: sanitizeProperty(model?.Add_Number),
    AddNum_Suf: sanitizeProperty(model?.AddNum_Suf),
    St_PreDir: sanitizeProperty(model?.St_PreDir),
    St_Name: sanitizeProperty(model?.St_Name),
    St_PosTyp: sanitizeProperty(model?.St_PosTyp),
    St_PosDir: sanitizeProperty(model?.St_PosDir),
    PlaceType: sanitizeProperty(model?.PlaceType),
    Building: sanitizeProperty(model?.Building),
    Unit: sanitizeProperty(model?.Unit),
    Floor: sanitizeProperty(model?.Floor),
    Post_Comm: sanitizeProperty(model?.Post_Comm),
    State: sanitizeProperty(model?.State),
    Post_Code: sanitizeProperty(model?.Post_Code)
      ? model.Post_Code.toString()
      : null,
    PostCodeEx: sanitizeProperty(model?.PostCodeEx)
      ? model.PostCodeEx.toString()
      : null,
    Latitude: sanitizeProperty(model?.Latitude),
    Longitude: sanitizeProperty(model?.Longitude),
  });

  const getSanitizedData = (model) => {
    return {
      addressId:
        model?.addressId !== undefined
          ? model?.addressId
          : model?._id !== undefined
            ? model?._id
            : addressId,
      locationType:
        model?.locationType !== undefined
          ? model?.locationType
          : locationType !== null
            ? locationType.Code
            : null,
      earliestDate:
        model?.earliestDate !== undefined
          ? new Date(model?.earliestDate)
          : new Date(earliestDate),
      latestDate:
        model?.latestDate !== undefined
          ? new Date(model?.latestDate)
          : new Date(latestDate),
      reportDate:
        model?.reportDate !== undefined
          ? new Date(model?.reportDate)
          : new Date(reportDate),
    };
  };

  const getAddressChanges = (oldAddress, newAddress) => {
    const changes = {};
    Object.keys(newAddress).forEach((key) => {
      if (oldAddress[key] !== newAddress[key]) {
        changes[key] = { oldValue: oldAddress[key], newValue: newAddress[key] };
      }
    });
    return changes;
  };

  const processChanges = (oldValue, newValue, changeFrom, isManualEntry) => {
    const changes = checkHistory(oldValue, newValue);
    const changeKeys = Object.keys(changes);
    const changeValues = Object.values(changes);
    if (Object.keys(changes).length === 0) {
      return null;
    }
    if (changeFrom === "Incident Edit") {
      return {
        incidentId: incidentIdValue,
        changeFrom: "Incident Edit",
        changedBy: user.data.fullName,
        email: user.data.email,
        userId: user.data.id,
        incidentFieldChanged: changeKeys,
        incidentOldValue: changeValues.map((change) => change.oldValue),
        incidentCurrentValue: changeValues.map((change) => change.newValue),
        code: props.code,
        action: "edit",
      };
    } else {
      if (isManualEntry) {
        const filteredChangeKeys = Object.keys(newValue).filter(
          (key) => key !== "earliestDate" && key !== "latestDate"
        );
        const filteredChangeValues = filteredChangeKeys.map(
          (key) => newValue[key]
        );
        return {
          addressId: "",
          fieldChanged: filteredChangeKeys,
          oldValues: [],
          newValues: filteredChangeValues,
          updatedBy: user.data.fullName,
          modifiedByEmail: user.data.email,
          modifiedByUserId: user.data.id,
          updatedOn: new Date(),
          updateAddress: "New Address",
          state: state,
          county: county,
          status: "Pending",
          outOfJurisdiction: false,
        };
      } else {
        const filteredChangeKeys = changeKeys.filter(
          (key) => key !== "earliestDate" && key !== "latestDate"
        );
        const filteredChangeValues = filteredChangeKeys.map(
          (key) => changes[key]
        );
        return {
          addressId: addressId,
          fieldChanged: filteredChangeKeys,
          oldValues: filteredChangeValues.map((change) => change.oldValue),
          newValues: filteredChangeValues.map((change) => change.newValue),
          updatedBy: user.data.fullName,
          modifiedByEmail: user.data.email,
          modifiedByUserId: user.data.id,
          updatedOn: new Date(),
          updateAddress: "Fields",
          state: state,
          county: county,
          status: "Pending",
          outOfJurisdiction: false,
        };
      }
    }
  };

  const onSubmit = async (model) => {
    const newValue = getSanitizedData(model);
    const sanitizedAddressData = getSanitizedAddressData(model.address);
    const incidentData = {
      incidentNumber: incidentNumber,
      incidentId: incidentIdValue,
      reportedBy: user.data.email,
      reportedById: user.data.id,
      auditHistory: null,
      submissionLog: null,
      code: props.code,
      incidentSecurity: [],
      ...sanitizedAddressData,
      ...newValue,
    };

    let addressChangeRequest;
    const oldAddress =
      editButtonFlag && editButtonData && dataForHistory
        ? getSanitizedData(dataForHistory)
        : getSanitizedData(selectedAddress);
    if (selectedAddress !== null) {
      addressChangeRequest = Object.keys(
        getAddressChanges(oldAddress, newValue)
      ).length
        ? await processChanges(oldAddress, newValue, "Address Change", false)
        : null;
    } else {
      addressChangeRequest =
        (await processChanges(oldAddress, newValue, "Address Change", true)) ??
        null;
    }

    const oldIncident =
      editButtonFlag && editButtonData && dataForHistory
        ? getSanitizedData(dataForHistory)
        : null;
    const incidentHistory = oldIncident
      ? await processChanges(oldIncident, newValue, "Incident Edit", false)
      : null;

    if (buttonType === "Save") {
      dispatch(createIncident(incidentData, user, pagingDetails, newValue));
    } else {
      dispatch(updateIncident(incidentData, user.data.id));
      if (incidentHistory) {
        dispatch(IncidentAuditHistory(incidentHistory));
      }
    }

    if (sendUpdateRequest && addressChangeRequest) {
      dispatch(addMasterAddressRequest(addressChangeRequest));
    }
    handleClose();
  };

  const KeyEnterPress = () => {
    const handleKeyDown = (event) => {
      if (
        event.ctrlKey &&
        (event.key === "Enter" || event.code === "NumpadEnter")
      ) {
        let x = document.getElementById("saveIncident");
        x.click();
      } else if (event.code === "Enter") {
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  };

  const displayTextBoxes = () => {
    setEditButtonFlag(true);
    setDisableLocationType(false);
  };

  const hideTextBoxes = () => {
    setEditButtonFlag(false);
    setDisableLocationType(true);
  };

  const handleCheckBox = () => {
    setSendUpdateRequest(!sendUpdateRequest);
  };

  useEffect(() => {
    if (editButtonFlag && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editButtonFlag]);

  const handleOnSelect = (item) => {
    setEditButtonFlag(false);
    setControlValues(item);
    setSelectedAddress(item);
    setAddressId(item._id);
  };

  const handleLocationCallBack = (event, value) => {
    setLocationType(value);
  };

  const handleOnClear = () => {
    ClearAll();
  };

  return (
    <Dialog
      fullWidth={true}
      maxWidth="md"
      open={open}
      aria-labelledby="responsive-dialog-title"
      onKeyPress={KeyEnterPress}
    >
      <DialogTitle
        style={{ display: "flex", justifyContent: "space-between" }}
        id="responsive-dialog-title"
      >
        <div>
          {dialogtitle} {t("incidentLocation")}
        </div>
        <div>
          <IconButton onClick={handleClose} aria-label="show more">
            <Icon>close</Icon>
          </IconButton>
        </div>
      </DialogTitle>
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          ref={formRef}
          autoSave={false}
          autoComplete={false}
        >
          <DialogContent dividers style={{ height: "510px", overflow: "auto" }}>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <Grid container spacing={1} className="mb-12">
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <div ref={searchInputRef}>
                      <CommonAddressReactAutoComplete
                        onSelect={handleOnSelect}
                        handleClear={handleOnClear}
                      />
                    </div>
                  </Grid>
                </Grid>
                {editButtonFlag ? (
                  <IncidentAddressForm
                    control={control}
                    locationTypes={ndxData?.NDX_LocationCategoryCodeType}
                    locationType={locationType}
                    handleLocationCallBack={handleLocationCallBack}
                    disableLocationType={disableLocationType}
                    sendUpdateRequest={sendUpdateRequest}
                    handleCheckBox={handleCheckBox}
                    earliestDate={earliestDate}
                    handleEarliestDateChange={handleEarliestDateChange}
                    latestDate={latestDate}
                    handleLatestDateChange={handleLatestDateChange}
                    reportDate={reportDate}
                    handleReportDateChange={handleReportDateChange}
                    hideTextBoxes={hideTextBoxes}
                    dataForHistory={dataForHistory}
                  />
                ) : (
                  <IncidentAddressDisplay
                    displayTextBoxes={displayTextBoxes}
                    editButtonData={editButtonData}
                    handleClose={handleClose}
                  />
                )}
              </Grid>
            </Grid>
          </DialogContent>

          {!editButtonFlag && editButtonData == null && (
            <DialogActions
              style={{
                position: "sticky",
                bottom: 0,
                zIndex: 1,
                padding: "8px 24px",
              }}
            >
              <Button
                id="saveIncident"
                type="submit"
                color="primary"
                autoFocus
                variant="contained"
                className="m-4"
                onClick={displayTextBoxes}
              >
                {t("addNewIncident")}
              </Button>
            </DialogActions>
          )}
          {(editButtonFlag || editButtonData) && (
            <DialogActions
              style={{
                position: "sticky",
                bottom: 0,
                zIndex: 1,
                padding: "8px 24px",
              }}
            >
              <SaveCancelButtonGroup
                onCancel={handleClose}
                saveText={t("save")}
                cancelText={t("cancel")}
                saveButtonId="save"
                cancelButtonId="cancel"
              />
            </DialogActions>
          )}
        </form>
      </FormProvider>
    </Dialog>
  );
});

export default AddIncident;