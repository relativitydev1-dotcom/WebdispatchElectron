import React from "react";
import { Grid } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import UserRecentEntities from "../UserRecentEntities/UserRecentEntities";

const RecentEntitiesComponent = ({ recentGridWidth, RecentVehicleUsedEntities, handleOnSelect }) => {
  return (
    <Grid
      item
      xs={12}
      sm={recentGridWidth}
      md={recentGridWidth}
      lg={recentGridWidth}
      xl={recentGridWidth}
    >
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="UserRecentEntities_Vehicle" />
        )}
        onReset={() => {}}
      >
        <UserRecentEntities
          vehicle={RecentVehicleUsedEntities}
          vehicleSelected={handleOnSelect}
        />
      </ErrorBoundary>
    </Grid>
  );
};

export default RecentEntitiesComponent; 