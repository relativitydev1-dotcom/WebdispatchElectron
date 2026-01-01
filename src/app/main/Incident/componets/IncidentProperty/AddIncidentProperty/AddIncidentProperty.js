
import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState, useCallback, useMemo, useReducer } from "react";
import "./AddIncidentProperty.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import { newUserAudit } from "src/app/main/store/userAuditSlice";
import { Controller, useForm } from "react-hook-form";
import Grid from "@mui/material/Grid";
import { TextField, FormControl, Autocomplete, } from "@mui/material";
import { IsCheckMongooseObjectId, calculateReviewDate, checkDifferentObject, checkHistory, checkValueEmptyOrNull, evidencePermanatValidation, generateUniqueNumberId, getHighlightStyle, isEmptyOrNull, sanitizeProperty } from "src/app/main/utils/utils";
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import {
    UpdateProperty, saveProperty,
} from "src/app/main/store/incidentPropertySlice";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import { ErrorBoundary } from "react-error-boundary";
import ReactAutoCompleteSearch from "src/app/main/SharedComponents/ReactAutoCompleteSearch/ReactAutoCompleteSearch";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { Box } from "@mui/system";
import { makeStyles } from "@mui/styles";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import AddIncidentPerson from "../../IncidentPerson/AddIncidentPerson/AddIncidentPerson";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import FormDatePicker from "src/app/main/SharedComponents/SharedFormFields/FormDatePicker";
import FormDateTimePicker from "src/app/main/SharedComponents/SharedFormFields/FormDateTimePicker";
import MultiFileUpload from "src/app/main/SharedComponents/SharedFormFields/MultiFileUpload";
import FreeFormAutocomplete, { handleSelectKeyDownFreeForm } from "src/app/main/SharedComponents/FreeFormAutoComplete/FreeFormAutoComplete";

