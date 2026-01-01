import React, { useState, useRef } from "react";
import { Grid, Button, IconButton } from "@mui/material";
import { Delete, Attachment, Download } from "@mui/icons-material";

const SingleFileUpload = ({
    onFileChange,
    gridProps = {},
    name = "Upload File",
    attachment = null,
    hideUploadButton = true
}) => {
    const [fileObj, setFileObj] = useState(attachment);
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file || !(file.type.startsWith("image/") || file.type.startsWith("video/"))) return;

        const newFile = {
            file,
            preview: URL.createObjectURL(file),
            type: file.type
        };

        setFileObj(newFile);

        if (onFileChange) {
            onFileChange(file);
        }
    };

    const removeFile = () => {
        setFileObj(null);
        if (onFileChange) {
            onFileChange(null);
        }
    };

    const downloadFile = (url) => {
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('target', '_blank');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderPreview = () => {
        if (!fileObj) return null;

        const { preview, fileUrl } = fileObj;
        const src = preview || fileUrl;

        const fileType = fileObj?.file?.type || fileObj?.mimeType || "";

        if (fileType?.startsWith("video/")) {
            return (
                <video
                    src={src}
                    controls
                    style={{
                        width: 100,
                        height: 100,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid lightgray"
                    }}
                />
            );
        }

        return (
            <img
                src={src}
                alt="uploaded"
                style={{
                    width: 100,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid lightgray"
                }}
            />
        );
    };

    return (
        <Grid item {...gridProps}>
            {hideUploadButton && (
                <>
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*,video/*"
                        onChange={handleFileChange}
                        style={{ display: "none" }}
                    />
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => fileInputRef.current.click()}
                        startIcon={<Attachment />}
                    >
                        {name}
                    </Button>
                </>
            )}

            {fileObj && (
                <Grid container spacing={1} sx={{
                    marginTop: hideUploadButton === true ? 2 : 0,
                }}>
                    <Grid item>
                        <div style={{ position: "relative", display: "inline-block" }}>
                            {renderPreview()}

                            {!fileObj.fileKey && (
                                <IconButton
                                    size="small"
                                    onClick={removeFile}
                                    style={{
                                        position: "absolute",
                                        top: 2,
                                        right: 2,
                                        background: "white",
                                    }}
                                >
                                    <Delete fontSize="small" color="error" />
                                </IconButton>
                            )}
                            {fileObj?.fileKey && (
                                <IconButton
                                    size="small"
                                    onClick={() => downloadFile(fileObj?.fileUrl)}
                                    style={{
                                        position: "absolute",
                                        top: 2,
                                        right: 2,
                                        background: "white",
                                    }}
                                >
                                    <Download fontSize="small" color="error" />
                                </IconButton>
                            )}
                        </div>
                    </Grid>
                </Grid>
            )
            }
        </Grid >
    );
};

export default SingleFileUpload;
