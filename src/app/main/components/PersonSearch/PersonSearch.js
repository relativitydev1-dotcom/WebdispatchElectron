import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";
import SearchComponent from "../../SharedComponents/SearchComponent/SearchComponent";
import { Grid } from "@mui/material";

const PersonSearchForm = ({ handleCancel }) => {
    const { t } = useTranslation('languageConfig');

    const handleClear = () => {
        handleCancel();
    };

    return (
        <Grid container spacing={1} className="mb-4 mt-4">
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <label className="headingCss">{t("personDetails")}</label>
            </Grid>
            <Grid spacing={1} item xs={12} sm={12} md={12} lg={12} xl={12} className="ml-8">
                <ErrorBoundary
                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SearchComponent" />} onReset={() => { }}>
                    <SearchComponent isTrafficStop={false} isLocalSearch={true} handleClear={handleClear} />
                </ErrorBoundary>
            </Grid>
        </Grid>
    );
};

export default PersonSearchForm;