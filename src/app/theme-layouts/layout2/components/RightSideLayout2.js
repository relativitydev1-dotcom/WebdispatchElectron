import { memo } from 'react';
import QuickPanel from '../../shared-components/quickPanel/QuickPanel';
import NotificationPanel from '../../shared-components/notificationPanel/NotificationPanel';
import NotificationSocketPanel from 'app/theme-layouts/shared-components/notificationSocketPanel/NotificationSocketPanel';
import CallInformationPanel from 'app/theme-layouts/shared-components/CallInformation/CallInformationPanel';
import WatchesHistoryPanel from 'app/theme-layouts/shared-components/watcheshistoryPanel/WatchesHistoryPanel';

function RightSideLayout2() {
  return (
    <>
      <QuickPanel />

      <NotificationPanel />

      <NotificationSocketPanel />

      <CallInformationPanel />

      <WatchesHistoryPanel />
    </>
  );
}

export default memo(RightSideLayout2);
