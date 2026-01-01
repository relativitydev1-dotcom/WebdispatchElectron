import { Grid } from "@mui/material";
import { Box } from "@mui/system";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CommonAutoComplete, {
  handleKeyDown,
} from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";

function ExtendedDescription(props) {
  const { t } = useTranslation("languageConfig");

  const ndxData = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
  );

  const handleHairLength = (event, value) => {
    props.handleHairLength(value);
  };
  const handleEyeWear = (event, value) => {
    props.handleEyeWear(value);
  };
  const handleHairStyle = (event, value) => {
    props.handleHairStyle(value);
  };
  const handleDemeanor = (event, value) => {
    props.handleDemeanor(value);
  };
  const handleFacialHairColor = (event, value) => {
    props.handleFacialHairColor(value);
  };
  const handleDexterity = (event, value) => {
    props.handleDexterity(value);
  };
  const handleFacialHairStyle = (event, value) => {
    props.handleFacialHairStyle(value);
  };
  const handleSpeech = (event, value) => {
    props.handleSpeech(value);
  };
  const handleBuild = (event, value) => {
    props.handleBuild(value);
  };
  const handleDental = (event, value) => {
    props.handleDental(value);
  };
  const handleSkinTone = (event, value) => {
    props.handleSkinTone(value);
  };

  const fieldConfigs = [
    {
      name: "hairLength",
      label: t("hairLength"),
      options: ndxData?.NDX_PersonHairLengthCodeType ?? [],
      optionLabel: "Description",
      value: props?.hairLength,
      parentCallback: handleHairLength,
    },
    {
      name: "hairStyle",
      label: t("hairStyle"),
      options: ndxData?.NDX_PersonHairStyleCodeType ?? [],
      optionLabel: "Description",
      value: props?.hairStyle,
      parentCallback: handleHairStyle,
    },
    {
      name: "facialHairColor",
      label: t("facialHairColor"),
      options: ndxData?.NDX_PersonFacialHairCodeType ?? [],
      optionLabel: "Description",
      value: props?.facialHairColor,
      parentCallback: handleFacialHairColor,
    },
    {
      name: "facialHairStyle",
      label: t("facialHairStyle"),
      options: ndxData?.NDX_PersonHairStyleCodeType ?? [],
      optionLabel: "Description",
      value: props?.facialHairStyle,
      parentCallback: handleFacialHairStyle,
    },
    {
      name: "build",
      label: t("build"),
      options: ndxData?.NDX_PersonBuildCodeType ?? [],
      optionLabel: "Description",
      value: props?.build,
      parentCallback: handleBuild,
    },
    {
      name: "skinTone",
      label: t("skinTone"),
      options: ndxData?.NDX_SKINCodeType ?? [],
      optionLabel: "Description",
      value: props?.skinTone,
      parentCallback: handleSkinTone,
    },
    {
      name: "eyeWear",
      label: t("eyeWear"),
      options: ndxData?.NDX_PersonEyewearCodeType ?? [],
      optionLabel: "Description",
      value: props?.eyeWear,
      parentCallback: handleEyeWear,
    },
    {
      name: "demeanor",
      label: t("demeanor"),
      options: ndxData?.REL_DEMEANOR ?? [],
      optionLabel: "Demeanor",
      value: props?.demeanor,
      parentCallback: handleDemeanor,
    },

    {
      name: "dexterity",
      label: t("dexterity"),
      options: ndxData?.NDX_PersonHandedCodeType ?? [],
      optionLabel: "Description",
      value: props?.dexterity,
      parentCallback: handleDexterity,
    },

    {
      name: "speech",
      label: t("speech"),
      options: ndxData?.NDX_PersonSpeechCodeType ?? [],
      optionLabel: "Description",
      value: props?.speech,
      parentCallback: handleSpeech,
    },

    {
      name: "dental",
      label: t("dental"),
      options: ndxData?.NDX_PersonDentalCharacteristicCodeType ?? [],
      optionLabel: "Description",
      value: props?.dental,
      parentCallback: handleDental,
    },
  ];

  return (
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
        {t("extendedDescription")}
      </legend>
      <Grid container spacing={1} className="mb-6">
        {fieldConfigs.map((field) => (
          <Grid item xs={12} sm={12} md={3}>
            <ErrorBoundary
              key={field.name}
              FallbackComponent={(props) => (
                <ErrorPage
                  {...props}
                  componentName={`Autocomplete_${field.name}`}
                />
              )}
              onReset={() => {}}
            >
              <CommonAutoComplete
                parentCallback={field.parentCallback}
                options={field.options}
                value={field.value}
                fieldName={field.label}
                optionLabel={field.optionLabel}
                onKeyDown={handleKeyDown}
              />
            </ErrorBoundary>
          </Grid>
        ))}

        <Grid item xs={12}>
          <FormTextField
            name="clothing"
            label={t("clothing")}
            control={props.control} // Use parent's control
            gridProps={{ xs: 12 }}
            multiline={true}
            rows={4}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default ExtendedDescription;
