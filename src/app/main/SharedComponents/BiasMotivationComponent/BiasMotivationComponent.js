import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import CommonAutoComplete, { handleKeyDown } from "../CommonAutoComplete/CommonAutoComplete";
import { useTranslation } from "react-i18next";

function BiasMotivationComponent(props) {
    const { t } = useTranslation("languageConfig");

    const handleCallBack = (event, value) => { props.handleCallBack(event, value) };

    return (
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_biasMotivation" />} onReset={() => { }}>
            <CommonAutoComplete
                disabled={props.disabled}
                parentCallback={handleCallBack}
                options={props.biasList}
                value={props.value}
                fieldName={t("biasMotivation")}
                optionLabel={"description"}
                onKeyDown={handleKeyDown} />
        </ErrorBoundary>
    );
}

export default BiasMotivationComponent;