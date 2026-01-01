import { forwardRef } from 'react';
import { SnackbarContent } from 'notistack';
import NotificationSocketCard from './NotificationSocketCard';
import { useDispatch, useSelector } from 'react-redux';

const NotificationSocketTemplate = forwardRef((props, ref) => {


  return (
    <SnackbarContent
      ref={ref}
      className="mx-auto max-w-320 w-full relative pointer-events-auto py-4"
    >
      <NotificationSocketCard />
    </SnackbarContent>
  );
});

export default NotificationSocketTemplate;
