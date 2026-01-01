import Grid from "@mui/material/Grid";
import { useTranslation } from "react-i18next";
import FormTextField from "../SharedFormFields/FormTextField";

const AddressForm = ({ namespace = "address" }) => {
  const { t } = useTranslation("languageConfig");

  return (
      <Grid container spacing={2} className="mt-10 mb-20">
        <FormTextField
          name={`${namespace}.Address1`}
          label={t("streetAddress")}
          gridProps={{ xs: 12 }}
        />
        <FormTextField
          name={`${namespace}.Address2`}
          label={t("address2")}
          gridProps={{ xs: 12 }}
        />

        <FormTextField
          name={`${namespace}.City`}
          label={t("city")}
          gridProps={{ xs: 12, sm: 12, md: 3 }}
        />
        <FormTextField
          name={`${namespace}.State`}
          label={t("state")}
          gridProps={{ xs: 12, sm: 12, md: 2 }}
        />
        <FormTextField
          name={`${namespace}.Post_Code`}
          label={t("zip")}
          gridProps={{ xs: 12, sm: 12, md: 2 }}
          inputProps={{ maxLength: 5 }}
        />
      </Grid>
  );
};

export default AddressForm;
