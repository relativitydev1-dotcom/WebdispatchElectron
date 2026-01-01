import React, { useEffect } from "react";
import { Autocomplete, Button, Grid } from "@mui/material";
import { TextField } from '@mui/material';
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { isEmptyOrNull } from "../../utils/utils";
import VehicleSearch from "../SearchComponent/VehicleSearch";
import { AddTrafficVehicle, UpdateVehicleInvolved } from "../../store/dispatchCallSlice";
import { Box } from "@mui/system";
import Loader from "../Loader/Loader";
import CommonAutoComplete, { handleKeyDown } from "../CommonAutoComplete/CommonAutoComplete";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

const useStyles = makeStyles((theme) => ({
  formControl: {
    minWidth: 120,
    width: "100%",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
  paperHeight: {
    maxHeight: 'none',
    overflowY: 'visible',
  },
  listbox: {
    maxHeight: 230,
    overflowY: 'auto',
  },
  backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));


const AddVehicleManual = (props) => {
  const { t } = useTranslation('languageConfig');
  const classes = useStyles();
  const dispatch = useDispatch();

  const VehicleMakeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList);
  const VehicleTagTypeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleTagTypeList);
  const VehicleColorList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList);
  const VehicleStyleList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleStyleList);
  const VehicleModelsAllList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleModelsAllList);
  const VehicleYearsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList);
  const vehicleDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicleDetails);
  const TagStateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.TagStateList);
  const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
  const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);

  const { setValue, handleSubmit } = useForm({
    mode: 'onChange'
  });

  const [makeId, setMakeId] = React.useState(null);
  const [primaryColor, setPrimaryColor] = React.useState(null);
  const [modelID, setModelId] = React.useState(null);
  const [secondaryColor, setSecondaryColor] = React.useState(null);
  const [styleId, setStyleId] = React.useState(null);
  const [modelYear, setModelYear] = React.useState(null);
  const [tagYear, settagYear] = React.useState(null);
  const [tagTypeId, setTagTypeId] = React.useState(null);
  const [tagNumber, setTagNumber] = React.useState("");
  const navbarTheme = useSelector(selectNavbarTheme);
  const [vin, setVin] = React.useState("");
  let defaultState = isEmptyOrNull(TagStateList) ? "" : TagStateList.find(option => option.state === 'AR');
  const [tagstate, setTagstate] = React.useState(defaultState);
  const [vehicleInvolvedID, setVehicleInvolvedID] = React.useState(0);
  const [vehicleID, setVehicleID] = React.useState(0);

  useEffect(() => {
    if (vehicleDetails !== null) {
      let primaryColor = VehicleColorList.find(x => x.id === vehicleDetails.color1ID);
      let secondaryColor = VehicleColorList.find(x => x.id === vehicleDetails.color2ID);
      let vehicleMake = VehicleMakeList.find(x => x.makeID === vehicleDetails.makeID);
      let vehicleTagType = VehicleTagTypeList.find(x => x.id === vehicleDetails.tagTypeID);
      let vehicleStyle = VehicleStyleList.find(x => x.id === vehicleDetails.styleID);
      let modelyear = VehicleYearsList.find(x => x.year == vehicleDetails.modelYear)
      let tagyear = VehicleYearsList.find(x => x.year == vehicleDetails.tagYear)
      let model = VehicleModelsAllList.find(x => x.modelID === vehicleDetails.modelID);
      setPrimaryColor(primaryColor ?? null);
      setSecondaryColor(secondaryColor ?? null);
      setMakeId(vehicleMake ?? null);
      setModelId(model ?? null);
      setTagTypeId(vehicleTagType ?? null);
      setStyleId(vehicleStyle ?? null);
      setModelYear(modelyear ?? null);
      settagYear(tagyear ?? null);
      setTagNumber(vehicleDetails.tagNumber);
      setVin(vehicleDetails.vin);
      setVehicleID(vehicleDetails.vehicleID);
      setTagstate(tagstate);
      setVehicleInvolvedID(props?.editVehicleData?.vehicleInvolvedID ?? 0);
    }
  }, [vehicleDetails]);

  const ClearAll = () => {
    setPrimaryColor(null);
    setSecondaryColor(null);
    setModelId(null);
    setMakeId(null);
    setStyleId(null);
    setModelYear(null);
    setTagTypeId(null);
    setTagNumber("");
    setVin("");
    settagYear("");
    setTagstate(defaultState);
    setVehicleInvolvedID(0);
    setVehicleID(0);
  };

  const handleCancel = () => {
    ClearAll();
    props.handleClose();
  };

  const handleChangeColor2 = (event, newValue) => {
    if (newValue) {
      setSecondaryColor(newValue);
    } else {
      setSecondaryColor(null);
    }
  };

  const handleChangeColor1 = (event, newValue) => {
    if (newValue) {
      setPrimaryColor(newValue);
    } else {
      setPrimaryColor(null);
    }
  };

  const handleChangeTagType = (event, newValue) => {
    if (newValue) {
      setTagTypeId(newValue);
    } else {
      setTagTypeId(null);
    }
  };

  const handleChangeMake = (event, newValue) => {
    if (newValue) {
      setMakeId(newValue);
    } else {
      setMakeId(null);
    }
  };

  const handleChangeTagYear = (event, newValue) => {
    if (newValue) {
      settagYear(newValue);
    } else {
      settagYear(null);
    }
  };

  const handleChangeModelYear = (event, newValue) => {
    if (newValue) {
      setModelYear(newValue);
    } else {
      setModelYear(null);
    }
  };

  const handleChangeModel = (event, newValue) => {
    if (newValue) {
      setModelId(newValue);
    } else {
      setModelId(null);
    }
  };

  const handleChangeStyle = (event, newValue) => {
    if (newValue) {
      setStyleId(newValue);
    } else {
      setStyleId(null);
    }
  };

  const handleTagChange = (newValue) => { setTagNumber(newValue.currentTarget.value); }
  const handleVinChange = (newValue) => { setVin(newValue.currentTarget.value); }

  const onSubmit = async () => {
    if (selectedCall.callID !== undefined) {
      if (vehicleInvolvedID == 0) {
        const data = {
          "VehicleInvolvedID": vehicleInvolvedID,
          "CallID": selectedCall.callID,
          "Vehicle": {
            "VehicleID": vehicleID,
            "Color1ID": isEmptyOrNull(primaryColor) ? 0 : primaryColor.id,
            "Color2ID": isEmptyOrNull(secondaryColor) ? 0 : secondaryColor.id,
            "StyleID": isEmptyOrNull(styleId) ? 0 : styleId.id,
            "TagNumber": tagNumber,
            "TagState": isEmptyOrNull(tagstate) ? "" : tagstate.state,
            "MakeID": isEmptyOrNull(makeId) ? 0 : makeId.makeID,
            "ModelID": isEmptyOrNull(modelID) ? 0 : modelID.modelID,
            "ModelYear": isEmptyOrNull(modelYear) ? 0 : modelYear.year,
            "VIN": vin,
            "TagTypeID": isEmptyOrNull(tagTypeId) ? 0 : tagTypeId.id,
            "TagYear": isEmptyOrNull(tagYear) ? 0 : tagYear.year,
            "IsSuspectVehicle": vehicleDetails !== null ? vehicleDetails.isSuspectVehicle : "false",
            "Impounded": vehicleDetails !== null ? vehicleDetails.impounded : "false",
            "IsRecovered": vehicleDetails !== null ? vehicleDetails.isRecovered : "false",
            "PropertyParentTypeID": vehicleDetails !== null ? vehicleDetails.propertyParentTypeID : "4",
            "PropertyLossType": vehicleDetails !== null ? vehicleDetails.propertyLossType : "1",
            "ReportID": vehicleDetails !== null ? vehicleDetails.reportID : "0",
          }
        }
        await dispatch(AddTrafficVehicle(data));
      } else {
        const body = {
          "vehicleInvolvedID": vehicleInvolvedID,
          "callID": selectedCall.callID,
          "vehicle": {
            "vehicleID": vehicleID,
            "color1ID": isEmptyOrNull(primaryColor) ? 0 : primaryColor.id,
            "color2ID": isEmptyOrNull(secondaryColor) ? 0 : secondaryColor.id,
            "styleID": isEmptyOrNull(styleId) ? 0 : styleId.id,
            "tagNumber": tagNumber,
            "tagState": isEmptyOrNull(tagstate) ? "" : tagstate.state,
            "makeID": isEmptyOrNull(makeId) ? 0 : makeId.makeID,
            "modelID": isEmptyOrNull(modelID) ? 0 : modelID.modelID,
            "modelYear": isEmptyOrNull(modelYear) ? 0 : modelYear.year,
            "vin": vin,
            "tagTypeID": isEmptyOrNull(tagTypeId) ? 0 : tagTypeId.id,
            "tagYear": isEmptyOrNull(tagYear) ? 0 : tagYear.year,
            "isSuspectVehicle": vehicleDetails !== null ? vehicleDetails.isSuspectVehicle : "false",
            "impounded": vehicleDetails !== null ? vehicleDetails.impounded : "false",
            "isRecovered": vehicleDetails !== null ? vehicleDetails.isRecovered : "false",
            "propertyParentTypeID": vehicleDetails !== null ? vehicleDetails.propertyParentTypeID : "4",
            "propertyLossType": vehicleDetails !== null ? vehicleDetails.propertyLossType : "1",
            "reportID": vehicleDetails !== null ? vehicleDetails.reportID : "0",
          }
        }
        await dispatch(UpdateVehicleInvolved(body));
      }
    }
    handleCancel();
  }

  return (
    <div style={{ position: 'relative' }}>
      <Loader loading={vehicleLoader} />
      <form >
        <Box sx={{
          border: '1px solid lightgrey',
          borderTop: 0,
          borderRadius: '2px',
          paddingBottom: '50px',
          paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
        }}
        >
          <>
            <Box component="fieldset" sx={{ border: '1px solid #ccc', paddingBottom: 4, padding: 0, borderRadius: '5px' }}>
              <legend style={{ padding: '10 20px', fontSize: '1.3rem' }}>{t("search")}</legend>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <VehicleSearch isTrafficStop={true} />
              </Grid>
            </Box>
            <hr
              className="mt-12 mb-8"
              style={{
                height: "3px", backgroundColor: navbarTheme.palette.mode === 'light' ? 'black' : 'white',
                border: "none"
              }}
            />
            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
              <Grid item xs={12} sm={4.5} md={4.5} lg={4.5} xl={4.5}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleMakeList" />} onReset={() => { }}>
                  <CommonAutoComplete
                    parentCallback={handleChangeMake}
                    options={VehicleMakeList || []}
                    value={makeId}
                    fieldName={t('makeDescription')}
                    optionLabel={"makeDesc"}
                    onKeyDown={handleKeyDown}
                  />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={4.5} md={4.5} lg={4.5} xl={4.5}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleModelsAllList" />} onReset={() => { }}>
                  <CommonAutoComplete
                    parentCallback={handleChangeModel}
                    options={VehicleModelsAllList || []}
                    value={modelID}
                    fieldName={t('model')}
                    optionLabel={"modelDesc"}
                    onKeyDown={handleKeyDown}
                  />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleYearsList" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeModelYear} options={VehicleYearsList} value={modelYear}
                    fieldName={t("modelYear")} optionLabel={"year"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
            </Grid>
            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleYearsList" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeTagYear} options={VehicleYearsList} value={tagYear}
                    fieldName={t("tagYear")} optionLabel={"year"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <TextField
                  label={t("tagNumber")}
                  className='w-full'
                  value={tagNumber}
                  onChange={handleTagChange}
                />
              </Grid>
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <TextField
                  label={t("vin")}
                  className='w-full'
                  value={vin}
                  onChange={handleVinChange}
                />
              </Grid>
            </Grid>
            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
              <Grid item xs={12} sm={3.5} md={3.5} lg={3.5} xl={3.5}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleColorList" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeColor1} options={VehicleColorList} value={primaryColor}
                    fieldName={t("primaryColor")} optionLabel={"description"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={3.5} md={3.5} lg={3.5} xl={3.5}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleColor2List" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeColor2} options={VehicleColorList} value={secondaryColor}
                    fieldName={t("secondaryColor")} optionLabel={"description"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
              <Grid item xs={12} sm={5} md={5} lg={5} xl={5}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleStyleList" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeStyle} options={VehicleStyleList}
                    value={styleId}
                    fieldName={t("style")} optionLabel={"description"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
            </Grid>
            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <ErrorBoundary
                  FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleTagTypeList" />} onReset={() => { }}>
                  <CommonAutoComplete parentCallback={handleChangeTagType} options={VehicleTagTypeList}
                    value={tagTypeId}
                    fieldName={t("tagType")} optionLabel={"description"} onKeyDown={handleKeyDown} />
                </ErrorBoundary>
              </Grid>
            </Grid>
          </>
          <div className="float-right">
            <Button
              onClick={handleSubmit(onSubmit)}
              color="secondary"
              className="m-4"
              autoFocus
              variant="contained"
            >
              {t("save")}
            </Button>
            <Button
              autoFocus
              onClick={handleCancel}
              color="primary"
              variant="contained"
              className="m-4"
            >
              {t("cancel")}
            </Button>
          </div>
        </Box>
      </form>
    </div>
  );
}

export default AddVehicleManual;