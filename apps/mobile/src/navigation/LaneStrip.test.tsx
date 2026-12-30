import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("../components/Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import { LaneStrip } from "./LaneStrip";
import type { LaneArrow } from "./navHelpers";

const lanes: LaneArrow[] = ["straight", "left", "right", "merge"];

describe("LaneStrip", () => {
  it("renders one lane arrow per lane", () => {
    render(<LaneStrip lanes={lanes} />);
    expect(screen.getAllByText("Straight").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Left").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Right").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Merge").length).toBeGreaterThanOrEqual(1);
  });

  it("renders empty when no lanes", () => {
    render(<LaneStrip lanes={[]} />);
    expect(screen.queryByText("Straight")).toBeNull();
    expect(screen.queryByText("Left")).toBeNull();
  });
});
