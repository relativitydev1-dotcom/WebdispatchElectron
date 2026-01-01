import Button from '@mui/material/Button';
import React, { useState, useRef, useEffect } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import { useSelector, useDispatch } from 'react-redux';
import Icon from '@mui/material/Icon';
import { submitUserProfileUpdate, ClearUserData } from "../../store/UserSlice";
import { verifyUserSession } from '../../../auth/store/loginSlice';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { TextField } from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/styles';

const schema = yup.object().shape({
    email: yup
        .string()
        .required("Please enter email.")
        .email("Enter valid email id"),
    phone: yup.string().required("Please enter phone number."),
});
const defaultValues = {
    email: "",
    phone: "",
};

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

function PersonalInformation(props) {
    const fileUpload = useRef(null);
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [success, setSuccess] = React.useState(false);
    const user = useSelector(({ auth }) => auth.user);
    const register = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user);
    const {
        control,
        setValue,
        formState,
        handleSubmit,
        reset,
        trigger,
        setError,
    } = useForm({
        mode: "onChange",
        defaultValues,
        resolver: yupResolver(schema),
    });
    const { isValid, dirtyFields, errors } = formState;

    const [profilePicName, setProfilePicName] = useState(null);

    function onSubmit(model) {
        const data = {
            _id: user.data.id,
            phone: model.phone,
            file: fileUpload.current.files[0] ? fileUpload.current.files[0] : null,
            profilePic: "",
        };
        dispatch(submitUserProfileUpdate(data));
    }

    useEffect(() => {
        if (register.profileUpdate || success) {
            dispatch(verifyUserSession());
            dispatch(ClearUserData());
        }
        // eslint-disable-next-line
    }, [register.profileUpdate, success])

    useEffect(() => {
        if (user.length === 0) {
            setValue("email", "");
            setValue("phone", "");
        } else {
            setValue("email", user.data.email);
            setValue("phone", user.data.phone);
        }
    }, []);

    useEffect(() => {
        setValue('email', user.data.email);
        setValue('phone', user.data.phone);
        setProfilePicName(user.data.profilePic ? user.data.profilePic.split("/").pop() : null);
        // eslint-disable-next-line
    }, [user]);

    const handleProfilePicChange = () => {
        if(fileUpload.current.files) {
            setProfilePicName(fileUpload.current.files[0].name);
        }
    }

    return <>
        <form
            key={0}
            className="flex flex-col justify-center w-full"
            onSubmit={handleSubmit(onSubmit)}
        >
            <Controller
                name="email"
                control={control}
                render={({ field }) => (
                    <TextField
                        {...field}
                        className="mb-16"
                        label={t("email")}
                        disabled={true}
                        type="text"
                        error={!!errors.email}
                        helperText={errors?.email?.message}
                        variant="outlined"
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Icon className="text-20" color="action">
                                        email
                                    </Icon>
                                </InputAdornment>
                            ),
                        }}
                        required
                    />
                )}
            />
            <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                    <TextField
                        {...field}
                        className="mb-16"
                        label={t("phone")}
                        type="text"
                        error={!!errors.phone}
                        helperText={errors?.phone?.message}
                        variant="outlined"
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Icon className="text-20" color="action">
                                        phone
                                    </Icon>
                                </InputAdornment>
                            ),
                        }}
                    />
                )}
            />
            {t("profilePicture")}
            <div style={{ display: 'flex', padding: "10px", border: "1px solid lightgray", borderRadius: "4px" }}>
                <div>
                    <Button
                        component='label'
                        variant='contained'
                        startIcon={<CloudUploadIcon />}
                        color='primary'
                        size='small'
                    >
                       {t("upload")}
                        <VisuallyHiddenInput
                            id="profilePic"
                            type="file"
                            ref={fileUpload}
                            onChange={handleProfilePicChange}
                            accept='image/*'
                        />
                    </Button>
                </div>
                <div style={{ alignSelf: 'center', marginLeft: '10px' }}>
                    <span style={{ fontStyle: 'italic', fontSize: '14px' }}>{profilePicName ?? ""}</span>
                </div>
            </div>

            <div className="mx-auto">
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    className="normal-case m-16"
                    aria-label="UPDATE"
                    // disabled={_.isEmpty(dirtyFields) || !isValid}
                    value="legacy"
                >
                    {t("update")}
                </Button>
            </div>
        </form>
    </>
}

export default PersonalInformation;