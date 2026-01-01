import { ErrorBoundary } from "react-error-boundary";
import DisplayLabelsForIncidentAddress from "src/app/main/SharedComponents/DisplayLabelsForIncidentAddress/DisplayLabelsForIncidentAddress";

const IncidentAddressDisplay = ({ displayTextBoxes, editButtonData }) => {
  return (
    <div className="flex flex-row justify-between pt-16">
      {editButtonData && (
        <ErrorBoundary
          FallbackComponent={(props) => (
            <ErrorPage
              {...props}
              componentName="DisplayLabelsForIncidentAddress"
            />
          )}
          onReset={() => {}}
        >
          <DisplayLabelsForIncidentAddress
            item={editButtonData}
            onEdit={displayTextBoxes}
          />
        </ErrorBoundary>
      )}
    </div>
  );
};

export default IncidentAddressDisplay;
