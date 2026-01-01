import EditIcon from "@mui/icons-material/Edit";
import { IconButton, Tooltip } from "@mui/material"; // Assuming Material-UI
import PropTypes from "prop-types";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { getDispatchIncidentDetails, setSelectedIncidentCall } from "../../store/incidentSlice";
import history from '@history';

const ActionIcons = ({ dataContext }) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();

  if (!dataContext?.cell?.row?.data) {
    return null; // Early return if dataContext is invalid
  }

  const handleEdit = () => {
    const selectedIncidentCall = {...dataContext.cell.row.data};
    dispatch(getDispatchIncidentDetails(selectedIncidentCall.unitId));
    dispatch(setSelectedIncidentCall(selectedIncidentCall));
    history.push("/apps/incident/selected");
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
      }}
    >
      <Tooltip title={t("edit")}>
        <IconButton aria-label={t("edit")} color="inherit" onClick={handleEdit}>
          <EditIcon />
        </IconButton>
      </Tooltip>
    </div>
  );
};

// PropTypes for type checking
ActionIcons.propTypes = {
  dataContext: PropTypes.shape({
    cell: PropTypes.shape({
      row: PropTypes.shape({
        data: PropTypes.object,
      }),
    }),
  }),
  onEdit: PropTypes.func.isRequired,
};

// Default props
ActionIcons.defaultProps = {
  dataContext: null,
};

// Memoize to prevent unnecessary re-renders
export default memo(ActionIcons);
