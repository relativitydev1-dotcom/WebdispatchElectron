import Grid from "@mui/material/Grid";
import { useTranslation } from "react-i18next";
import FormTextField from "../SharedFormFields/FormTextField";

const NameForm = ({ namespace = "name" }) => {
  const { t } = useTranslation("languageConfig");

  return (
    <Grid container spacing={2} className="my-2">
      <FormTextField
        name={`${namespace}.Title`}
        label={t("title")}
        gridProps={{ xs: 12, sm: 12, md: 6 }}
      />
      <FormTextField
        name={`${namespace}.FirstName`}
        label={t("firstName")}
        gridProps={{ xs: 12, sm: 12, md: 6 }}
      />

      <FormTextField
        name={`${namespace}.MiddleName`}
        label={t("middleName")}
        gridProps={{ xs: 12, sm: 12, md: 6 }}
      />

      <FormTextField
        name={`${namespace}.LastName`}
        label={t("lastName")}
        gridProps={{ xs: 12, sm: 12, md: 6 }}
      />

      <FormTextField
        name={`${namespace}.Suffix`}
        label={t("suffix")}
        gridProps={{ xs: 12, sm: 12, md: 2 }}
      />
    </Grid>
  );
};

export default NameForm;
