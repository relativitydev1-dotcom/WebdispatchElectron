import Grid from "@mui/material/Grid";
import { useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import FreeFormAutocomplete, {
  handleSelectKeyDownFreeForm,
} from "src/app/main/SharedComponents/FreeFormAutoComplete/FreeFormAutoComplete";
import CommonCheckbox from "src/app/main/SharedComponents/SharedFormFields/CommonCheckbox";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";

const VehicleForm = ({
  vehicleTagTypeList,
  vehicleStyleList,
  vehicleYearsList,
  vehicleColorList,
  vehicleMakeList,
  vehicleModelList,
  tagStateList,
}) => {
  const { t } = useTranslation("languageConfig");
  const { setValue, watch } = useFormContext();

  // Watch form field values
  const tagYear = watch("tagYear") || null;
  const tagState = watch("tagState") || null;
  const tagType = watch("tagType") || null;
  const makeDesc = watch("makeDesc") || null;
  const modelDesc = watch("modelDesc") || null;
  const vehicleStyle = watch("vehicleStyle") || null;
  const primaryColor = watch("primaryColor") || null;
  const secondaryColor = watch("secondaryColor") || null;
  const isImpounded = watch("isImpounded") || false;

  const [filteredModels, setFilteredModels] = useState([]);

  // Internal refs
  const vehicleYearRef = useRef(null);
  const vinRef = useRef(null);
  const primaryColorRef = useRef(null);
  const secondaryColorRef = useRef(null);
  const makeRef = useRef(null);
  const modelRef = useRef(null);
  const vehicleStyleRef = useRef(null);
  const tagNumberRef = useRef(null);
  const tagTypeRef = useRef(null);
  const towingCompanyRef = useRef(null);

  const delay = 500;

  useEffect(() => {
    if (tagState) {
      if (tagNumberRef.current) {
        const inputElement = tagNumberRef.current;
        if (inputElement) inputElement.focus();
      }
    }
  }, [tagState]);

  useEffect(() => {
    if (tagYear) {
      setTimeout(() => {
        if (tagTypeRef.current) {
          const inputElement = tagTypeRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [tagYear]);

  useEffect(() => {
    if (tagType) {
      setTimeout(() => {
        if (vinRef.current) {
          const inputElement = vinRef.current;
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [tagType]);

  useEffect(() => {
    if (makeDesc) {
      // Update filtered models when make changes
      const filtered = vehicleModelList.filter(
        (model) => model.VEHICLE_MAKE_CODE === makeDesc.VEHICLE_MAKE_CODE
      );
      setFilteredModels(filtered);

      setTimeout(() => {
        if (modelRef.current) {
          const inputElement = modelRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, delay);
    } else {
      setFilteredModels([]);
      setValue("modelDesc", null);
    }
  }, [makeDesc, vehicleModelList]);

  useEffect(() => {
    if (modelDesc) {
      setTimeout(() => {
        if (vehicleStyleRef.current) {
          const inputElement = vehicleStyleRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [modelDesc]);

  useEffect(() => {
    if (vehicleStyle) {
      setTimeout(() => {
        if (primaryColorRef.current) {
          const inputElement = primaryColorRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [vehicleStyle]);

  useEffect(() => {
    if (primaryColor) {
      setTimeout(() => {
        if (secondaryColorRef.current) {
          const inputElement = secondaryColorRef.current.querySelector("input");
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [primaryColor]);

  useEffect(() => {
    if (secondaryColor) {
      setTimeout(() => {
        if (towingCompanyRef.current) {
          const inputElement = towingCompanyRef.current;
          if (inputElement) inputElement.focus();
        }
      }, delay);
    }
  }, [secondaryColor]);

  const handleTagNumberKeyDown = (event) => {
    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      if (vehicleYearRef.current) {
        const inputElement = vehicleYearRef.current.querySelector("input");
        if (inputElement) inputElement.focus();
      }
    }
  };

  const handleModelYearKeyDown = (event) => {
    if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      if (makeRef.current) {
        const inputElement = makeRef.current.querySelector("input");
        if (inputElement) inputElement.focus();
      }
    }
  };

  return (
    <Grid container columnSpacing={1} rowSpacing={2} className="mb-4 mt-4">
      <Grid item xs={12} sm={12} md={2}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage {...props} componentName="Autocomplete_State" />
          )}
          onReset={() => {}}
        >
          <FreeFormAutocomplete
            value={tagState}
            parentCallback={(event, value) => setValue("tagState", value)}
            options={tagStateList}
            fieldName={t("tagState")}
            optionLabel={"state"}
            onKeyDown={handleKeyDown}
          />
        </ErrorBoundary>
      </Grid>

      <FormTextField
        name="tagNumber"
        label={t("tagNumber")}
        gridProps={{ xs: 12, sm: 12, md: 2 }}
        inputRef={tagNumberRef}
        onKeyDown={handleTagNumberKeyDown}
      />

      <Grid item xs={12} sm={12} md={2}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="FreeFormAutocomplete_TagYear"
            />
          )}
          onReset={() => {}}
        >
          <div ref={vehicleYearRef}>
            <FreeFormAutocomplete
              parentCallback={(event, value) => setValue("tagYear", value)}
              options={vehicleYearsList}
              value={tagYear}
              fieldName={t("tagYear")}
              optionLabel={"year"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <Grid item xs={12} sm={12} md={6}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="FreeFormAutocomplete_TagType"
            />
          )}
          onReset={() => {}}
        >
          <div ref={tagTypeRef}>
            <FreeFormAutocomplete
              parentCallback={(event, value) => setValue("tagType", value)}
              options={vehicleTagTypeList}
              value={tagType}
              fieldName={t("tagType")}
              optionLabel={"description"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <FormTextField
        name="vin"
        label={t("vinCaps")}
        gridProps={{ xs: 12, sm: 12, md: 4 }}
        inputRef={vinRef}
      />

      <FormTextField
        name="modelYear"
        label={t("modelYear")}
        gridProps={{ xs: 12, sm: 12, md: 2 }}
        onKeyDown={handleModelYearKeyDown}
      />

      <Grid item xs={12} sm={12} md={4}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="FreeFormAutocomplete_VehicleMake"
            />
          )}
          onReset={() => {}}
        >
          <div ref={makeRef}>
            <FreeFormAutocomplete
              value={makeDesc}
              parentCallback={(event, value) => setValue("makeDesc", value)}
              options={vehicleMakeList}
              fieldName={t("make")}
              optionLabel={"MAKE_DESCRIPTION"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <Grid item xs={12} sm={12} md={4}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage {...props} componentName="FreeFormAutocomplete_model" />
          )}
          onReset={() => {}}
        >
          <div ref={modelRef}>
            <FreeFormAutocomplete
              value={modelDesc}
              parentCallback={(event, value) => setValue("modelDesc", value)}
              options={filteredModels}
              fieldName={t("model")}
              optionLabel={"MODEL_DESCRIPTION"}
              onKeyDown={handleSelectKeyDownFreeForm}
              disabled={!makeDesc}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <Grid item xs={12} sm={12} md={6}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage {...props} componentName="FreeFormAutocomplete_Style" />
          )}
          onReset={() => {}}
        >
          <div ref={vehicleStyleRef}>
            <FreeFormAutocomplete
              parentCallback={(event, value) => setValue("vehicleStyle", value)}
              options={vehicleStyleList}
              value={vehicleStyle}
              fieldName={t("style")}
              optionLabel={"description"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <Grid item xs={12} sm={12} md={3}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="FreeFormAutocomplete_primaryColor"
            />
          )}
          onReset={() => {}}
        >
          <div ref={primaryColorRef}>
            <FreeFormAutocomplete
              value={primaryColor}
              parentCallback={(event, value) => setValue("primaryColor", value)}
              options={vehicleColorList}
              fieldName={t("primaryColor")}
              optionLabel={"Definition"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>
      <Grid item xs={12} sm={12} md={3}>
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="FreeFormAutocomplete_secondaryColor"
            />
          )}
          onReset={() => {}}
        >
          <div ref={secondaryColorRef}>
            <FreeFormAutocomplete
              value={secondaryColor}
              parentCallback={(event, value) =>
                setValue("secondaryColor", value)
              }
              options={vehicleColorList}
              fieldName={t("secondaryColor")}
              optionLabel={"Definition"}
              onKeyDown={handleSelectKeyDownFreeForm}
            />
          </div>
        </ErrorBoundary>
      </Grid>

      <FormTextField
        name="towingCompany"
        label={t("towingCompany")}
        gridProps={{ xs: 12, sm: 12, md: 4 }}
        inputRef={towingCompanyRef}
      />

      <Grid item xs={12} sm={12} md={3} className="flex justify-center">
        <CommonCheckbox
          name="isImpounded"
          label={t("impounded")}
          checked={isImpounded}
          onChange={(e) => setValue("isImpounded", e.target.checked)}
        />
      </Grid>

      <FormTextField
        name="notes"
        label={t("narrative")}
        gridProps={{ xs: 12 }}
        multiline={true}
        rows={4}
      />
    </Grid>
  );
};

export default VehicleForm;
