import { StyleSheet, View } from "react-native";
import { useState } from "react";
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
    handleToggleTracking,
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
    setPersistedSession,
  } = useApp();
  const [viewingProfile, setViewingProfile] = useState(false);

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
          route={route}
          tracking={tracking}
          onLocate={handleLocate}
          onToggleTracking={handleToggleTracking}
          onSos={handleSos}
          onPullover={handlePullover}
          onDownloadOffline={handleDownloadOffline}
          onAddStop={handleAddStop}
          error={error}
          actionStatus={actionStatus}
          packStatus={packStatus}
          queueCount={queueCount}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0e1013" },
});
