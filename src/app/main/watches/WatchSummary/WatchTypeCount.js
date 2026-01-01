import Grid from '@mui/material/Grid';
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import HistoryToggleOffIcon from '@mui/icons-material/HistoryToggleOff';
import { useWorker } from "@koale/useworker";
import postDataUsingWorker from "../../../security/backgroundPostThread.worker";
import Badge from '@mui/material/Badge';
import { decrypt, encrypt } from 'src/app/security';

function watchTypeCount(props) {

    const { WatchID, numActivity } = props
    const [resultWatchType, setResultWatchType] = useState([]);
    const [watchTypeCountDetails] = useWorker(postDataUsingWorker, { autoTerminate: true });
    const AddNewActivityToWatchListSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.AddNewActivityToWatchListSuccess);

    useEffect(() => {
        let data = {
            WatchID, numActivity
        }
        watchTypeDetailsBGT(`dispatch/api/watch/WatchActivity/GetActivity`, JSON.stringify(data))
        
    }, [props,AddNewActivityToWatchListSuccess]);
    
    const watchTypeDetailsBGT = async (url, data) => {
        try {
            
            let value = await watchTypeCountDetails({
                APIUrl: localStorage.getItem('tenant').concat(url),
                Token: localStorage.getItem('jwt_access_token'),
                data: data
            });
            setResultWatchType(JSON.parse(decrypt(value)));
        } catch (e) {
        }
    };

    return (
        <div>
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="float-right p-8">
                    <Badge badgeContent={resultWatchType.length == 0 ? "0" : resultWatchType.length} color="primary">
                        <HistoryToggleOffIcon color="primary"/>
                    </Badge>
            </Grid>
        </div >
    );
}

export default watchTypeCount;