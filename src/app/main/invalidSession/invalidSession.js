import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import JwtService from 'src/app/services/jwtService';

function invalidSession() {
    let invalidMessage = window.location.search.replace('?', '')

    setTimeout(function () {
        RedirectToLogin();
    }, 4000);

    function RedirectToLogin() {
        JwtService.logout()
        // localStorage.removeItem('userId');
        // localStorage.removeItem('pubnubDetails');
        // localStorage.removeItem('defaultLanguage');
        // window.location = `${window.location.origin}/auth/login`;
    }
    return (
        <div className="flex flex-col flex-auto items-center sm:justify-center min-w-0">
            <Paper className="flex items-center rounded-0 py-32 px-16 sm:p-48 sm:rounded-2xl sm:shadow">
                <div className="w-full mx-auto sm:mx-0">
                    <img className="w-48 mx-auto" src="assets/images/logo/logo.svg" alt="logo" />

                    <Typography className="mt-32 text-4xl font-extrabold whitespace-nowrap tracking-tight leading-tight text-center">
                        {invalidMessage === "TokenExpire" ? "Your token has expired and you will need to Sign in again. You will be redirected to the login page in 5 seconds." : "You have logged in from another device, so this session is no longer valid."}
                    </Typography>
                    <Typography className="flex justify-center mt-2 font-medium">
                        Redirecting in 5 seconds
                    </Typography>

                    <Typography className="mt-32 text-md font-medium text-center" color="text.secondary">
                        <span>Go to</span>
                        <Button variant="text" onClick={() => RedirectToLogin()} color="secondary">sign in</Button>
                    </Typography>
                </div>
            </Paper>
        </div>
    );
}

export default invalidSession;
