import React from "react";
import { Grid } from "@mui/material";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

export default function DisplayIncidentProperty(props) {
    const isPdfView = props?.isPdfView ?? false;
    const element = props?.element ?? null;
    const { t } = useTranslation("languageConfig");
    const brands = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incidentProperty.brands);
    const farmEquipmentBrands = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.farmEquipmentBrands);
    const vehicleMake = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.vehicleMake);
    const gunMakesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.gunMakesList);

    const getBrand = (brand, category) => {
        if (brand) {
            if (category === "Farm Equipment") {
                let farmBrand = farmEquipmentBrands.find((x) => x.FacetValue === brand);
                if (farmBrand === undefined) {
                    return brand;
                } else {
                    return farmBrand?.Definition;
                }
            } else if (category === "Firearms") {
                let gunBrand = gunMakesList.find((x) => x.FacetValue === brand);
                if (gunBrand === undefined) {
                    return brand;
                } else {
                    return gunBrand?.Definition;
                }
            } else if (category === "Automobiles") {
                let vehicleBrand = vehicleMake.find((x) => x.FacetValue === brand);
                if (vehicleBrand === undefined) {
                    return brand;
                } else {
                    return vehicleBrand?.Definition;
                }
            } else {
                let brandSet = brands.find(x => x.Code === brand);
                if (brandSet === undefined) {
                    return brand;
                } else {
                    return brandSet?.Description;
                }
            }
        }
    }

    return (
        // Check for PDF view Also
        <Grid
            item xs={12} sm={12} md={12} lg={12} xl={12}
            style={{
                fontSize: '1.15rem',
                padding: isPdfView ? '0px 10px 15px' : '0px',
                marginTop: isPdfView ? "10px" : "0px"
            }}
            key={props.index}
        >
            {/* Content Section */}
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                {element?.involvementLossType?.name ? (
                    <span className={isPdfView ? "text-14 font-semibold uppercase-text" : "callType"}>
                        {element.involvementLossType.name}
                    </span>
                ) : "-"}
                <hr style={{ border: '1px solid #00000063', marginTop: isPdfView ? "32px" : "0px" }} />
                <br />
            </Grid>
            <Grid container spacing={isPdfView ? 0 : 2} style={{ display: 'flex', padding: isPdfView ? '0px' : '15px' }}>
                <Grid item xs={12} sm={8} md={8} lg={8} xl={8} style={{ padding: '0px' }}>
                    {element?.category?.PropertyCategory && (
                        <>
                            <span className="email">{element.category.PropertyCategory}</span>
                            <br />
                        </>
                    )}
                    {element?.model && (
                        <>
                            <span className="email">{element.model}</span>
                            <br />
                        </>
                    )}
                    {element?.brand && (
                        <>
                            <span className="email">{`${t("brandLabel")} - ${getBrand(element.brand, element.category?.PropertyCategory)}`}</span>
                            <br />
                        </>
                    )}
                </Grid>
                <Grid item xs={12} sm={4} md={4} lg={4} xl={4} style={{ padding: '0px' }}>
                    {element?.quantity && (
                        <>
                            <span className="email">{`${t("quantity")} - ${element.quantity}`}</span>
                            <br />
                        </>
                    )}
                    {element?.serialNumber && (
                        <>
                            <span className="email">{`${t("serialNumber")} - ${element.serialNumber}`}</span>
                            <br />
                        </>
                    )}
                </Grid>
            </Grid >
        </Grid >
    );
}