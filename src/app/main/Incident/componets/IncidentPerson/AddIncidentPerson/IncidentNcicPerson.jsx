import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { Button, Grid } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { useDispatch, useSelector } from "react-redux";
import NCICPersonSearchForm from "src/app/main/components/NcicPersonSearchForm/NcicPersonSearchForm";
import { Box } from "@mui/system";
import Loader from "src/app/main/SharedComponents/Loader/Loader";
import {
  GetNcicHistoryByIncidentId,
  setNcicDataByCallId,
  setNcicPersonTimer,
  setNCICTrafficStopSearch,
} from "src/app/main/store/personSlice";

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

const IncidentNcicPerson = ({ handleCancel, onSave, incidentId }) => {
  const { t } = useTranslation("languageConfig");
  const dispatch = useDispatch();
  const user = useSelector(({ auth }) => auth.user);

  const { control, handleSubmit } = useForm({ mode: "onChange" });

  const [personSearchData, setPersonSearchData] = useState(null);

  const personLoader = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.personLoader
  );
  const NCICTrafficStopSearchData = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.person.NCICTrafficStopSearchData
  );
  const ncicPersonTimer = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.person.ncicPersonTimer
  );
  const ncicDataByCallId = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.person.ncicDataByCallId
  );

  const handlePersonSearchDataCancel = () => {
    setPersonSearchData(null);
    dispatch(setNcicDataByCallId([]));
  };

  const handleClose = () => {
    setPersonSearchData(null);
    dispatch(setNCICTrafficStopSearch(null));
  };

  useEffect(() => {
    if (ncicPersonTimer) {
      const timer = setTimeout(() => {
        if (NCICTrafficStopSearchData === null) {
          handleCancel();
        }
        dispatch(setNcicPersonTimer(false));
      }, 10000);

      if (NCICTrafficStopSearchData !== null) {
        return () => clearTimeout(timer);
      }
    }
  }, [ncicPersonTimer, NCICTrafficStopSearchData, dispatch]);

  useEffect(() => {
    dispatch(GetNcicHistoryByIncidentId(incidentId, user.data.defaultAgency));
  }, []);

  useEffect(() => {
    if (ncicDataByCallId?.length > 0) {
      const searchedData = ncicDataByCallId.filter(
        (x) =>
          x.searchType === "PersonSearchByName" ||
          x.searchType === "PersonSearchByDL"
      );
      if (
        searchedData.length > 0 &&
        searchedData[0].parsedResponse !== undefined
      ) {
        setPersonSearchData(searchedData[0].parsedResponse);
      }
    }
  }, [ncicDataByCallId]);

  useEffect(() => {
    setPersonSearchData(null);
    if (NCICTrafficStopSearchData?.parsedResponse) {
      switch (NCICTrafficStopSearchData.searchType) {
        case "PersonSearchByName":
        case "PersonSearchByDL":
          setPersonSearchData(NCICTrafficStopSearchData.parsedResponse);
          break;
        default:
          break;
      }
    }
  }, [NCICTrafficStopSearchData]);

  function parseAddress(address) {
    address = address.trim().replace(/\s+/g, " ");
    const addressPattern =
      /^(\d+)\s+(.*?)\s+(\w+)\s+(\w+)\s+(\w{2})\s+(\d{5})(?:-\d{4})?$/;
    const match = address.match(addressPattern);
    if (match) {
      const [, streetNumber, streetName, city, county, state, zip] = match;
      return { streetNumber, streetName, city, county, state, zip };
    }
    return null;
  }

  function extractFields(data) {
    const result = {};
    const addedAbbs = new Set();
    data.forEach((item) => {
      if (item?.persons?.length > 0) {
        item.persons.forEach((person) => {
          person.fields?.forEach((field) => {
            if (field.value != null && !addedAbbs.has(field.abb)) {
              result[field.abb] = field.value;
              addedAbbs.add(field.abb);
            }
          });
        });
      }
    });
    return result;
  }

  const onSubmit = async () => {
    if (Array.isArray(personSearchData) && personSearchData.length > 0) {
      const person = extractFields(personSearchData);
      let address;
      if (person.ADD ?? person.ADDRESS) {
        address = await parseAddress(person.ADD ?? person.ADDRESS);
      }
      if (person) {
        onSave(person, address);
      }
    }
    handleClose();
  };

  return (
    <div style={{ position: "relative" }}>
      <Loader loading={personLoader} />
      <form>
        <Box
          style={{ height: "450px", overflowY: "auto" }}
          sx={{
            border: "1px solid lightgrey",
            borderTop: 0,
            borderRadius: "2px",
            padding: "0 20px",
          }}>
          {personSearchData === null && (
            <ErrorBoundary
              FallbackComponent={(props) => (
                <ErrorPage {...props} componentName="NCICPersonSearchForm" />
              )}>
              <NCICPersonSearchForm
                callId={0}
                incidentId={incidentId}
                handleCancel={handlePersonSearchDataCancel}
              />
            </ErrorBoundary>
          )}
          {personSearchData !== null && (
            <>
              {personSearchData.map(
                (response, index) =>
                  response && (
                    <Box
                      key={index}
                      component="fieldset"
                      style={{ height: "400px", overflowY: "auto" }}
                      sx={{
                        border: "1px solid #ccc",
                        borderRadius: "8px",
                        padding: "16px",
                        boxSizing: "border-box",
                      }}>
                      <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
                        {t("parsedResponse")}
                      </legend>
                      <div style={{ paddingBottom: "10px" }}>
                        {response.persons?.map((item, idx) => (
                          <div key={idx}>
                            <label style={fw_9}>{item.type} :</label>
                            <Grid
                              container
                              spacing={1}
                              style={{ fontSize: "1.15rem" }}>
                              {item.fields.map((x, i) => (
                                <Grid item xs={6} style={fw_8} key={i}>
                                  {x.title}: <span style={fw_7}>{x.value}</span>
                                </Grid>
                              ))}
                            </Grid>
                            <br />
                          </div>
                        ))}
                      </div>
                    </Box>
                  )
              )}
            </>
          )}
        </Box>
        {personSearchData !== null && (
          <Grid container spacing={1} className="mb-4">
            <Grid item xs={12} className="float-right mt-4">
              <div className="float-right">
                <Button
                  onClick={handleSubmit(onSubmit)}
                  color="secondary"
                  className="m-4"
                  autoFocus
                  variant="contained">
                  {t("save")}
                </Button>
                <Button
                  onClick={handlePersonSearchDataCancel}
                  className="m-4"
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

export default IncidentNcicPerson;
