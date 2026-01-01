import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from "react-redux";
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import CircularProgressLoader from '../../SharedComponents/CircularProgressLoader/CircularProgressLoader';

function MyStatus(props) {
    const { DispatchUserCurrentStatus } = props;
    const [isOnduty, setOnduty] = useState(DispatchUserCurrentStatus.onDuty);
    const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isloading);
    const DispatchUserUnitName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserUnitName);

    const { t } = useTranslation('languageConfig');

    useEffect(() => {
        if (DispatchUserCurrentStatus !== undefined && DispatchUserCurrentStatus.length !== 0) {
            setOnduty(DispatchUserCurrentStatus.onDuty)
        }
    }, [DispatchUserCurrentStatus])

    return (
        <div>
            {isloading === true && <CircularProgressLoader loading={isloading} />}
            <Card variant="outlined" style={{ cursor: 'pointer' }}>
                <CardContent>
                    <Grid container>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ fontSize: '1.15rem', padding: '0px' }}>
                            {isOnduty === true ?
                                <>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className='callAddress' style={{ color: 'green' }}>{t('onDuty')}: {DispatchUserCurrentStatus.callStatusName === "" ? DispatchUserCurrentStatus.nonCallStatusName : DispatchUserCurrentStatus.callStatusName}</span>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className='callAddress' style={{ color: 'green' }}>{t('unit')}: {DispatchUserUnitName}</span>
                                    </Grid>
                                </>
                                :
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={21} style={{ padding: '0px' }}>
                                    <span className='callAddress' style={{ color: 'red' }}>{t('offDuty')}</span>
                                </Grid>
                            }
                            {props.CallInfoData.length > 0 ?
                                <>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className="callType">{props.CallInfoData[0].callType ? props.CallInfoData[0].callType.toUpperCase() : props.CallInfoData[0].callType} </span>
                                    </Grid>

                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className='callAddress'>{props.CallInfoData[0].callLocation}</span>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className='callAddress'>{props.CallInfoData[0].callID} </span>
                                    </Grid>
                                </>
                                : <>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                                        <span className='callAddress' style={{ color: 'red' }}>{t('noCallAssigned')}</span>
                                    </Grid>
                                </>
                            }

                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </div>
    );
}

export default MyStatus;