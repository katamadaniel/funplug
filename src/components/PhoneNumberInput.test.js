import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import PhoneNumberInput from "./PhoneNumberInput";
import {
  normalizePhoneNumber,
  getNationalPhoneNumber,
} from "../utils/phoneUtils";

describe("PhoneNumberInput", () => {
  it("shows the selected country's calling code", () => {
    render(
      <PhoneNumberInput
        country="Kenya"
        value=""
        onChange={jest.fn()}
      />
    );

    expect(screen.getByText("+254")).toBeInTheDocument();
  });

  it("returns the national number to the parent", () => {
    const onChange = jest.fn();
    render(
      <PhoneNumberInput
        country="Uganda"
        value=""
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Phone Number" }), {
      target: { value: "0700123456" },
    });

    expect(onChange).toHaveBeenCalledWith("0700123456");
  });

  it("normalizes Kenyan local and international numbers", () => {
    expect(normalizePhoneNumber("0712345678", "Kenya")).toBe("+254712345678");
    expect(normalizePhoneNumber("+254712345678", "Kenya")).toBe("+254712345678");
    expect(getNationalPhoneNumber("+254712345678", "Kenya")).toBe("712345678");
  });
});
