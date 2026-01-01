import React, { useEffect, forwardRef } from "react";
import Grid from "@mui/material/Grid";
import { useTranslation } from "react-i18next";
import { Button, IconButton, TextField, Typography } from "@mui/material";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { useSelector } from "react-redux";
import CommonAutoComplete, { handleKeyDown } from "../../../SharedComponents/CommonAutoComplete/CommonAutoComplete";
import SingleFileUpload from "../../../SharedComponents/SharedFormFields/SingleFileUpload";
import { v4 as uuidv4 } from "uuid";


const SMTFormComponent = forwardRef(({ value = [], onChange }, ref) => {
    const { t } = useTranslation("languageConfig");
    const ndxData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData);

    // Helper to update a single field or multiple fields for a specific index
    const updateItem = (index, changes) => {
        const updated = [...value];
        updated[index] = {
            ...updated[index],
            ...changes,
            fileId: updated[index]?.fileId || uuidv4(), // Ensure each item has a unique fileId
        };
        onChange(updated);
    };

    // Add a new blank row in edit mode
    const handleAdd = () => {
        onChange([
            ...value,
            {

                type: null,
                location: null,
                description: '',
                photo: null,
                fileId: uuidv4(),
                isEdit: true,
            },
        ]);
    };

    // Remove a row based on its fileId
    const handleRemove = (fileId) => {
        onChange(value.filter((item) => item.fileId !== fileId));
    };

    // Toggle edit mode for a specific row
    const toggleEdit = (index) => {
        const updated = Array.isArray(value) ? [...value] : [];

        // Toggle edit mode on the clicked row
        updated[index].isEdit = !updated[index]?.isEdit;

        // Remove any other row that is empty and in edit mode
        const filtered = updated.filter((item, i) => {
            const isEmpty =
                !item.type &&
                !item.location &&
                !item.description &&
                !item.photo;

            // Keep:
            // - the current toggled item
            // - any non-empty item
            // - or any item not in edit mode
            return !(i !== index && item.isEdit && isEmpty);
        });

        onChange(filtered);
    };

    useEffect(() => {
        const hasEditingRow = value.some(item => item.isEdit);  // check whether item is in edit mode
        const hasEmptyRow = value.some(                         // check if any item is empty in the list
            item =>
                !item.type &&
                !item.location &&
                !item.description
        );

        // If user is not editing and there's no empty row, add one
        if (!hasEditingRow && !hasEmptyRow) {
            const newId = uuidv4();
            onChange([
                ...value,
                {
                    type: null,
                    location: null,
                    description: '',
                    fileId: newId,
                    isEdit: true,
                },
            ]);
        }
    }, [value, onChange]);

    // Fields to render when item is in edit mode
    const renderEditFields = (item, index) => (
        <>
            <Grid item xs={12} md={2}>
                <CommonAutoComplete
                    value={item.type}
                    parentCallback={(e, val) => updateItem(index, { type: val })}
                    options={ndxData?.SMTTypes}
                    fieldName={t("smtType")}
                    optionLabel="Description"
                    onKeyDown={handleKeyDown}
                />
            </Grid>

            <Grid item xs={12} md={2}>
                <CommonAutoComplete
                    value={item.location}
                    parentCallback={(e, val) => updateItem(index, { location: val })}
                    options={ndxData?.SMTLocation}
                    fieldName={t("smtLocation")}
                    optionLabel="Description"
                    onKeyDown={handleKeyDown}
                />
            </Grid>

            <Grid item xs={12} md={5}>
                <TextField
                    label={t("smtDescription")}
                    name="smtDescription"
                    multiline
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateItem(index, { description: e.target.value })}
                    variant="outlined"
                    fullWidth
                />
            </Grid>

            <Grid item xs={12} md={2}>
                <SingleFileUpload
                    key={item.fileId}
                    onFileChange={(file) => updateItem(index, { photo: file })}
                    name={t("chooseFile")}
                    gridProps={{ xs: 12 }}
                    attachment={item?.photo ?? null}
                />
            </Grid>
        </>
    );

    // Fields to render in display mode (non-edit)
    const renderDisplayFields = (item, index) => (
        <>
            <Grid item xs={12} md={2}>
                <Typography variant="caption" color="textSecondary">
                    {t("Type")}
                </Typography>
                <Typography variant="subtitle1" fontWeight={500}>
                    {item.type?.Description || ""}
                </Typography>
            </Grid>

            <Grid item xs={12} md={2}>
                <Typography variant="caption" color="textSecondary">
                    {t("Location")}
                </Typography>
                <Typography variant="subtitle1" fontWeight={500}>
                    {item.location?.Description || ""}
                </Typography>
            </Grid>

            <Grid item xs={12} md={5}>
                <Typography variant="caption" color="textSecondary">
                    {t("Description")}
                </Typography>
                <Typography variant="subtitle1" fontWeight={500}>
                    {item?.description || ""}
                </Typography>
            </Grid>

            <Grid item xs={12} md={2}>
                <SingleFileUpload
                    key={item.fileId}
                    onFileChange={(file) => updateItem(index, { photo: file })}
                    name={t("chooseFile")}
                    gridProps={{ xs: 12 }}
                    attachment={item?.photo ?? null}
                    hideUploadButton={false} // Only for display mode
                />
            </Grid>
        </>
    );

    return (
        <div ref={ref}>
            {Array.isArray(value) && value.map((item, index) => (
                <Grid container spacing={2} className="mt-10 mb-20" key={`smt-${item.fileId || index}`}>
                    {item.isEdit ? renderEditFields(item, index) : renderDisplayFields(item, index)}

                    {/* Action buttons: edit toggle and remove */}
                    <Grid item xs={12} md={1} container justifyContent="center" alignItems="center">
                        <IconButton onClick={() => toggleEdit(index)}>
                            <FuseSvgIcon size={20}>
                                {item.isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil"}
                            </FuseSvgIcon>
                        </IconButton>
                        <IconButton onClick={() => handleRemove(item.fileId)}>
                            <FuseSvgIcon size={20}>heroicons-solid:trash</FuseSvgIcon>
                        </IconButton>
                    </Grid>
                </Grid>
            ))}

            {/* Add button at the bottom */}
            <Button className="group inline-flex items-center px-4 rounded cursor-pointer" onClick={handleAdd}>
                <FuseSvgIcon size={20}>heroicons-solid:plus-circle</FuseSvgIcon>
                <span className="ml-2 font-medium text-secondary group-hover:underline">
                    {t("add")} {t("smt")}
                </span>
            </Button>
        </div>
    );
});

export default SMTFormComponent;
