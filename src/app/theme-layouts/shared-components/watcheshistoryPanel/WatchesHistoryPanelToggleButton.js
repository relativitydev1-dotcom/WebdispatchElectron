import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import { useDispatch, useSelector } from 'react-redux';
import withReducer from 'app/store/withReducer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import reducer from './store';
import { toggleWatchHistoryPanel } from './store/stateSlice';
import InfoIcon from "@mui/icons-material/Info";

function WatchesHistoryPanelToggleButton(props) {
    const dispatch = useDispatch();

    return (
        <IconButton
            
            className="w-40 h-40 float-right items-start"
            onClick={(ev) => dispatch(toggleWatchHistoryPanel())}
            size="large"
        >
            <Badge>
                {props.children}
            </Badge>
        </IconButton>
    );
}

WatchesHistoryPanelToggleButton.defaultProps = {
    // children: <FuseSvgIcon>heroicons-outline:clock</FuseSvgIcon>,
    children: <InfoIcon />
};

export default withReducer('watchHistoryPanel', reducer)(WatchesHistoryPanelToggleButton);
