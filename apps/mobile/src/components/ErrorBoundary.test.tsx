import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  StyleSheet: { create: (styles: unknown) => styles },
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

import { ErrorBoundary } from "./ErrorBoundary";

describe("ErrorBoundary", () => {
  it("renders children normally when no error occurs", () => {
    render(
      <ErrorBoundary fallback="Error">
        <span>hello</span>
      </ErrorBoundary>,
    );
    expect(screen.getByText("hello")).toBeTruthy();
    expect(screen.queryByText("Error")).toBeNull();
  });

  it("shows fallback text when a child throws during render", () => {
    function ThrowingChild(): ReactNode {
      throw new Error("boom");
    }
    render(
      <ErrorBoundary fallback="Map unavailable">
        <ThrowingChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Map unavailable")).toBeTruthy();
  });
});
