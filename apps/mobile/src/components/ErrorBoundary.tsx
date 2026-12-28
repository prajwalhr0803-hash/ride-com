import { Component, ReactNode, ErrorInfo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, spacing } from "../design/styles";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Catches render errors in child components (e.g. Mapbox native map
 *  failing on incompatible GPU drivers) and shows a fallback UI instead of
 *  crashing the whole screen. */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(_error: Error): ErrorBoundaryState {
    void _error;
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    void _error;
    void _errorInfo;
    console.error("ErrorBoundary caught:", _errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.fallbackText}>
            {typeof this.props.fallback === "string"
              ? this.props.fallback
              : "Map view unavailable on this device."}
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    backgroundColor: colors.background,
  },
  fallbackText: {
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 20,
    fontSize: fontSizes.base,
  },
});
