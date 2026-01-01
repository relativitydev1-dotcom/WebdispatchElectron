import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";

const AgeRangeFields = () => {
  const { t } = useTranslation("languageConfig");
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <>
      <FormTextField
        name="ageFrom"
        label={t("ageFrom")}
        gridProps={{ xs: 6, sm: 6, md: 1 }}
        type="number"
        InputProps={{
          inputProps: { min: 0 },
        }}
      />
      <FormTextField
        name="ageTo"
        label={t("ageTo")}
        gridProps={{ xs: 6, sm: 6, md: 1 }}
        type="number"
        InputProps={{
          inputProps: { min: 0 },
        }}
      />
    </>
  );
};

export default AgeRangeFields;
