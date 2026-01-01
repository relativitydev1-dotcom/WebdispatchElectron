import Button from "@mui/material/Button";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
// import Formsy from 'formsy-react';
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { submitLogin, submitOTP, getOtp, setmfaType } from "../../../auth/store/loginSlice";
import MenuItem from "@mui/material/MenuItem";
import Link from "@mui/material/Link";

import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import CircularProgressLoader from '../../SharedComponents/CircularProgressLoader/CircularProgressLoader';
import MfaOtpLogin from './MfaOtpLogin';
import EmailOtpLogin from './EmailOtpLogin';
import { getDeviceLicenseCode, removeTokenFromStorage } from "../../utils/utils";
import SMSTextOtpLogin from "./SMSTextOtpLogin";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";

const schema = yup.object().shape({
  email: yup
    .string()
    .email("You must enter a valid email")
    .required("You must enter a email"),
  password: yup
    .string()
    .required("Please enter your password.")
    .min(4, "Password is too short - should be 4 chars minimum."),
});



const defaultValues = {
  email: "",
  password: "",
};


function JWTLoginTab(props) {
  localStorage.setItem("defaultLanguage", "en")
  const dispatch = useDispatch();
  const login = useSelector(({ auth }) => auth.login);
  const isloadingvalue = useSelector(({ auth }) => auth.login.isloading);

  const [isFormValid, setIsFormValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [isOTPFormValid, setIsOTPFormValid] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agencyCodeValue, setAgencyCodeValue] = React.useState("");
  const [loading, setLoading] = useState();
  const mfaType = useSelector(({ auth }) => auth.login.mfaType);
  const isOtpRequired = useSelector(({ auth }) => auth.login.isOtpRequired);
  const [deviceLicenceId, setDeviceLicenceId] = useState("RED432");

  const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
    mode: "onChange",
    defaultValues,
    resolver: yupResolver(schema),
  });

  removeTokenFromStorage()


  const { isValid, dirtyFields, errors } = formState;


  const formRef = useRef(null);

  useEffect(() => {

    if (
      login.error &&
      (login.error.email || login.error.password || login.error.otp)
    ) {

      formRef.current.updateInputsWithError({
        ...login.error,
      });

    }
  }, [login.error]);

  // function handleOTPSubmit(model) {
  //   const agencyCode = login.UserAgencyAccessList[0]
  //     ? agencyCodeValue
  //       ? agencyCodeValue
  //       : login.UserAgencyAccessList[0].agencyCode[0].code
  //     : null;
  //   dispatch(submitOTP({ email, password, otp: model.otp, agencyCode: agencyCode }));
  //   setIsOTPFormValid(false);
  // }

  useEffect(() => {
    setLoading(isloadingvalue)
  }, [isloadingvalue]);

  async function onSubmit(model) {
    setLoading(true)
    let data = await getDeviceLicenseCode();
    setDeviceLicenceId(data)
    setEmail(model.email.toLowerCase());
    setPassword(model.password);
    dispatch(submitLogin(model, data));
  }


  const changeMfaType = async (mfaType) => {
    setLoading(true)
    let data = await getDeviceLicenseCode();
    if (mfaType === "email" || mfaType === "text") {
      setDeviceLicenceId(data)
      dispatch(getOtp({ email, password, mfaType }, data));
    }
    setLoading(false)
    dispatch(setmfaType(mfaType));
  };

  if (isOtpRequired) {
    if (login.otpRequired) {
      return (
        <div className="w-full">
          {loading && < CircularProgressLoader loading={loading} />}
          {mfaType === "email" &&
            <ErrorBoundary
              FallbackComponent={(props) => <ErrorPage {...props} componentName="EmailOtpLogin" />} onReset={() => { }}>
              <EmailOtpLogin mfaType={changeMfaType} email={email} password={password} deviceLicenceId={deviceLicenceId} />
            </ErrorBoundary>
          }
          {mfaType === "authenticator" &&
            <ErrorBoundary
              FallbackComponent={(props) => <ErrorPage {...props} componentName="MfaOtpLogin" />} onReset={() => { }}>
              <MfaOtpLogin mfaType={changeMfaType} email={email} password={password} deviceLicenceId={deviceLicenceId} />
            </ErrorBoundary>
          }
          {mfaType === "text" &&
            <ErrorBoundary
              FallbackComponent={(props) => <ErrorPage {...props} componentName="SMSTextOtpLogin" />} onReset={() => { }}>
              <SMSTextOtpLogin mfaType={changeMfaType} email={email} password={password} deviceLicenceId={deviceLicenceId} />
            </ErrorBoundary>
          }
        </div>
      );

    } else {
      return (
        <div className="w-full">
          {loading && < CircularProgressLoader loading={loading} />}

          <form
            key={1} className="flex flex-col justify-center w-full" onSubmit={handleSubmit(onSubmit)}
          >
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  className="mb-16"
                  type="text"
                  error={!!errors.email}
                  helperText={errors?.email?.message}
                  label="Email"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Icon className="text-20" color="action">
                          person_outline
                        </Icon>
                      </InputAdornment>
                    ),
                  }}
                  variant="outlined"
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  className="mb-16"
                  label="Password"
                  type="password"
                  error={!!errors.password}
                  helperText={errors?.password?.message}
                  variant="outlined"
                  InputProps={{
                    className: 'pr-2',
                    type: showPassword ? 'text' : 'password',
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} size="large">
                          <Icon className="text-20" color="action">
                            {showPassword ? 'visibility' : 'visibility_off'}
                          </Icon>
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  required
                />
              )}
            />

            <Button
              type="submit"
              variant="contained"
              color="primary"
              className="w-full mx-auto mt-16"
              aria-label="LOG IN"
              disabled={_.isEmpty(dirtyFields) || !isValid}
              value="legacy"
            >
              Login
            </Button>
          </form>
        </div>
      );
    }
  }
  else {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-12">
        Please Wait You are being logged into {process.env.REACT_APP_TITLE}
      </div>
    );
  }

}

export default JWTLoginTab;
