import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Grid } from "@mui/material";
import {
  GetNcicHistoryByCallId,
  setNcicDataByCallId,
  setNCICTrafficStopSearch,
} from "src/app/main/store/personSlice";
import NCICVehicleSearchForm from "src/app/main/components/NCICVehicleSearchForm/NCICVehicleSearchForm";
import { isEmptyOrNull } from "src/app/main/utils/utils";
import Loader from "src/app/main/SharedComponents/Loader/Loader";

const fw_9 = {
  fontWeight: "900",
  fontSize: "14px",
  paddingBottom: "10px",
};

const fw_7 = {
  fontWeight: "500",
  fontSize: "13px",
};

const fw_8 = {
  fontWeight: "800",
  fontSize: "14px",
};

const IncidentVehicleSearch = ({ saveVehicle, handleCancel, incidentId }) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();

  const VehicleMakeList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList
  );
  const VehicleColorList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList
  );
  const VehicleStyleList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleStyleList
  );
  const VehicleModelsAllList = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.vehicle.VehicleModelsAllList
  );
  const VehicleYearsList = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList
  );
  const NCICTrafficStopSearchData = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.person.NCICTrafficStopSearchData
  );
  const vehicleLoader = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader
  );
  const ncicDataByCallId = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.person.ncicDataByCallId
  );
  const user = useSelector(({ auth }) => auth.user);

  const [ncicVehicleSearchData, setNcicVehicleSearchData] = useState(null);

  //   useEffect(() => {
  //     dispatch(
  //       GetNcicHistoryByCallId(selectedCall.callID, user.data.defaultAgency)
  //     );
  //   }, []);

  useEffect(() => {
    setNcicVehicleSearchData(null);
    if (NCICTrafficStopSearchData !== null) {
      if (NCICTrafficStopSearchData?.parsedResponse !== undefined) {
        switch (NCICTrafficStopSearchData?.searchType) {
          case "VehicleSearchByVin":
            setNcicVehicleSearchData(NCICTrafficStopSearchData?.parsedResponse);
          case "VehicleSearchLicense":
            setNcicVehicleSearchData(NCICTrafficStopSearchData?.parsedResponse);
            break;
          default:
            break;
        }
      }
    }
  }, [NCICTrafficStopSearchData]);

  useEffect(() => {
    if (
      ncicDataByCallId !== undefined &&
      ncicDataByCallId !== null &&
      ncicDataByCallId.length > 0
    ) {
      const searchedData = ncicDataByCallId?.filter(
        (x) =>
          x.searchType === "VehicleSearchLicense" ||
          x.searchType === "VehicleSearchByVin"
      );
      if (searchedData.length > 0) {
        if (searchedData[0]?.parsedResponse !== undefined) {
          setNcicVehicleSearchData(searchedData[0]?.parsedResponse);
        }
      }
    }
  }, [ncicDataByCallId]);

  function extractVehicleFields(data) {
    const result = {};
    const addedAbbs = new Set();

    data.forEach((item) => {
      if (item) {
        if (item?.vehicles && item?.vehicles?.length > 0) {
          item?.vehicles?.forEach((vehicle) => {
            if (vehicle?.fields) {
              vehicle?.fields?.forEach((field) => {
                if (field?.value != null && !addedAbbs.has(field?.abb)) {
                  result[field?.abb] = field?.value;
                  addedAbbs.add(field?.abb);
                }
              });
            }
          });
        }
      }
    });
    return result;
  }

  const onSaveClick = async () => {
    if (
      Array.isArray(ncicVehicleSearchData) &&
      ncicVehicleSearchData.length > 0
    ) {
      const vehicle = extractVehicleFields(ncicVehicleSearchData);
      if (vehicle) {
        let color1, color2;
        const vcoValue = vehicle.VCO?.trim() || "";
        const colorValue = vehicle.COLOR?.trim() || "";
        const source = vcoValue || colorValue;

        if (source) {
          if (source.includes("/")) {
            // If source has two codes separated by '/'
            const [code1, code2] = source.split("/").map((s) => s.trim());
            color1 =
              VehicleColorList.find((opt) => opt.ncicCode?.trim() === code1) ||
              null;
            color2 =
              VehicleColorList.find((opt) => opt.ncicCode?.trim() === code2) ||
              null;
          } else {
            // Only one code present
            color1 =
              VehicleColorList.find((opt) => opt.ncicCode?.trim() === source) ||
              null;
            color2 = null;
          }
        } else {
          // Neither VCO nor COLOR provided a value
          color1 = null;
          color2 = null;
        }

        let make = vehicle?.MAKE
          ? VehicleMakeList?.find(
              (option) => option.makeDesc?.trim() === vehicle?.MAKE?.trim()
            )
          : null;

        let model = vehicle?.MODEL
          ? VehicleModelsAllList?.find(
              (option) => option.ncicCode.trim() === vehicle?.MODEL?.trim()
            )
          : null;

        let style;
        if (vehicle.VST && vehicle?.VST?.trim()) {
          style = VehicleStyleList?.find(
            (option) => option.ncicCode?.trim() === vehicle?.VST?.trim()
          );
        } else if (vehicle?.STYLE && vehicle?.STYLE?.trim()) {
          style = VehicleStyleList?.find(
            (option) => option.ncicCode?.trim() === vehicle?.STYLE?.trim()
          );
        } else {
          style = null;
        }

        let year;
        if (vehicle?.VYR && vehicle?.VYR?.trim()) {
          year = VehicleYearsList?.find(
            (option) => option?.year === parseInt(vehicle?.VYR)
          );
        } else if (vehicle?.YEAR && vehicle?.YEAR?.trim()) {
          year = VehicleYearsList.find(
            (option) => option?.year === parseInt(vehicle?.YEAR)
          );
        } else {
          year = null;
        }

        // Create the Vehicle object safely
        const Vehicle = {
          VehicleID: 0,
          Color1ID: isEmptyOrNull(color1) ? 0 : color1,
          Color2ID: isEmptyOrNull(color2) ? 0 : color2,
          StyleID: isEmptyOrNull(style) ? 0 : style,
          TagNumber: isEmptyOrNull(vehicle?.LIC) ? "" : vehicle?.LIC,
          TagState: isEmptyOrNull(vehicle?.LIS) ? "" : vehicle?.LIS,
          MakeID: isEmptyOrNull(make) ? 0 : make,
          ModelID: isEmptyOrNull(model) ? 0 : model,
          ModelYear: 0,
          VIN: isEmptyOrNull(vehicle?.VIN) ? "" : vehicle?.VIN,
          TagTypeID: 0,
          TagYear: isEmptyOrNull(year) ? 0 : year,
          IsSuspectVehicle: "false",
          Impounded: "false",
          IsRecovered: "false",
          PropertyParentTypeID: "4",
          PropertyLossType: "1",
          ReportID: "0",
        };
        saveVehicle(Vehicle);
      }
    }
    handleClose();
  };

  const handleClose = () => {
    dispatch(setNCICTrafficStopSearch(null));
    handleCancel();
  };

  const handleVehicleSearchDataCancel = () => {
    setNcicVehicleSearchData(null);
    dispatch(setNcicDataByCallId([]));
  };

  return (
    <div style={{ position: "relative" }}>
      <Loader loading={vehicleLoader} />
      <form>
        <Box
          style={{ height: "500px", overflowY: "auto" }}
          sx={{
            border: "1px solid lightgrey",
            borderTop: 0,
            borderRadius: "2px",
            paddingBottom: "50px",
            paddingLeft: "20px",
            paddingRight: "20px",
            paddingTop: "20px",
          }}>
          {ncicVehicleSearchData === null ? (
            <NCICVehicleSearchForm
              onClose={handleClose}
              callId={0}
              incidentId={incidentId}
            />
          ) : (
            <>
              {ncicVehicleSearchData?.map((response, index) => (
                <React.Fragment key={index}>
                  {response !== null && (
                    <>
                      {/* Vehicle Parsing UI */}
                      {response.vehicles !== undefined &&
                        response.vehicles.length > 0 && (
                          <Box
                            component="fieldset"
                            style={{ height: "400px", overflowY: "auto" }}
                            sx={{
                              border: "1px solid #ccc",
                              borderRadius: "8px",
                              padding: "18px",
                              overflowY: "auto",
                              boxSizing: "border-box",
                            }}>
                            <legend
                              style={{ padding: "0 10px", fontSize: "1.3rem" }}>
                              {t("parsedResponse")}
                            </legend>
                            <div
                              style={{
                                paddingBottom: "10px",
                                overflow: "auto",
                              }}>
                              {response.vehicles.map((item, idx) => (
                                <React.Fragment key={idx}>
                                  <label style={fw_9}>{item.type} :</label>
                                  <Grid
                                    container
                                    spacing={1}
                                    style={{ fontSize: "1.15rem" }}>
                                    {item.fields.map((x, fieldIdx) => (
                                      <Grid
                                        item
                                        xs={6}
                                        style={fw_8}
                                        key={fieldIdx}>
                                        {x.title}:{" "}
                                        <span style={fw_7}>{x.value}</span>
                                      </Grid>
                                    ))}
                                  </Grid>
                                  <br />
                                </React.Fragment>
                              ))}
                            </div>
                          </Box>
                        )}
                      <br />
                    </>
                  )}
                </React.Fragment>
              ))}
            </>
          )}
        </Box>
        {ncicVehicleSearchData !== null && (
          <Grid container spacing={1} className="mb-4">
            <Grid
              item
              xs={12}
              sm={12}
              md={12}
              lg={12}
              xl={12}
              className="float-right mt-4 ">
              <div className="float-right">
                <Button
                  color="secondary"
                  onClick={onSaveClick}
                  autoFocus
                  variant="contained"
                  className="m-4 dialogButtonCls">
                  {t("save")}
                </Button>
                <Button
                  onClick={handleVehicleSearchDataCancel}
                  className="m-4 dialogButtonCls"
                  color="primary"
                  variant="contained">
                  {t("cancel")}
                </Button>
              </div>
            </Grid>
          </Grid>
        )}
      </form>
    </div>
  );
};

export default IncidentVehicleSearch;
