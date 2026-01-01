import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import React, { forwardRef, useRef, useImperativeHandle, useEffect, useCallback, useMemo, Suspense } from 'react';
import Grid from '@mui/material/Grid';
import moment from 'moment';
import { createSearchType } from 'src/app/main/utils/utils';
import { useTranslation } from 'react-i18next';
import { Badge } from '@mui/material';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

const NCICResultDialog = React.lazy(() => import('src/app/main/Dailog/NCICResultDialog'));

function NotificationSocketCard(props) {
  const ncicRef = useRef();
  const { t } = useTranslation('languageConfig');

  return (
    <>
      <Card className='m-4'
        onClick={() => ncicRef.current.openNCICResult(props.NCICHistoryData)}>
        <CardContent>
          <Grid container>
            <Grid item style={{ padding: '0px' }}>
              <Grid item style={{ fontSize: '1.15rem', padding: '0px' }}>
                <div className='NCICCallCaller mr-8'>
                  <b>{t("searchString")}</b>
                  {
                    props.NCICHistoryData.searchString != undefined ? props.NCICHistoryData.searchString : ""
                  }
                </div>
              </Grid>
              <Grid item style={{ padding: '0px' }}>
                <div className='NCICCallCaller whitespace-nowrap mr-8'>
                  <b>{t("searchType")}</b>
                  {createSearchType(props.NCICHistoryData.searchType)}
                </div>
              </Grid>
              <Grid item style={{ padding: '0px' }}>
                <div className='NCICCallCaller whitespace-nowrap mr-8'>
                  <b>{t("date")}</b>
                  {props.NCICHistoryData.createDate != undefined &&
                    moment(new Date(props.NCICHistoryData.createDate)).format('MM/DD/YYYY, HH:mm:ss')
                  }
                  {!props.NCICHistoryData.isView &&
                    <VisibilityOffIcon style={{ float: "right" }} />
                  }
                </div>

              </Grid>

            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Suspense fallback={<div>Loading Component...</div>}>
        <NCICResultDialog ref={ncicRef} />
      </Suspense>
    </>
  );
}

export default NotificationSocketCard;
