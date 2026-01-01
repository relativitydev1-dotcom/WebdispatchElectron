import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import { useDispatch, useSelector } from 'react-redux';
import withReducer from 'app/store/withReducer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import reducer from './store';
import { toggleCallInfoNotificationPanel } from './store/stateSlice';
import { Tooltip } from '@mui/material';
import InfoIcon from "@mui/icons-material/Info";

function CallInformationPanelToggleButton(props) {

  const dispatch = useDispatch();

  return (
    <Tooltip title="Call Information" placement="bottom">
      <IconButton
        className="w-16 h-16 mx-24"
        onClick={(ev) => dispatch(toggleCallInfoNotificationPanel())}
        size="large"
      >
        <Badge>
          {props.children}
        </Badge>
      </IconButton>
    </Tooltip>
  );
}

CallInformationPanelToggleButton.defaultProps = {
  // children: <FuseSvgIcon>heroicons-outline:view-list</FuseSvgIcon>,
  children: <InfoIcon />
};

export default withReducer('callInformation', reducer)(CallInformationPanelToggleButton);
