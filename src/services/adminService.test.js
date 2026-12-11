import axiosInstance from "./axiosInstance";
import { uploadAvatar } from "./adminService";

jest.mock("./axiosInstance", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe("adminService avatar upload", () => {
  it("sends the selected file once as multipart avatar data", async () => {
    const image = new File(["image"], "avatar.png", { type: "image/png" });
    axiosInstance.post.mockResolvedValue({ data: { message: "Avatar updated." } });

    await uploadAvatar(image);

    const [url, formData] = axiosInstance.post.mock.calls[0];
    expect(url).toContain("/profile/avatar");
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.getAll("avatar")).toEqual([image]);
  });
});
