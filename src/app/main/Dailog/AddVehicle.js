import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Controller, useForm } from 'react-hook-form';
import { Backdrop, TextField } from '@mui/material';
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import SelectDropDown from "../SharedComponents/SelectDropDownControl/SelectDropDown";
import CommonCheckBox from "../SharedComponents/CheckBoxControl/CheckBoxControl";
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import { AddVehicleInvolved, clearVehicleDetails, GetTagStateList, GetVehicleColorList, GetVehicleMakeList, GetVehicleModelsAllList, GetVehicleStyleList, GetVehicleTagTypeList, GetVehicleYearsList } from "../store/vehicleSlice";
import Autocomplete from '@mui/material/Autocomplete';
import { isEmptyOrNull } from "../utils/utils";
import VehicleSearch from "../SharedComponents/SearchComponent/VehicleSearch";
import FuseLoading from "@fuse/core/FuseLoading";
import { UpdateVehicleInvolved } from "../store/dispatchCallSlice";
import CommonAutoComplete, { handleKeyDown } from "../SharedComponents/CommonAutoComplete/CommonAutoComplete";

const useStyles = makeStyles((theme) => ({
  formControl: {
    minWidth: 120,
    width: "100%",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
  paperHeight: {
    height: 230, // Set the height of options here
  },
  backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const AddVehicle = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const classes = useStyles();
  const dispatch = useDispatch();
  const [open, setOpen] = React.useState(false);
  const [vehicleId, setVehicleId] = React.useState(0);
  const [VehicleInvolvedID, setVehicleInvolvedID] = React.useState(0);
  const [modelID, setModelId] = React.useState(null);
  const [primaryColor, setPrimaryColor] = React.useState(null);
  const [secondaryColor, setSecondaryColor] = React.useState(null);
  const [makeId, setMakeId] = React.useState(null);
  const [styleId, setStyleId] = React.useState(null);
  const [tagstate, setTagstate] = React.useState(null);
  const [tagYear, settagYear] = React.useState(null);
  const [tagTypeId, setTagTypeId] = React.useState(null);
  const [isSuspectVehicle, setIsSuspectVehicle] = React.useState(false);
  const [impounded, setImpounded] = React.useState(false);
  const [isRecovered, setIsRecovered] = React.useState(false);
  const [tagNumber, setTagNumber] = React.useState("");
  const [modelYear, setModelYear] = React.useState('');
  const [vin, setVin] = React.useState("");
  const [editVehicleData, setEditVehicleData] = React.useState(null);

  const VehicleMakeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList);
  const VehicleTagTypeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleTagTypeList);
  const VehicleColorList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList);
  const VehicleStyleList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleStyleList);
  const VehicleModelsAllList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleModelsAllList);
  const VehicleYearsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList);
  const TagStateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.TagStateList);
  const currentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
  const vehicleDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicleDetails);
  const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.isloading);

  const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
    mode: 'onChange',
  });
  const { isValid, dirtyFields, errors } = formState;

  const ClearAll = () => {
    setModelId(null);
    setPrimaryColor(null);
    setSecondaryColor(null);
    setMakeId(null);
    setTagTypeId(null);
    setStyleId(null);
    setIsSuspectVehicle(false);
    setImpounded(false);
    setIsRecovered(false);
    setTagNumber('');
    setModelYear('');
    setVin('');
    setTagstate(null);
    settagYear(null);
    setVehicleId(0);
    dispatch(clearVehicleDetails());
  };

  useEffect(() => {
    if (vehicleDetails !== null) {
      setVehicleId(vehicleDetails.vehicleID);

      const modelId = VehicleModelsAllList && VehicleModelsAllList.find(x => x.modelID === vehicleDetails.modelID)
      setModelId(modelId ?? null);

      const primaryColor = VehicleColorList.filter(x => x.id === vehicleDetails.color1ID);
      const secondaryColor = VehicleColorList.filter(x => x.id === vehicleDetails.color2ID);
      setPrimaryColor(primaryColor.length > 0 ? primaryColor[0] : null);
      setSecondaryColor(secondaryColor.length > 0 ? secondaryColor[0] : null);

      const makeId = VehicleMakeList && VehicleMakeList.find(x => x.makeID === vehicleDetails.makeID);
      setMakeId(makeId ?? null);

      const tagType = VehicleTagTypeList && VehicleTagTypeList.find(x => x.id === vehicleDetails.tagTypeID);
      setTagTypeId(tagType ?? null);

      const styleId = VehicleStyleList && VehicleStyleList.find(x => x.id === vehicleDetails.styleID)
      setStyleId(styleId ?? null);

      setIsSuspectVehicle(vehicleDetails.isSuspectVehicle);
      setImpounded(vehicleDetails.impounded);
      setIsRecovered(vehicleDetails.isRecovered);

      const tagState = TagStateList && TagStateList.find(x => x === vehicleDetails.tagState);
      setTagstate(tagState ?? null);

      setTagNumber(vehicleDetails.tagNumber);

      setModelYear(vehicleDetails.modelYear);
      setVin(vehicleDetails.vin);

      const tagYear = VehicleYearsList && VehicleYearsList.find(x => x === vehicleDetails.tagYear);
      settagYear(tagYear ?? null);

      setVehicleInvolvedID(editVehicleData?.vehicleInvolvedID ?? 0);
    }
  }, [vehicleDetails, editVehicleData]);

  const handleClickOpenVehicle = () => { setOpen(true); };

  const handleClose = () => {
    dispatch(clearVehicleDetails());
    ClearAll();
    setOpen(false);
  };
  const formRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openAddVehicle(editData) {
      dispatch(GetVehicleColorList());
      dispatch(GetVehicleMakeList());
      dispatch(GetVehicleTagTypeList());
      dispatch(GetVehicleStyleList());
      dispatch(GetVehicleYearsList());
      dispatch(GetVehicleTagTypeList());
      dispatch(GetTagStateList());
      dispatch(GetVehicleModelsAllList());
      setEditVehicleData(editData);
      handleClickOpenVehicle();
    },
  }));

  const handleChangeModel = (value, newValue) => {
    if (newValue) {
      setModelId(newValue);
    } else {
      setModelId(null);
    }
  }
  const handleChangeMake = (value, newValue) => {
    if (newValue) {
      setMakeId(newValue);
    } else {
      setMakeId(null);
    }
  }
  const handleChangeStyle = (value, newValue) => {
    if (newValue) {
      setStyleId(newValue);
    } else {
      setStyleId(null);
    }
  }
  const handleChangeTagType = (value, newValue) => {
    if (newValue) {
      setTagTypeId(newValue);
    } else {
      setTagTypeId(null);
    }
  }
  const handleChangeIsSuspectVehicle = (value) => { setIsSuspectVehicle(value); }
  const handleChangeImpounded = (value) => { setImpounded(value); }
  const handleChangeIsRecovered = (value) => { setIsRecovered(value); }

  const onSubmit = (model) => {
    if (currentCall.callID !== undefined) {
      if (VehicleInvolvedID == 0) {
        const data = {
          "VehicleInvolvedID": VehicleInvolvedID,
          "CallID": currentCall.callID,
          "Vehicle": {
            "VehicleID": vehicleId,
            "Color1ID": isEmptyOrNull(primaryColor) ? 0 : primaryColor.id,
            "Color2ID": isEmptyOrNull(secondaryColor) ? 0 : secondaryColor.id,
            "StyleID": isEmptyOrNull(styleId) ? null : styleId?.id,
            "TagNumber": tagNumber,
            "TagState": tagstate,
            "MakeID": isEmptyOrNull(makeId) ? null : makeId?.makeID,
            "ModelID": isEmptyOrNull(modelID) ? null : modelID?.modelID,
            "ModelYear": modelYear,
            "VIN": vin,
            "TagTypeID": isEmptyOrNull(tagTypeId) ? null : tagTypeId?.id,
            "TagYear": tagYear,
            "isSuspectVehicle": vehicleDetails !== null ? vehicleDetails?.isSuspectVehicle : "false",
            "impounded": vehicleDetails !== null ? vehicleDetails?.impounded : "false",
            "isRecovered": vehicleDetails !== null ? vehicleDetails?.isRecovered : "false",
            "propertyParentTypeID": vehicleDetails !== null ? vehicleDetails?.propertyParentTypeID : "4",
            "propertyLossType": vehicleDetails !== null ? vehicleDetails?.propertyLossType : "1",
            "reportID": vehicleDetails !== null ? vehicleDetails?.reportID : "0",
          }
        }
        dispatch(AddVehicleInvolved(data));
      } else {
        const body = {
          "vehicleInvolvedID": VehicleInvolvedID,
          "callID": currentCall.callID,
          "vehicle": {
            "vehicleID": vehicleId,
            "color1ID": isEmptyOrNull(primaryColor) ? 0 : primaryColor.id,
            "color2ID": isEmptyOrNull(secondaryColor) ? 0 : secondaryColor.id,
            "styleID": isEmptyOrNull(styleId) ? null : styleId?.id,
            "tagNumber": tagNumber,
            "tagState": tagstate,
            "makeID": isEmptyOrNull(makeId) ? null : makeId?.makeID,
            "modelID": isEmptyOrNull(modelID) ? null : modelID?.modelID,
            "modelYear": modelYear,
            "vin": vin,
            "tagTypeID": isEmptyOrNull(tagTypeId) ? null : tagTypeId?.id,
            "tagYear": tagYear,
            "isSuspectVehicle": vehicleDetails !== null ? vehicleDetails?.isSuspectVehicle : "false",
            "impounded": vehicleDetails !== null ? vehicleDetails?.impounded : "false",
            "isRecovered": vehicleDetails !== null ? vehicleDetails?.isRecovered : "false",
            "propertyParentTypeID": vehicleDetails !== null ? vehicleDetails?.propertyParentTypeID : "4",
            "propertyLossType": vehicleDetails !== null ? vehicleDetails?.propertyLossType : "1",
            "reportID": vehicleDetails !== null ? vehicleDetails?.reportID : "0",
          }
        }
        dispatch(UpdateVehicleInvolved(body));
      }
    }
    ClearAll();
    handleClose();
  };

  const handleTagChange = (event) => {
    setTagNumber(event.target.value);
  };

  const handleModelYearChange = (event) => {
    setModelYear(event.target.value);
  };

  const handleVinChange = (event) => {
    setVin(event.target.value);
  };


  const handleChangeColor2 = (event, newValue) => {
    if (newValue !== null) {
      setSecondaryColor(newValue);
    }
  };

  const handleChangeColor1 = (event, newValue) => {
    if (newValue !== null) {
      setPrimaryColor(newValue);
    }
  }

  const handleChangetagState = (event, newValue) => {
    if (newValue) {
      setTagstate(newValue);
    } else {
      setTagstate(null);
    }
  }
  const handleChangeYear = (event, newValue) => {
    if (newValue) {
      settagYear(newValue);
    } else {
      settagYear(null);
    }
  }

  const handleTagStateInput = (event, inputValue) => {
    if (!inputValue) return;

    const inputStr = inputValue.toString().toLowerCase();

    const matchedOptions = TagStateList && TagStateList.filter(option => {
      const optionLabel = option;

      return optionLabel.toString().toLowerCase().startsWith(inputStr);
    });

    if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
      handleChangetagState(null, matchedOptions[0]);
    }
  };

  const handleYearInput = (event, inputValue) => {
    if (!inputValue) return;

    const inputStr = inputValue.toString().toLowerCase();

    const matchedOptions = VehicleYearsList && VehicleYearsList.filter(option => {
      const optionLabel = option;

      return optionLabel.toString().toLowerCase().startsWith(inputStr);
    });

    if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
      handleChangeYear(null, matchedOptions[0]);
    }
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
        <IconButton
          onClick={handleClose}
          aria-label="show more"
          className='flex justify-end mr-15 ml-[96%]'
        >
          <Icon>close</Icon>
        </IconButton>
        <DialogTitle id="responsive-dialog-title">
          {t("vehicleEntry")}
        </DialogTitle>

        <DialogContent dividers style={{ height: "500px" }}>
          <Backdrop className={classes.backdrop} open={isloadingvalue}>
            <FuseLoading variant="determinate" />
          </Backdrop>
          <form ref={formRef} onSubmit={handleSubmit(onSubmit)} >
            <Grid container spacing={1}>
              <Grid container spacing={1} className="mb-4 mt-4 ml-3">
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="VehicleSearch" />} onReset={() => { }}>
                    <VehicleSearch isTrafficStop={false} ></VehicleSearch>
                  </ErrorBoundary>
                </Grid>
              </Grid>

              <Grid container spacing={1} className="mb-4 mt-4">
                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete" />} onReset={() => { }}>
                    <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      onChange={handleChangetagState}
                      onInputChange={handleTagStateInput}
                      classes={{ paper: classes.paperHeight }}
                      options={TagStateList}
                      getOptionLabel={(option) => option}
                      value={tagstate}
                      renderInput={(params) => <TextField {...params} label={t("tagState")} />}
                      onKeyDown={(event) => {
                        if (event.key === 'Tab') {
                          const listboxNode = document.querySelector('[role="listbox"]');
                          if (listboxNode) {
                            const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                            if (activeOption) {
                              const selectedItem = TagStateList && TagStateList.find(option => option === activeOption.innerText);
                              if (selectedItem) {
                                handleChangetagState(null, selectedItem);
                              }
                            }
                          }
                        }
                      }}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <Controller
                    name="TagNumber"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        value={tagNumber}
                        onChange={handleTagChange}
                        label={t("tagNumber")}
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete" />} onReset={() => { }}>
                    <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      onChange={handleChangeYear}
                      onInputChange={handleYearInput}
                      options={VehicleYearsList}
                      classes={{ paper: classes.paperHeight }}
                      getOptionLabel={(option) => option}
                      value={tagYear}
                      renderInput={(params) => <TextField {...params} label={t("tagYear")} />}
                      onKeyDown={(event) => {
                        if (event.key === 'Tab') {
                          const listboxNode = document.querySelector('[role="listbox"]');
                          if (listboxNode) {
                            const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                            if (activeOption) {
                              const selectedItem = VehicleYearsList && VehicleYearsList.find(option => option == activeOption.innerText);
                              if (selectedItem) {
                                handleChangeYear(null, selectedItem);
                              }
                            }
                          }
                        }
                      }}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_TagType" />} onReset={() => { }}>
                    <CommonAutoComplete
                      parentCallback={handleChangeTagType}
                      options={VehicleTagTypeList || []}
                      value={tagTypeId}
                      fieldName={t('tagType')}
                      optionLabel={"description"}
                      onKeyDown={handleKeyDown}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                  <Controller
                    name="VIN"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        onChange={handleVinChange}
                        value={vin}
                        label={t("vin")}
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={1} className="mb-4 mt-4">

                <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                  <Controller
                    name="ModelYear"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        className="w-full"
                        type="text"
                        value={modelYear}
                        onChange={handleModelYearChange}
                        label={t("modelYear")}
                        variant="outlined"
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_MakeDescription" />} onReset={() => { }}>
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

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_MODEL" />} onReset={() => { }}>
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

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Style" />} onReset={() => { }}>
                    <CommonAutoComplete
                      parentCallback={handleChangeStyle}
                      options={VehicleStyleList || []}
                      value={styleId}
                      fieldName={t('style')}
                      optionLabel={"description"}
                      onKeyDown={handleKeyDown}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete" />} onReset={() => { }}>
                    <CommonAutoComplete
                      parentCallback={handleChangeColor1}
                      options={VehicleColorList || []}
                      value={primaryColor}
                      fieldName={t('primaryColor')}
                      optionLabel={"description"}
                      onKeyDown={handleKeyDown}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete" />} onReset={() => { }}>
                    <CommonAutoComplete
                      parentCallback={handleChangeColor2}
                      options={VehicleColorList || []}
                      value={secondaryColor}
                      fieldName={t('secondaryColor')}
                      optionLabel={"description"}
                      onKeyDown={handleKeyDown}
                    />
                  </ErrorBoundary>
                </Grid>

                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                </Grid>

                <Grid className="flex flex-row" item xs={12} sm={12} md={12} lg={2} xl={6}>
                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonCheckBox" />} onReset={() => { }}>
                    <CommonCheckBox
                      value={isSuspectVehicle}
                      inputLable={t("isSuspectVehicle")}
                      parentHandleChange={handleChangeIsSuspectVehicle} />
                  </ErrorBoundary>

                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonCheckBox" />} onReset={() => { }}>
                    <CommonCheckBox
                      value={impounded}
                      inputLable={t("impounded")}
                      parentHandleChange={handleChangeImpounded} />
                  </ErrorBoundary>

                  <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonCheckBox" />} onReset={() => { }}>
                    <CommonCheckBox
                      value={isRecovered}
                      inputLable={t("isRecovered")}
                      parentHandleChange={handleChangeIsRecovered} />
                  </ErrorBoundary>
                </Grid>
              </Grid>
            </Grid>

            <div className="float-right">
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
      </Dialog>
    </div>
  );
});

export default AddVehicle;
