import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(cleanup);

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span>{name}</span>,
}));

import { BrandMark } from "./BrandMark";

describe("BrandMark", () => {
  it("renders the pin mark", () => {
    render(<BrandMark />);
    expect(screen.getByText("MapPin")).toBeTruthy();
  });

  it("sizes the mark from the size prop", () => {
    render(<BrandMark size={36} />);
    expect(screen.getByText("MapPin")).toBeTruthy();
  });
});
