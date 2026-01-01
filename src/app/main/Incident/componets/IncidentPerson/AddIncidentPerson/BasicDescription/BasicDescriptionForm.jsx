import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import moment from "moment";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { Grid, IconButton, TextField, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import AgeControl from "src/app/main/SharedComponents/FormComponents/Age/AgeControl";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { isUndefinedOrNull } from "src/app/main/utils/utils";

const BasicDescriptionForm = ({
    showOtherAgeTypeOptions,
    setShowJuvenileDisposition,
    ndxData,
    raceValue,
    onChangeRace,
    sexValue,
    onChangeSex,
    ethnicityValue,
    onChangeEthnicity,
    hairColor,
    onChangeHairColor,
    eyeColorValue,
    onChangeEyeColorValue,
    parsedHeight,
    residence,
    onChangeResidenceValue,
    USCitizen,
    onChangeUSCitizenValue,
    USCitizenOptions,
    legalAlien,
    onChangeLegalAlien,
    legalAlienOptions,
    nationality,
    onChangeNationality,
}) => {
    const { t } = useTranslation("languageConfig");
    const { setValue, control, watch } = useFormContext();

    const ageType = watch("AgeType");
    const ageValue = watch("Age");
    const dateOfBirth = watch("DateOfBirth");
    const ageFrom = watch("ageFrom");
    const ageTo = watch("ageTo");
    const weight = watch("Weight");
    const height = watch("Height");

    const hasValues = () => !!(
        ageValue || dateOfBirth || ageFrom || ageTo || weight || height ||
        raceValue?.Description || sexValue?.Description || ethnicityValue?.Description ||
        hairColor?.Description || eyeColorValue?.Description ||
        legalAlien?.Description || nationality?.Description
    );

    const [isEdit, setIsEdit] = useState(() => !hasValues());

    const handleDateChange = (newValue) => {
        setValue("DateOfBirth", newValue);
        if (newValue && moment(newValue).isValid()) {
            const calculatedAge = Math.min(moment().diff(moment(newValue), "years"), 99).toString();
            setValue("Age", calculatedAge);
            setShowJuvenileDisposition(Number(calculatedAge) < 18);
        } else {
            setValue("Age", null);
        }
    };

    const handleAgeTypeChange = (value) => {
        const currentCode = ageType?.Code;
        const newCode = value?.Code;
        const desc = value?.Description;
        const isSpecialAgeType = /^(BB|NB|NN)$/i.test(newCode);

        if (currentCode !== newCode) {
            if (desc === "DOB") {
                setValue("ageFrom", null);
                setValue("ageTo", null);
            } else if (desc === "Range") {
                setValue("DateOfBirth", null);
                setValue("Age", null);
            } else if (isSpecialAgeType) {
                setValue("DateOfBirth", null);
                setValue("Age", desc);
                setValue("ageFrom", null);
                setValue("ageTo", null);
            }

            setShowJuvenileDisposition(false);
            setValue("AgeType", value);
        }
    };

    const toggleEdit = () => setIsEdit((prev) => !prev);

    const renderAutoComplete = (value, onChange, options, label, disabled = false) => (
        <CommonAutoComplete
            value={value}
            parentCallback={onChange}
            options={options || []}
            fieldName={t(label)}
            optionLabel="Description"
            onKeyDown={handleKeyDown}
            disabled={disabled}
        />
    );

    const renderTextField = (name, label, placeholder) => (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <TextField
                    {...field}
                    className="w-full"
                    type="text"
                    placeholder={placeholder}
                    label={t(label)}
                    variant="outlined"
                />
            )}
        />
    );

    const editView = () => (
        <>
            <Grid container spacing={1} className="mb-8">
                <AgeControl
                    showOtherAgeTypeOptions={showOtherAgeTypeOptions}
                    onAgeTypeChange={handleAgeTypeChange}
                    onDateChange={handleDateChange}
                />
                <Grid item xs={ageType?.Code === "DB" ? "4.5" : ageType?.Code === "RA" ? "6.5" : "8.5"} sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                    <IconButton onClick={toggleEdit}>
                        <FuseSvgIcon size={25}>{isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil"}</FuseSvgIcon>
                    </IconButton>
                </Grid>
            </Grid>

            <Grid container spacing={1} className="mb-8">
                <Grid item xs={12} sm={12} md={5}>{renderAutoComplete(raceValue, onChangeRace, ndxData?.NDX_RACCodeType, "race")}</Grid>
                <Grid item xs={12} sm={12} md={3}>{renderAutoComplete(sexValue, onChangeSex, ndxData?.NDX_SEXCodeType, "sex")}</Grid>
                <Grid item xs={12} sm={12} md={4}>{renderAutoComplete(ethnicityValue, onChangeEthnicity, ndxData?.NDX_EthnicityCodeType, "ethnicity")}</Grid>
            </Grid>

            <Grid container spacing={1} sx={{ marginBottom: parsedHeight ? "0px" : "8px" }} >
                <Grid item md={2}>{renderTextField("Height", "height", "In inches")}</Grid>
                <Grid item md={2}>{renderTextField("Weight", "weight", "In pounds")}</Grid>
                <Grid item md={4}>{renderAutoComplete(hairColor, onChangeHairColor, ndxData?.NDX_HAIRCodeType, "hair")}</Grid>
                <Grid item md={3}>{renderAutoComplete(eyeColorValue, onChangeEyeColorValue, ndxData?.NDX_EYECodeType, "eyes")}</Grid>
            </Grid>
            <span className="mb-8">{parsedHeight}</span>


            <Grid container spacing={1} className="mb-8">
                <Grid item md={3}>{renderAutoComplete(residence, onChangeResidenceValue, ndxData?.NDX_ResidentCodeType, "residence")}</Grid>
                <Grid item md={3}>{renderAutoComplete(USCitizen, onChangeUSCitizenValue, USCitizenOptions, "USCitizen")}</Grid>
                <Grid item md={3}>{renderAutoComplete(legalAlien, onChangeLegalAlien, legalAlienOptions, "legalAlien", USCitizen?.Code === "Y")}</Grid>
                <Grid item md={3}>{renderAutoComplete(nationality, onChangeNationality, ndxData?.NDX_CountryAlpha2CodeType, "nationality", USCitizen?.Code === "Y")}</Grid>
            </Grid>
        </>
    );

    const displayView = () => (
        <>
            <Grid item xs={11}>
                <Typography variant="subtitle1" fontWeight="600">
                    {ageType?.Code === "DB" && `${ageType.Description}: ${!isUndefinedOrNull(dateOfBirth) ? moment(dateOfBirth).format("MM/DD/YYYY") : ""}  (${t("age")}: ${ageValue || "?"}) | `}
                    {ageType?.Code === "RA" && `${ageType.Description}: ${ageFrom || ""} - ${ageTo || ""} | `}
                    {["00", "NN", "BB", "NB"].includes(ageType?.Code) && `${ageType.Description} | `}
                    {raceValue?.Description && `${t("race")}: ${raceValue.Description} | `}
                    {sexValue?.Description && `${t("sex")}: ${sexValue.Description} | `}
                    {ethnicityValue?.Description && `${t("ethnicity")}: ${ethnicityValue.Description} | `}
                    {height && `${t("height")}: ${height} in | `}
                    {weight && `${t("weight")}: ${weight} lbs `}
                </Typography>
            </Grid>
            <Grid item xs={1} sx={{ display: "flex", justifyContent: "center", alignItems: "center", marginTop: "-8px" }}>
                <IconButton onClick={toggleEdit}>
                    <FuseSvgIcon size={25}>{isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil"}</FuseSvgIcon>
                </IconButton>
            </Grid>
            <Grid item xs={12}>
                <Typography variant="subtitle1" className="mb-8" fontWeight="600">
                    {hairColor?.Description && `${t("hairColor")}: ${hairColor.Description} | `}
                    {eyeColorValue?.Description && `${t("eyeColor")}: ${eyeColorValue.Description} | `}
                    {residence?.Description && `${t("residence")}: ${residence.Description} | `}
                    {USCitizen?.Description && `${t("USCitizen")}: ${USCitizen.Description} | `}
                    {legalAlien?.Description && `${t("legalAlien")}: ${legalAlien.Description} | `}
                    {nationality?.Description && `${t("nationality")}: ${nationality.Description} `}
                </Typography>
            </Grid>
        </>
    );

    return <Grid container>{isEdit ? editView() : displayView()}</Grid>;
};

export default BasicDescriptionForm;