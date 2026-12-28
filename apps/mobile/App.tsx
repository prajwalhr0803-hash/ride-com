import { StyleSheet, View } from "react-native";
import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LoginView } from "./src/components/LoginView";
import { RideSetupView } from "./src/components/RideSetupView";
import { MainView } from "./src/components/MainView";
import { ProfileView } from "./src/components/ProfileView";
import { useApp } from "./src/app/useApp";

export default function App() {
  const {
    session,
    persistedSession,
    rideId,
    busy,
    error,
    latestPoint,
    route,
    tracking,
    handleLocate,
    handleSos,
    handlePullover,
    handleDownloadOffline,
    handleAddStop,
    actionStatus,
    packStatus,
    queueCount,
    promptAsync,
    ready,
    handleLogout,
    handleCreateRide,
    handleJoinRide,
    startRideTracking,
    setPersistedSession,
    sosEvent,
  } = useApp();
  const [viewingProfile, setViewingProfile] = useState(false);

  // Auto-start location tracking when a ride begins so riders don't need to
  // tap "Start tracking" manually.
  useEffect(() => {
    if (rideId && !tracking) {
      startRideTracking();
    }
  }, [rideId, tracking, startRideTracking]);

  return (
    <SafeAreaProvider>
      {!session && (
        <View style={styles.screen}>
          <StatusBar style="light" />
          <LoginView
            onGoogleLogin={() => void promptAsync()}
            googleReady={ready}
            busy={busy}
            error={error}
          />
        </View>
      )}
      {viewingProfile && (
        <View style={styles.screen}>
          <StatusBar style="light" />
          <ProfileView
            userName={persistedSession?.userName ?? session?.user.name ?? ""}
            email={persistedSession?.email ?? null}
            pictureUrl={persistedSession?.pictureUrl ?? null}
            bloodGroup={persistedSession?.bloodGroup ?? null}
            onSaveProfile={(updates) => {
              if (updates.bloodGroup !== undefined && persistedSession) {
                setPersistedSession({
                  ...persistedSession,
                  bloodGroup: updates.bloodGroup,
                });
              }
            }}
            onLogout={() => {
              handleLogout();
              setViewingProfile(false);
            }}
          />
        </View>
      )}
      {!viewingProfile && session && !rideId && (
        <View style={styles.screen}>
          <StatusBar style="light" />
          <RideSetupView
            userName={session.user.name}
            onCreateRide={handleCreateRide}
            onJoinRide={handleJoinRide}
            busy={busy}
            error={error}
          />
        </View>
      )}
      {session && rideId && (
        <MainView
          accessToken={process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? ""}
          position={latestPoint}
          session={session}
          rideId={rideId}
          latestPoint={latestPoint}
          route={route}
          onLocate={handleLocate}
          onSos={handleSos}
          onPullover={handlePullover}
          onDownloadOffline={handleDownloadOffline}
          onAddStop={handleAddStop}
          error={error}
          actionStatus={actionStatus}
          packStatus={packStatus}
          queueCount={queueCount}
          sosEvent={sosEvent}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0e1013" },
});
