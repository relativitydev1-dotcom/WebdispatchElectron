import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import CommonAutoComplete, { handleKeyDown } from "../CommonAutoComplete/CommonAutoComplete";
import { useTranslation } from "react-i18next";

function WeaponType(props) {
    const { t } = useTranslation("languageConfig");

    const handleCallBack = (event, value) => { props.handleCallBack(event, value) };

    return (
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_weaponType" />} onReset={() => { }}>
            <CommonAutoComplete
                disabled={props.disabled}
                parentCallback={handleCallBack}
                options={props.weaponList}
                value={props.value}
                fieldName={t("weaponType")}
                optionLabel={"name"}
                onKeyDown={handleKeyDown} />
        </ErrorBoundary>
    );
}

export default WeaponType;