let formData = new FormData();

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    paperHeight: {
        height: 150, // Set the height of options here
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const defaultValues = {
    recoveredValue: '',
    recoveredBy: '',
    quantity: 1,
    model: '',
    description: '',
    estimatedValue: '',
    serialNumber: '',
    evidenceNumber: '',
    evidenceStatus: 'Intake',
    agencyExhibitNumber: '',
    evidenceLocation: '',
    acquiredBy: '',
    acquiredLocation: '',
    dispositionReason: '',
    reconciliationHistory: '',
    custodyHistory: '',
    labResults: '',
    nextAction: '',
    ownedAppliedNumber: '',
    drugType: '',
    drugName: '',
    pharmacy: '',
    testedVia: '',
    prescriptionNumber: '',
    submittedToLab: '',
    drugQuantity: '',
    recoveryCondition: '',
    ncicNumber: '',
    ncicStatus: '',
    Add_Number: '',
    AddNum_Suf: '',
    St_PreDir: '',
    St_Name: '',
    St_PosTyp: '',
    St_PosDir: '',
    Building: '',
    Addr_Type: '',
    Unit: '',
    Floor: '',
    Post_City: '',
    State: '',
    Zip_Code: '',
    Plus_4: '',
    Latitude: '',
    Longitude: '',
};

const AddIncidentProperty = forwardRef((props, ref) => {
    const { control, setValue, handleSubmit, reset } = useForm({
        mode: "onChange",
        defaultValues
    });
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();
    const classes = useStyles();
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const propertyInvolvements = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.propertyInvolvements);
    const brands = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.brands);
    const calibers = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.calibers);
    const propertyCategory = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.category);
    const user = useSelector(({ auth }) => auth.user);
    const ndxData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData);
    const farmEquipmentBrands = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.farmEquipmentBrands);
    const vehicleMake = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.vehicleMake);
    const gunMakesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.gunMakesList);
    const evidenceNextActionList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.evidenceNextActionList);

    const [incidentPersons, setIncidentPersons] = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.personIncident.incidentPersonData);
    const [open, setOpen] = React.useState(false);
    const [dialogtitle, setDialogTitle] = React.useState("");
    const [buttonType, setButtonType] = React.useState("Save");
    const [uniqueID, setUniqueID] = React.useState(null);
    const [editData, setEditData] = React.useState(null);
    const [involvementLossType, setInvolvementLossType] = React.useState(null);
    const [category, setCategory] = React.useState(null);
    const [measure, setMeasure] = React.useState(null);
    const [brand, setBrand] = React.useState(null);
    const [caliber, setCaliber] = React.useState(null);
    const [owner, setOwner] = React.useState(null);

    const [recoveredDate, setRecoveredDate] = React.useState(new Date());
    const [submittedDate, setSubmittedDate] = React.useState(null);
    const [acquiredDate, setAcquiredDate] = React.useState(new Date());
    const [reviewDate, setReviewDate] = React.useState(new Date());
    const [recovered, setRecovered] = React.useState(false);
    const [ncic, setNcic] = React.useState(false);
    const [evidence, setEvidence] = React.useState(false);
    const inputRef = useRef(null);
    const [dropdownOpen, setDropdownOpen] = React.useState(false);
    const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
    const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
    const [isRecoveredFocused, setIsRecoveredFocused] = React.useState(false);
    const [isAddButtonFocused, setIsAddButtonFocused] = React.useState(false);
    const [isNcicFocused, setIsNcicFocused] = React.useState(false);
    const [isEvidenceFocused, setIsEvidenceFocused] = React.useState(false);
    const [propertyOpen, setPropertyOpen] = React.useState(null);
    const [measureOpen, setMeasureOpen] = React.useState(null);
    const [caliberOpen, setCaliberOpen] = React.useState(null);
    const [brandOpen, setBrandOpen] = React.useState(null);
    const [drugType, setDrugType] = React.useState(null);
    const [gunType, setGunType] = React.useState(null);
    const [gunDescription, setGunDescription] = React.useState(null);
    const [permanent, setPermanent] = React.useState(false);
    const [markLostFound, setMarkLostFound] = React.useState(false);
    const [attachmentList, setAttachmentList] = React.useState([]);
    const [brandList, setBrandList] = React.useState([]);
    const [nextAction, setNextAction] = React.useState(null);

    const navbarTheme = useSelector(selectNavbarTheme);
    const backgroundColor = navbarTheme?.palette?.secondary?.main;
    const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
    const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);
    const focusStyle = {
        backgroundColor: "#f0f0f0", // Example highlight color when focused
        border: "2px solid #3f51b5", // Example border color when focused
    };

    const formRef = useRef(null);
    const personRef = useRef();
    const categoryRef = useRef(null);
    const modelRef = useRef(null);
    const quantityRef = useRef(null);
    const drugTypeRef = useRef(null);
    const drugQuantityRef = useRef(null);

    const onAddPerson = (newPerson) => {
        setIncidentPersons([...incidentPersons, newPerson]);
        setOwner(newPerson);
    };

    const onClickAddPerson = (e) => {
        e.stopPropagation();
        personRef.current.handleClickOpen(props.title);
        personRef.current.handleAddPerson = (newPerson) => {
            onAddPerson(newPerson);
        };
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle, data, type) {
            setEditData(data);
            setDialogTitle(dialogtitle);
            setButtonType(type === undefined ? "Save" : type);
            setOpen(true);
        },
    }));

    useEffect(() => {
        const filterNextAction = evidenceNextActionList.find(
            (x) => x.Description.toLowerCase() === "initial review"
        ) || null;

        if (editData) {
            setControlValue(editData);
            setNextAction(editData.evidenceInformation?.nextAction ?? filterNextAction);
        } else {
            setNextAction(filterNextAction);
        }
    }, [editData, evidenceNextActionList]);

    const setControlValue = async (data) => {
        setInvolvementLossType(checkValueEmptyOrNull(data.involvementLossType) === "" ? null : data.involvementLossType);
        setCategory(checkValueEmptyOrNull(data.category) === "" ? null : data.category);
        setMeasure(checkValueEmptyOrNull(data.measure) === "" ? null : data.measure);
        if (data.brand !== undefined && data.brand !== "" && data.brand !== null) {
            if (data.category?.PropertyCategory === "Farm Equipment") {
                await setBrandList(farmEquipmentBrands);
                let farmBrand;
                farmBrand = awaitfarmEquipmentBrands.find((x) => x.FacetValue === data.brand);
                if (farmBrand === undefined) {
                    farmBrand = { _id: 'local', Code: data.brand, FacetValue: data.brand, Description: data.brand }
                }
                await setBrand(farmBrand);
            } else if (data.category?.PropertyCategory === "Firearms") {
                await setBrandList(gunMakesList);
                let gunBrand;
                gunBrand = await gunMakesList.find((x) => x.FacetValue === data.brand);
                if (gunBrand === undefined) {
                    gunBrand = { _id: 'local', Code: data.brand, FacetValue: data.brand, Description: data.brand }
                }
                await setBrand(gunBrand);
            } else if (data.category?.PropertyCategory === "Automobiles") {
                await setBrandList(vehicleMake);
                let vehicleBrand;
                vehicleBrand = await vehicleMake.find((x) => x.FacetValue === data.brand);
                if (vehicleBrand === undefined) {
                    vehicleBrand = { _id: 'local', Code: data.brand, FacetValue: data.brand, Description: data.brand }
                }
                await setBrand(vehicleBrand);
            } else {
                let brand;
                brand = await brands.find((x) => x.Code === data.brand);
                if (brand === undefined) {
                    brand = { _id: 'local', Code: data.brand, FacetValue: data.brand, Description: data.brand }
                }
                await setBrand(brand);
            }
        }
        setCaliber(calibers.find(x => x.Code === data.caliber) ?? null);
        setGunType(ndxData?.NDX_GTYPCodeType.find(x => x.Code === data.gunType) ?? null);
        setGunDescription(ndxData?.NDX_GTYP2CodeType.find(x => x.Code === data.gunDescription) ?? null);
        setOwner(checkValueEmptyOrNull(data.owner) === "" ? null : data.owner);
        setRecovered(data.recovered);
        setNcic(data.ncic);
        setEvidence(data.evidence);
        setSubmittedDate(!isEmptyOrNull(data.submittedDate) ? new Date(data.submittedDate) : null);
        setValue("quantity", data.quantity);
        setValue("model", data.model);
        setValue("description", data.description);
        setValue("estimatedValue", data.estimatedValue);
        setValue("serialNumber", data.serialNumber);
        setValue("ownedAppliedNumber", data.ownedAppliedNumber);
        setDrugType(data.drugType)
        setValue("drugName", data.drugName);
        setValue("pharmacy", data.pharmacy);
        setValue("testedVia", data.testedVia);
        setValue("prescriptionNumber", data.prescriptionNumber);
        setValue("submittedToLab", data.submittedToLab);
        setValue("drugQuantity", data.drugQuantity);
        setUniqueID(data.key);
        if (data.ncicInformation !== undefined) {
            setValue("ncicNumber", data.ncicInformation.ncicNumber);
            setValue("ncicStatus", data.ncicInformation.ncicStatus);
        }
        if (data.recoveryInformation !== undefined) {
            setRecoveredDate(new Date(data.recoveryInformation.recoveredDate));
            setValue("recoveredValue", data.recoveryInformation.recoveredValue);
            setValue("recoveryCondition", data.recoveryInformation.recoveryCondition);
            setValue("recoveredBy", data.recoveryInformation.recoveredBy);
            if (data.recoveryInformation.recoveryLocation !== undefined) {
                setLocation(data.recoveryInformation.recoveryLocation);
            }
        }
        if (data.evidenceInformation !== undefined && data.evidenceInformation !== null) {
            if (data.evidenceInformation.attachments !== undefined && data.evidenceInformation.attachments !== null) {
                setAttachmentList(data.evidenceInformation.attachments)
            }
            setValue("evidenceNumber", data.evidenceInformation.evidenceNumber);
            setValue("evidenceStatus", data.evidenceInformation.evidenceStatus);
            setValue("agencyExhibitNumber", data.evidenceInformation.agencyExhibitNumber);
            setValue("evidenceLocation", data.evidenceInformation.evidenceLocation);
            setAcquiredDate(new Date(data.evidenceInformation.acquiredDate));
            setValue("acquiredBy", data.evidenceInformation.acquiredBy);
            setValue("acquiredLocation", data.evidenceInformation.acquiredLocation);
            //setNextAction(data.evidenceInformation.nextAction)
            setMarkLostFound(data.evidenceInformation.markLostFound)
            setPermanent(data.evidenceInformation.permanent)
            setReviewDate(new Date(data.evidenceInformation.reviewDate));
            setValue("dispositionReason", data.evidenceInformation.dispositionReason);
            setValue("reconciliationHistory", data.evidenceInformation.reconciliationHistory);
            setValue("custodyHistory", data.evidenceInformation.custodyHistory);
            setValue("labResults", data.evidenceInformation.labResults);
        }
    };

    const ClearAll = () => {
        reset(defaultValues);
        setInvolvementLossType(null);
        setCategory(null);
        setMeasure(null);
        setBrand(null);
        setCaliber(null);
        setOwner(null);
        setDrugType(null)
        setGunType(null);
        setGunDescription(null);
        setGunType(null);
        setGunDescription(null);
        setRecoveredDate(null);
        setSubmittedDate(null);
        setAcquiredDate(new Date());
        setReviewDate(new Date());
        setMarkLostFound(false);
        setRecovered(false);
        setNcic(false);
        setEvidence(false);
        setEditData(null);
        setUniqueID(null);
        setAttachmentList([])
    };

    // Function to extract address properties
    const extractAddress = (location) => {
        return {
            Add_Number: location?.Add_Number ?? "",
            AddNum_Suf: location?.AddNum_Suf ?? "",
            St_PreDir: location?.St_PreDir ?? "",
            St_Name: location?.St_Name ?? "",
            St_PosTyp: location?.St_PosTyp ?? "",
            St_PosDir: location?.St_PosDir ?? "",
            Building: location?.Building ?? "",
            Addr_Type: location?.Addr_Type ?? "",
            Unit: location?.Unit ?? "",
            Floor: location?.Floor ?? "",
            Post_City: location?.Post_City ?? "",
            State: location?.State ?? "",
            Zip_Code: location?.Zip_Code ?? "",
            Plus_4: location?.Plus_4 ?? "",
            Latitude: location?.Latitude ?? "",
            Longitude: location?.Longitude ?? "",
        }
    };

    const setAttachmentsToFormData = (files) => {
        if (files.length > 0) {
            formData = new FormData();
            files.forEach(file => formData.append("files", file));
        }
    }

    const onSubmit = (model) => {
        let uniqueId = buttonType === "Save" ? Date.now().toString(36) + Math.random().toString(36).substring(2) : uniqueID;
        const recoverLocation = {
            Add_Number: sanitizeProperty(model.Add_Number),
            AddNum_Suf: sanitizeProperty(model.AddNum_Suf),
            St_PreDir: sanitizeProperty(model.St_PreDir),
            St_Name: sanitizeProperty(model.St_Name),
            St_PosTyp: sanitizeProperty(model.St_PosTyp),
            St_PosDir: sanitizeProperty(model.St_PosDir),
            Building: sanitizeProperty(model.Building),
            Addr_Type: sanitizeProperty(model.Addr_Type),
            Unit: sanitizeProperty(model.Unit),
            Floor: sanitizeProperty(model.Floor),
            Post_City: sanitizeProperty(model.Post_City),
            State: sanitizeProperty(model.State),
            Zip_Code: sanitizeProperty(model.Zip_Code),
            Plus_4: sanitizeProperty(model.Plus_4),
            Latitude: sanitizeProperty(model.Latitude),
            Longitude: sanitizeProperty(model.Longitude),
        }
        const recoveryInformation = {
            recoveredDate: sanitizeProperty(recoveredDate),
            recoveredValue: sanitizeProperty(model.recoveredValue),
            recoveryCondition: sanitizeProperty(model.recoveryCondition),
            recoveredBy: sanitizeProperty(model.recoveredBy),
            recoveryLocation: recoverLocation,
        }
        const ncicInformation = {
            ncicNumber: sanitizeProperty(model.ncicNumber),
            ncicStatus: sanitizeProperty(model.ncicStatus),
        }

        /// For Evidence
        let evidenceInformation = null;
        if (evidence === true) {
            evidenceInformation = {
                evidenceNumber: sanitizeProperty(model.evidenceNumber),
                evidenceStatus: sanitizeProperty(model.evidenceStatus),
                agencyExhibitNumber: sanitizeProperty(model.agencyExhibitNumber),
                evidenceLocation: sanitizeProperty(model.evidenceLocation),
                acquiredDate: sanitizeProperty(acquiredDate),
                acquiredBy: sanitizeProperty(model.acquiredBy),
                acquiredLocation: sanitizeProperty(model.acquiredLocation),
                nextAction: nextAction,
                markLostFound: markLostFound,
                permanent: permanent,
                reviewDate: sanitizeProperty(reviewDate),
                dispositionReason: sanitizeProperty(model.dispositionReason),
                reconciliationHistory: sanitizeProperty(model.reconciliationHistory),
                custodyHistory: sanitizeProperty(model.custodyHistory),
                labResults: sanitizeProperty(model.labResults),
                attachments: attachmentList
            }
        }

        const data = {
            incidentId: selectedIncidentCall._id,
            quantity: category?.PropertyCategory === "Drugs/Narcotics" ? null : parseInt(sanitizeProperty(model.quantity)) ?? null,
            model: sanitizeProperty(model.model),
            description: sanitizeProperty(model.description),
            estimatedValue: sanitizeProperty(model.estimatedValue),
            serialNumber: sanitizeProperty(model.serialNumber),
            ownedAppliedNumber: sanitizeProperty(model.ownedAppliedNumber),
            drugType: sanitizeProperty(drugType),
            drugName: sanitizeProperty(model.drugName),
            pharmacy: sanitizeProperty(model.pharmacy),
            testedVia: sanitizeProperty(model.testedVia),
            prescriptionNumber: sanitizeProperty(model.prescriptionNumber),
            submittedToLab: sanitizeProperty(model.submittedToLab),
            drugQuantity: sanitizeProperty(model.drugQuantity),
            owner: sanitizeProperty(owner),
            involvementLossType: sanitizeProperty(involvementLossType),
            category: sanitizeProperty(category),
            measure: sanitizeProperty(measure),
            brand: brand?.Code ?? brand?.FacetValue ?? null,
            caliber: caliber?.Code ?? null,
            gunType: gunType?.Code ?? null,
            gunDescription: gunDescription?.Code ?? null,
            submittedDate: sanitizeProperty(submittedDate),
            key: uniqueId,
            recovered: recovered,
            ncic: ncic,
            evidence: evidence,
            ncicInformation: ncicInformation,
            recoveryInformation: recoveryInformation,
            evidenceInformation: evidenceInformation,
            code: props.code,
            //firearmType: sanitizeProperty(model.firearmType)
        }


        //For adding incident audit 
        let incidentHistory = {}
        const newValue = {
            ...model,
            owner: owner ? `${owner.FirstName} ${owner.LastName}` : '',
            involvementLossType: involvementLossType?.name ?? "",
            category: category?.PropertyCategory ?? "",
            measure: measure?.Name ?? "",
            brand: brand?.Code ?? brand?.FacetValue ?? "",
            caliber: caliber?.Code ?? "",
            gunType: gunType?.Code ?? null,
            gunDescription: gunDescription?.Code ?? null,
            submittedDate,
            key: uniqueId,
            recovered,
            ncic,
            evidence,
            ...extractAddress(model),
            ncicNumber: model.ncicNumber,
            ncicStatus: model.ncicStatus,
            recoveredDate,
            recoveredValue: model.recoveredValue,
            recoveryCondition: model.recoveryCondition,
            recoveredBy: model.recoveredBy,
            evidenceNumber: model.evidenceNumber,
            evidenceStatus: model.evidenceStatus,
            agencyExhibitNumber: model.agencyExhibitNumber,
            evidenceLocation: model.evidenceLocation,
            acquiredDate,
            acquiredBy: model.acquiredBy,
            acquiredLocation: model.acquiredLocation,
            nextAction: nextAction,
            markLostFound: markLostFound,
            permanent: permanent,
            reviewDate,
            dispositionReason: model.dispositionReason,
            reconciliationHistory: model.reconciliationHistory,
            custodyHistory: model.custodyHistory,
            labResults: model.labResults,
        };
        incidentHistory = {
            incidentId: selectedIncidentCall._id,
            changeFrom: "Property Add",
            changedBy: user.data.fullName,
            email: user.data.email,
            userId: user.data.id,
            incidentFieldChanged: Object.keys(newValue),
            incidentOldValue: [],
            incidentCurrentValue: Object.values(newValue),
            code: props.code,
            action: "add"
        };

        if (buttonType != "Save") {
            if (editData != null || editData != undefined) {
                const recoveryInfo = editData?.recoveryInformation;
                const recoveryLocation = recoveryInfo?.recoveryLocation;
                const evidenceInfo = editData?.evidenceInformation;
                const ncicInfo = editData?.ncicInformation;

                const oldValue = {
                    ...editData,
                    owner: editData.owner ? `${editData.owner.FirstName} ${editData.owner.LastName}` : '',
                    involvementLossType: editData.involvementLossType?.name ?? "",
                    category: editData.category?.PropertyCategory ?? "",
                    measure: editData.measure?.Name ?? "",
                    brand: editData?.brand ?? "",
                    caliber: editData?.caliber ?? "",
                    gunType: editData?.gunType ?? "",
                    gunDescription: editData?.gunDescription ?? "",
                    submittedDate: editData?.submittedDate,
                    key: editData?.key,
                    recovered: editData?.recovered,
                    ncic: editData?.ncic,
                    evidence: editData?.evidence,
                    ...extractAddress(recoveryLocation),
                    ncicNumber: ncicInfo?.ncicNumber ?? "",
                    ncicStatus: ncicInfo?.ncicStatus ?? "",
                    recoveredDate: recoveryInfo?.recoveredDate ?? "",
                    recoveredValue: recoveryInfo?.recoveredValue ?? "",
                    recoveryCondition: recoveryInfo?.recoveryCondition ?? "",
                    recoveredBy: recoveryInfo?.recoveredBy ?? "",
                    evidenceNumber: evidenceInfo?.evidenceNumber ?? "",
                    evidenceStatus: evidenceInfo?.evidenceStatus ?? "",
                    agencyExhibitNumber: evidenceInfo?.agencyExhibitNumber ?? "",
                    evidenceLocation: evidenceInfo?.evidenceLocation ?? "",
                    acquiredDate: evidenceInfo?.acquiredDate ?? "",
                    acquiredBy: evidenceInfo?.acquiredBy ?? "",
                    acquiredLocation: evidenceInfo?.acquiredLocation ?? "",
                    nextAction: nextAction ?? null,
                    markLostFound: evidenceInfo?.markLostFound ?? false,
                    permanent: evidenceInfo?.permanent ?? false,
                    reviewDate: evidenceInfo?.reviewDate ?? "",
                    dispositionReason: evidenceInfo?.dispositionReason ?? "",
                    reconciliationHistory: evidenceInfo?.reconciliationHistory ?? "",
                    custodyHistory: evidenceInfo?.custodyHistory ?? "",
                    labResults: evidenceInfo?.labResults ?? "",
                };

                const incidentHistoryData = checkHistory(oldValue, newValue);
                incidentHistory = {
                    incidentId: selectedIncidentCall._id,
                    changeFrom: "Property Edit",
                    changedBy: user.data.fullName,
                    email: user.data.email,
                    userId: user.data.id,
                    incidentFieldChanged: Object.keys(incidentHistoryData).length !== 0 ? Object.keys(incidentHistoryData) : [],
                    incidentOldValue: Object.keys(incidentHistoryData).length !== 0 ? Object.values(incidentHistoryData).map(change => change.oldValue) : [],
                    incidentCurrentValue: Object.keys(incidentHistoryData).length !== 0 ? Object.values(incidentHistoryData).map(change => change.newValue) : [],
                    code: props.code,
                    action: "edit"
                };
            }
        }

        if (!isEmptyOrNull(data.key)) {
            if (buttonType === "Save") {
                dispatch(saveProperty(data, formData, user));
            } else {
                dispatch(UpdateProperty(data, formData, user));
            }
            dispatch(IncidentAuditHistory(incidentHistory));

            handleClose();
        } else {
            ShowErroMessage(t('Please Select Title'));
        }
    };

    const handleClose = () => {
        formData = new FormData();
        setOpen(false);
        ClearAll();
    };

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access Property",
                user: user,
                appName: "Incident",
            })
        );
    }, []);

    const handleChangeRecovered = (event) => { setRecovered(event.target.checked); };
    const handleChangeNcic = (event) => { setNcic(event.target.checked); };
    const handleChangeEvidence = (event) => {
        setEvidence(event.target.checked);
        if (event.target.checked === true) {
            if (buttonType === "Save") {
                if (selectedIncidentCall.incidentViolations.length > 0) {
                    if (evidencePermanatValidation(selectedIncidentCall.incidentViolations)) {
                        setPermanent(true);
                    }
                    else {
                        setPermanent(false);
                    }
                }
            }
            //Review date
            //Set default date by violation type
            // Misdemeanor: today + 90 days
            //Felony: today + year
            //Unknown: today + 90 days
            if (selectedIncidentCall.incidentViolations && selectedIncidentCall.incidentViolations.length > 0) {
                if (selectedIncidentCall.incidentViolations.some(record => record.misdOrFelony === "Felony")) {
                    setReviewDate(new Date(calculateReviewDate("Felony")))
                    return; // Exit early if Felony is found
                }
                if (selectedIncidentCall.incidentViolations.some(record => record.misdOrFelony === "Misdemeanor")) {
                    setReviewDate(new Date(calculateReviewDate("Misdemeanor")))
                    return; // Exit early if Misdemeanor is found
                }
                setReviewDate(new Date(calculateReviewDate("Unknown"))); // If neither, set to Unknown
            }
        }
    };

    const handleInvolvementChange = (event, newValue) => setInvolvementLossType(newValue);
    const handleCategoryChange = (event, newValue) => {
        if (newValue?.PropertyCategory !== "Drugs/Narcotics") {
            setDrugType(null);
            setMeasure(null);
            setValue("drugName", null);
            setValue("pharmacy", null);
            setValue("testedVia", null);
            setValue("prescriptionNumber", null);
            setValue("submittedToLab", null);
            setValue("drugQuantity", null);
            setSubmittedDate(null);
            setBrand(null);
        }

        if (newValue?.PropertyCategory === "Drugs/Narcotics") {
            setNcic(false);
        }

        if (newValue?.PropertyCategory !== "Firearms") {
            //setValue("firearmType", null);
            setGunType(null);
            setGunDescription(null);
            setCaliber(null);
        }
        setValue("quantity", 1);
        setCategory(newValue);
    }
    const handleMeasureChange = (event, newValue) => setMeasure(newValue);
    const handleCaliberChange = (event, newValue) => setCaliber(newValue);
    const handleBrandChange = (event, newValue) => setBrand(newValue);
    const handleDrugTypeChange = (event, newValue) => setDrugType(newValue);
    const handleGunType = (event, newValue) => setGunType(newValue);
    const handleGunDescription = (event, newValue) => setGunDescription(newValue);
    const handleNextAction = (event, newValue) => setNextAction(newValue);
    const getChildDataChange = (data) => { setLocation(data); };

    const setLocation = (data) => {
        setValue("Add_Number", checkValueEmptyOrNull(data.Add_Number));
        setValue("AddNum_Suf", checkValueEmptyOrNull(data.AddNum_Suf));
        setValue("St_PreDir", checkValueEmptyOrNull(data.St_PreDir));
        setValue("St_Name", checkValueEmptyOrNull(data.St_Name));
        setValue("St_PosTyp", checkValueEmptyOrNull(data.St_PosTyp));
        setValue("St_PosDir", checkValueEmptyOrNull(data.St_PosDir));
        setValue("Building", checkValueEmptyOrNull(data.Building));
        setValue("Addr_Type", checkValueEmptyOrNull(data.Addr_Type));
        setValue("Unit", checkValueEmptyOrNull(data.Unit));
        setValue("Floor", checkValueEmptyOrNull(data.Floor));
        setValue("Post_City", checkValueEmptyOrNull(data.Post_City));
        setValue("State", checkValueEmptyOrNull(data.State));
        setValue("Zip_Code", checkValueEmptyOrNull(data.Zip_Code));
        setValue("Plus_4", checkValueEmptyOrNull(data.Plus_4));
        setValue("Latitude", checkValueEmptyOrNull(data.Latitude));
        setValue("Longitude", checkValueEmptyOrNull(data.Longitude));
    };

    const handleDropdownClose = () => { setDropdownOpen(false) };
    const handleDropdownOpen = () => { setDropdownOpen(true) };
    const handlePropertyClose = () => { setPropertyOpen(false) };
    const handlePropertyOpen = () => { setPropertyOpen(true) };
    const handleMeasureClose = () => { setMeasureOpen(false) }
    const handleMeasureOpen = () => { setMeasureOpen(true) }
    const handleCaliberClose = () => { setCaliberOpen(false) }
    const handleCaliberOpen = () => { setCaliberOpen(true) }
    const handleBrandClose = () => { setBrandOpen(false) }
    const handleBrandOpen = () => { setBrandOpen(true) }

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (inputRef.current) {
                    const inputElement = inputRef.current.querySelector('input'); // Find the input element
                    if (inputElement) inputElement.focus();
                    setDropdownOpen(true);
                }
            }, 100);
        }
    }, [open]);

    useEffect(() => {
        if (involvementLossType) {
            setTimeout(() => {
                if (categoryRef.current) {
                    const inputElement = categoryRef.current.querySelector('input'); // Find the input element
                    if (inputElement) inputElement.focus();
                }
            }, 100);
        }
    }, [involvementLossType]);

    useEffect(() => {
        if (brand) {
            setTimeout(() => {
                if (modelRef.current) {
                    modelRef.current?.focus();
                }
            }, 700);
        }
    }, [brand]);

    useEffect(() => {
        if (category?.PropertyCategory === "Farm Equipment") {
            setBrandList(farmEquipmentBrands);
        } else if (category?.PropertyCategory === "Firearms") {
            setBrandList(gunMakesList);
        } else if (category?.PropertyCategory === "Automobiles") {
            setBrandList(vehicleMake);
        }
    }, [category]);

    useEffect(() => {
        if (category && category.PropertyCategory !== "Drugs/Narcotics") {
            setTimeout(() => {
                if (quantityRef.current) {
                    quantityRef.current?.focus();
                }
            }, 700);
        } else if (category && category.PropertyCategory === "Drugs/Narcotics" && measure) {
            setTimeout(() => {
                if (drugQuantityRef.current) {
                    drugQuantityRef.current?.focus();
                }
            }, 700);
        } else {
            setTimeout(() => {
                if (drugTypeRef.current) {
                    drugTypeRef.current?.focus();
                }
            }, 700);
        }
    }, [category, measure]);

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                    <div>
                        {dialogtitle} {"Incident"} {t("property")}
                    </div>
                    <div>
                        <IconButton onClick={handleClose} aria-label="show more">
                            <Icon>close</Icon>
                        </IconButton>
                    </div>
                </DialogTitle>
                <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
                    <DialogContent dividers style={{ height: '700px', overflow: 'auto' }}>
                        <Grid container spacing={1} className="mb-4">
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_InvolvementLossType" />} onReset={() => { }}>
                                    <div ref={inputRef}>
                                        <CommonAutoComplete
                                            parentCallback={handleInvolvementChange}
                                            options={propertyInvolvements || []}
                                            value={involvementLossType}
                                            fieldName={t("involvementLossType")}
                                            optionLabel={"name"}
                                            onKeyDown={handleKeyDown}
                                            open={dropdownOpen}
                                            onClose={handleDropdownClose}
                                            onOpen={handleDropdownOpen}
                                        />
                                    </div>

                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Category" />} onReset={() => { }}>
                                    <div ref={categoryRef}>
                                        <CommonAutoComplete
                                            parentCallback={handleCategoryChange}
                                            options={propertyCategory || []}
                                            value={category}
                                            fieldName={t("category")}
                                            optionLabel={"PropertyCategory"}
                                            onKeyDown={handleKeyDown}
                                            open={propertyOpen}
                                            onClose={handlePropertyClose}
                                            onOpen={handlePropertyOpen}
                                        />
                                    </div>

                                </ErrorBoundary>
                            </Grid>
                        </Grid>
                        {category != null && category.PropertyCategory === "Drugs/Narcotics" &&
                            <>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6} >
                                        {/* Drug Type should be a pulldown list with the standard 
					                        NCIC drug types - except it should NOT include the “More than 3 drug Types”
					                        Remove items with specific descriptions
					                        //---------------------------------------
					                        "More than 3 Drug Types" is not present in the list, but "Over 3 Drug Types" is.
					                        Since "Over 3 Drug Types" has the code "X" */}
                                        <CommonAutoComplete
                                            parentCallback={handleDrugTypeChange}
                                            options={ndxData?.NDX_DrugCategoryCodeType.filter(item => item.Code !== "X") ?? []}
                                            value={drugType}
                                            fieldName={t('drugType')}
                                            optionLabel={"Description"}
                                            onKeyDown={handleKeyDown}
                                        />

                                    </Grid>
                                    <FormTextField
                                        name="drugName"
                                        label={t("drugName")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    {/* measure */}
                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6} >
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_measure" />} onReset={() => { }}>
                                            <CommonAutoComplete
                                                parentCallback={handleMeasureChange}
                                                options={ndxData?.NDX_DrugMeasurementCodeType ?? []}
                                                value={measure}
                                                fieldName={t("measure")}
                                                optionLabel={"Description"}
                                                onKeyDown={handleKeyDown}
                                                open={measureOpen}
                                                onClose={handleMeasureClose}
                                                onOpen={handleMeasureOpen}
                                            />
                                        </ErrorBoundary>
                                    </Grid>

                                    <FormTextField
                                        name="drugQuantity"
                                        label={t("drugQuantity")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                </Grid>
                            </>
                        }
                        {category != null && category.PropertyCategory !== "Drugs/Narcotics" &&
                            <Grid container spacing={1} className="mb-4 mt-4">
                                <Grid item xs={12} sm={12} md={2} lg={2} xl={2} >
                                    <Controller
                                        name="quantity"
                                        control={control}
                                        defaultValue={1}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="number"
                                                label={t("quantity")}
                                                variant="outlined"
                                                inputRef={quantityRef}
                                            />
                                        )}
                                    />
                                </Grid>
                                {category != null && category.PropertyCategory !== "Drugs/Narcotics" && (
                                    <>
                                        <Grid item xs={12} sm={12} md={5} lg={5} xl={5} >
                                            {(category?.PropertyCategory === "Farm Equipment" ||
                                                category?.PropertyCategory === "Firearms" ||
                                                category?.PropertyCategory === "Automobiles")
                                                ?
                                                <ErrorBoundary
                                                    FallbackComponent={(props) =>
                                                        <ErrorPage {...props} componentName="FreeFormAutocomplete_Brand" />} onReset={() => { }}>
                                                    {/* Brand */}
                                                    <FreeFormAutocomplete
                                                        parentCallback={handleBrandChange}
                                                        options={brandList || []}
                                                        value={brand}
                                                        fieldName={t("brand")}
                                                        optionLabel={"Definition"}
                                                        open={brandOpen}
                                                        onClose={handleBrandClose}
                                                        onOpen={handleBrandOpen}
                                                        onKeyDown={handleSelectKeyDownFreeForm}
                                                    />
                                                </ErrorBoundary>
                                                :
                                                <ErrorBoundary
                                                    FallbackComponent={(props) =>
                                                        <ErrorPage {...props} componentName="FreeFormAutocomplete_Brand" />} onReset={() => { }}>
                                                    {/* Brand */}
                                                    <FreeFormAutocomplete
                                                        parentCallback={handleBrandChange}
                                                        options={brands || []}
                                                        value={brand}
                                                        fieldName={t("brand")}
                                                        optionLabel={"Description"}
                                                        open={brandOpen}
                                                        onClose={handleBrandClose}
                                                        onOpen={handleBrandOpen}
                                                        onKeyDown={handleSelectKeyDownFreeForm}
                                                    />
                                                </ErrorBoundary>
                                            }
                                        </Grid>

                                        {/* Model */}
                                        <FormTextField
                                            name="model"
                                            label={t("model")}
                                            control={control}
                                            gridProps={{ xs: 12, sm: 12, md: 5, lg: 5, xl: 5 }}
                                        />
                                    </>
                                )}
                            </Grid>
                        }

                        {category != null && category.PropertyCategory === "Firearms" &&
                            <>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6} >
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_measure" />} onReset={() => { }}>
                                            <CommonAutoComplete
                                                parentCallback={handleGunType}
                                                options={ndxData?.NDX_GTYPCodeType ?? []}
                                                value={gunType}
                                                fieldName={t("gunType")}
                                                optionLabel={"Description"}
                                                onKeyDown={handleKeyDown}
                                            />
                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6} >
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_measure" />} onReset={() => { }}>
                                            <CommonAutoComplete
                                                parentCallback={handleGunDescription}
                                                options={ndxData?.NDX_GTYP2CodeType ?? []}
                                                value={gunDescription}
                                                fieldName={t("gunDescription")}
                                                optionLabel={"Description"}
                                                onKeyDown={handleKeyDown}
                                            />
                                        </ErrorBoundary>
                                    </Grid>
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    {/* Caliber */}
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} >
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Caliber" />} onReset={() => { }}>
                                            <CommonAutoComplete
                                                parentCallback={handleCaliberChange}
                                                options={calibers || []}
                                                value={caliber}
                                                fieldName={t("caliber")}
                                                optionLabel={"Description"}
                                                onKeyDown={handleKeyDown}
                                                open={caliberOpen}
                                                onClose={handleCaliberClose}
                                                onOpen={handleCaliberOpen}
                                            />
                                        </ErrorBoundary>
                                    </Grid>
                                </Grid>
                            </>
                        }

                        <Grid container spacing={1} className="mb-4 mt-4">
                            <FormTextField
                                name="estimatedValue"
                                label={t("estimatedValue")}
                                control={control}
                                gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                            />
                            <Grid item xs={12} sm={12} md={5} lg={5} xl={5} >
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Owner" />} onReset={() => { }}>
                                    <Autocomplete
                                        disablePortal
                                        id="combo-box-demo"
                                        value={owner}
                                        onChange={(event, newValue) => setOwner(newValue)}
                                        options={selectedIncidentCall?.incidentPersons || []}
                                        classes={{ paper: classes.paperHeight }}
                                        getOptionLabel={(option) => `${option.FirstName} ${option.LastName}`}
                                        renderInput={(params) => (
                                            <TextField {...params} label={t("owner")} />
                                        )}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={1} lg={1} xl={1}>
                                <Button
                                    onClick={(e) => onClickAddPerson(e)}
                                    variant="contained"
                                    className="mt-4"
                                    color="primary"
                                    style={isAddButtonFocused ? highlightStyle : {}}
                                    onFocus={() => setIsAddButtonFocused(true)}
                                    onBlur={() => setIsAddButtonFocused(false)}
                                >
                                    {t("add")}
                                </Button>
                            </Grid>
                        </Grid>

                        <Grid container spacing={1} className="mb-4 mt-4">
                            {/* description */}
                            <FormTextField
                                name="description"
                                label={t("description")}
                                control={control}
                                gridProps={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}
                            />
                        </Grid>
                        {category != null && category.PropertyCategory === "Drugs/Narcotics" &&
                            <>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="pharmacy"
                                        label={t("pharmacy")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <FormTextField
                                        name="prescriptionNumber"
                                        label={t("prescriptionNumber")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">

                                    <FormTextField
                                        name="testedVia"
                                        label={t("testedVia")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <FormTextField
                                        name="submittedToLab"
                                        label={t("submittedToLab")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                    />

                                    <FormDatePicker
                                        label={t('date')}
                                        value={submittedDate}
                                        onChange={(newDate) => setSubmittedDate(newDate === null ? null : new Date(newDate))}
                                        disableFuture={false} // Optional
                                        gridProps={{ xs: 12, sm: 3, md: 3, lg: 3, xl: 3 }}
                                    />
                                </Grid>
                            </>
                        }
                        {category != null && category.PropertyCategory !== "Drugs/Narcotics" &&
                            <Grid container spacing={1} className="mb-4 mt-4">
                                <FormTextField
                                    name="serialNumber"
                                    label={t("serialNumber")}
                                    control={control}
                                    gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                />

                                <FormTextField
                                    name="ownedAppliedNumber"
                                    label={t("ownedAppliedNumber")}
                                    control={control}
                                    gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                />
                            </Grid>
                        }
                        <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={4} md={2} lg={2} xl={2}>
                                <FormControl component="fieldset" >
                                    <FormControlLabel control={
                                        <Checkbox
                                            checked={recovered}
                                            onChange={handleChangeRecovered}
                                            onFocus={() => setIsRecoveredFocused(true)}
                                            onBlur={() => setIsRecoveredFocused(false)}
                                            style={isRecoveredFocused ? focusStyle : {}}
                                        />}
                                        label={t("recovered")} />
                                </FormControl>
                            </Grid>
                            {category != null && category.PropertyCategory !== "Drugs/Narcotics" && (
                                <Grid item xs={12} sm={4} md={2} lg={2} xl={2}>
                                    <FormControl component="fieldset" >
                                        <FormControlLabel control={
                                            <Checkbox
                                                checked={ncic}
                                                onChange={handleChangeNcic}
                                                onFocus={() => setIsNcicFocused(true)}
                                                onBlur={() => setIsNcicFocused(false)}
                                                style={isNcicFocused ? focusStyle : {}}
                                            />}
                                            label={t("ncic")} />
                                    </FormControl>
                                </Grid>
                            )}
                            <Grid item xs={12} sm={4} md={2} lg={2} xl={2}>
                                <FormControl component="fieldset" >
                                    <FormControlLabel control={
                                        <Checkbox
                                            checked={evidence}
                                            disabled={evidence ? true : false}
                                            onChange={handleChangeEvidence}
                                            onFocus={() => setIsEvidenceFocused(true)}
                                            onBlur={() => setIsEvidenceFocused(false)}
                                            style={isEvidenceFocused ? focusStyle : {}}
                                        />}
                                        label={t("evidence")} />
                                </FormControl>
                            </Grid>
                        </Grid>
                        {recovered &&
                            <Box
                                sx={{
                                    border: '1px solid lightgrey',
                                    borderRadius: '4px',
                                    padding: '16px', // optional, for some spacing inside the border
                                    marginBottom: '16px', // optional, for spacing between elements
                                    marginTop: '16px', // optional, for spacing between elements
                                }}
                            >
                                <span className="callAddress">{t("recoveryInformation")}</span>
                                <Grid container spacing={1} className="mb-4 mt-4">

                                    <FormDatePicker
                                        label={t('recoveredDate')}
                                        value={recoveredDate}
                                        onChange={(newDate) => setRecoveredDate(newDate === null ? null : new Date(newDate))}
                                        disableFuture={false} // Optional
                                        gridProps={{ xs: 12, sm: 4, md: 4, lg: 4, xl: 4 }}
                                    />

                                    <FormTextField
                                        name="recoveredValue"
                                        label={t("recoveredValue")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 8, lg: 8, xl: 8 }}
                                    />

                                </Grid>
                                <Grid container spacing={1} className="mb-8 mt-4">

                                    <FormTextField
                                        name="recoveryCondition"
                                        label={t("recoveryCondition")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <FormTextField
                                        name="recoveredBy"
                                        label={t("recoveredBy")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                </Grid>
                                <span className="callAddress">{t("recoveryLocation")}</span>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="ReactAutoCompleteSearch" />} onReset={() => { }}>
                                    <ReactAutoCompleteSearch
                                        url="personMaster/getAddressDetails"
                                        type="place"
                                        placeholder={t("placeName")}
                                        keys="FullAddress"
                                        resultStringKeyName="FullAddress"
                                        passChildSelectData={getChildDataChange}
                                        autoFocus={false}
                                    >
                                    </ReactAutoCompleteSearch>
                                </ErrorBoundary>
                                <Grid container spacing={1} className="mb-8 mt-4">
                                    <FormTextField
                                        name="Add_Number"
                                        label={t("addrNumber")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />


                                    <FormTextField
                                        name="AddNum_Suf"
                                        label={t("numSuffix")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="St_PreDir"
                                        label={t("preDirection")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="St_Name"
                                        label={t("streetName")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="St_PosTyp"
                                        label={t("streetType")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                    />
                                </Grid>

                                <Grid container spacing={1} className="mb-8">

                                    <FormTextField
                                        name="Building"
                                        label={t("buildingNbr")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />

                                    <FormTextField
                                        name="Addr_Type"
                                        label={t("unitType")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="Unit"
                                        label={t("unitID")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />
                                    <FormTextField
                                        name="Floor"
                                        label={t("floor")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="St_PosDir"
                                        label={t("postDirection")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-8">
                                    <FormTextField
                                        name="Post_City"
                                        label={t("cityName")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                    <FormTextField
                                        name="State"
                                        label={t("state")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />
                                    <FormTextField
                                        name="Zip_Code"
                                        label={t("zip")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    <FormTextField
                                        name="Plus_4"
                                        label={t("zipPlus4")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-8">
                                    <FormTextField
                                        name="Latitude"
                                        label={t("latitude")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                    />

                                    <FormTextField
                                        name="Longitude"
                                        label={t("longitude")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                    />
                                </Grid>
                            </Box>
                        }
                        {ncic &&
                            <Box
                                sx={{
                                    border: '1px solid lightgrey',
                                    borderRadius: '4px',
                                    padding: '16px', // optional, for some spacing inside the border
                                    marginBottom: '16px', // optional, for spacing between elements
                                    marginTop: '16px', // optional, for spacing between elements
                                }}
                            >
                                <span className="callAddress">{t("ncicInformation")}</span>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="ncicNumber"
                                        label={t("ncicNumber")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <FormTextField
                                        name="ncicStatus"
                                        label={t("ncicStatus")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                </Grid>
                            </Box>
                        }
                        {evidence &&
                            <Box
                                sx={{
                                    border: '1px solid lightgrey',
                                    borderRadius: '4px',
                                    padding: '16px', // optional, for some spacing inside the border
                                    marginBottom: '16px', // optional, for spacing between elements
                                    marginTop: '16px', // optional, for spacing between elements
                                }}
                            >
                                <span className="callAddress">{t("evidenceInformation")}</span>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="evidenceNumber"
                                        label={t("evidenceNumber")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                    <FormTextField
                                        name="evidenceStatus"
                                        label={t("evidenceStatus")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="agencyExhibitNumber"
                                        label={t("agencyExhibitNumber")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <FormTextField
                                        name="evidenceLocation"
                                        label={t("evidenceLocation")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">

                                    <FormDateTimePicker
                                        label={t("acquiredDateTime")}
                                        value={acquiredDate}
                                        onChange={(newDate) => setAcquiredDate(newDate === null ? null : new Date(newDate))}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />

                                    <FormTextField
                                        name="acquiredBy"
                                        label={t("acquiredBy")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 8, lg: 8, xl: 8 }}
                                    />
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="acquiredLocation"
                                        label={t("acquiredLocation")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />

                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6} >
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_measure" />} onReset={() => { }}>
                                            <CommonAutoComplete
                                                parentCallback={handleNextAction}
                                                options={evidenceNextActionList.length > 0 ? evidenceNextActionList : []}
                                                value={nextAction}
                                                fieldName={t("nextAction")}
                                                optionLabel={"Description"}
                                                onKeyDown={handleKeyDown}
                                            />
                                        </ErrorBoundary>
                                        {/* <Controller
                                            name="nextAction"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("nextAction")}
                                                    variant="outlined"
                                                />
                                            )}
                                        /> */}
                                    </Grid>
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={5} lg={5} xl={5} >
                                        <FormControl component="fieldset" >
                                            <FormControlLabel control={
                                                <Checkbox
                                                    checked={markLostFound}
                                                    onChange={(event) => setMarkLostFound(event.target.checked)}
                                                />}
                                                label={t("markLostFound")} />
                                        </FormControl>

                                    </Grid>



                                    <Grid item xs={12} sm={4.5} md={3} lg={3} xl={3}>
                                        <FormControl component="fieldset" >
                                            <FormControlLabel control={
                                                <Checkbox
                                                    checked={permanent}
                                                    onChange={(event) => setPermanent(event.target.checked)}
                                                />}
                                                label={t("permanent")} />
                                        </FormControl>
                                    </Grid>


                                    <FormDatePicker
                                        label={t('reviewDate')}
                                        value={reviewDate}
                                        onChange={(newDate) => setReviewDate(newDate === null ? null : new Date(newDate))}
                                        disableFuture={false} // Optional
                                        gridProps={{ xs: 12, sm: 6, md: 4, lg: 4, xl: 4 }}
                                    />

                                </Grid>

                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <MultiFileUpload
                                        onFilesChange={(images) => setAttachmentsToFormData(images)}
                                        gridProps={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}
                                        name="Attachment"
                                        attachments={attachmentList}
                                    />

                                </Grid>

                                {/* Disposition Reason, Reconciliation History, Custody History, Lab Results - take these off for now.  
                                They will get set later mostly through automated processes */}

                                {/* <FormTextField
                                        name="dispositionReason"
                                        label={t("dispositionReason")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 7.5, lg: 7.5, xl: 7.5 }}
                                    /> */}

                                {/* <Grid container spacing={1} className="mb-4 mt-4">
                                    <FormTextField
                                        name="reconciliationHistory"
                                        label={t("reconciliationHistory")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />

                                    <FormTextField
                                        name="custodyHistory"
                                        label={t("custodyHistory")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />

                                    <FormTextField
                                        name="labResults"
                                        label={t("labResults")}
                                        control={control}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                </Grid> */}
                            </Box>
                        }
                    </DialogContent>
                    <DialogActions
                        style={{
                            position: "sticky",
                            bottom: 0,
                            zIndex: 1,
                            padding: "8px 24px",
                            borderTop: "1px solid rgba(0, 0, 0, 0.12)",
                        }}
                    >
                        <Button
                            id="saveCommunication"
                            variant="contained"
                            color="primary"
                            type="submit"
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
                            {t("close")}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog >
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentPerson" />} onReset={() => { }}>
                <AddIncidentPerson title={"Add"} ref={personRef} code={props.code} />
            </ErrorBoundary>
        </div >
    );
});

export default AddIncidentProperty;