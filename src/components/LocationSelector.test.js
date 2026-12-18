import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import LocationSelector from "./LocationSelector";

describe("LocationSelector", () => {
  it("clears the city when a new country is selected", () => {
    const onChange = jest.fn();

    render(
      <LocationSelector
        country="Kenya"
        city="Nairobi"
        onChange={onChange}
      />
    );

    fireEvent.mouseDown(screen.getAllByRole("combobox")[0]);
    fireEvent.click(screen.getByRole("option", { name: "Uganda" }));

    expect(onChange).toHaveBeenNthCalledWith(1, "country", "Uganda");
    expect(onChange).toHaveBeenNthCalledWith(2, "city", "");
  });

  it("offers cities belonging to the selected country", () => {
    render(
      <LocationSelector
        country="Kenya"
        city=""
        onChange={jest.fn()}
      />
    );

    fireEvent.mouseDown(screen.getAllByRole("combobox")[1]);

    expect(screen.getByRole("option", { name: "Nairobi" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Kampala" })).not.toBeInTheDocument();
  });

  it("filters country options with the menu search field", () => {
    render(
      <LocationSelector
        country=""
        city=""
        onChange={jest.fn()}
      />
    );

    fireEvent.mouseDown(screen.getAllByRole("combobox")[0]);
    fireEvent.change(screen.getByRole("textbox", {
      name: "Search countries",
    }), {
      target: { value: "uga" },
    });

    expect(screen.getByRole("option", { name: "Uganda" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Kenya" })).not.toBeInTheDocument();
  });

  it("filters city options with the menu search field", () => {
    render(
      <LocationSelector
        country="Kenya"
        city=""
        onChange={jest.fn()}
      />
    );

    fireEvent.mouseDown(screen.getAllByRole("combobox")[1]);
    fireEvent.change(screen.getByRole("textbox", {
      name: "Search cities",
    }), {
      target: { value: "nai" },
    });

    expect(screen.getByRole("option", { name: "Nairobi" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Mombasa" })).not.toBeInTheDocument();
  });

  it("closes the menu when clicking outside", () => {
    render(
      <LocationSelector
        country=""
        city=""
        onChange={jest.fn()}
      />
    );

    fireEvent.mouseDown(screen.getAllByRole("combobox")[0]);
    expect(screen.getByRole("listbox", { name: "Country" })).toBeInTheDocument();

    const backdrop = document.querySelector(".MuiBackdrop-root");
    expect(backdrop).toBeTruthy();
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    expect(screen.queryByRole("listbox", { name: "Country" })).not.toBeInTheDocument();
  });
});
