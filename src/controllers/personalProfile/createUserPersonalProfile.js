import { createUserPersonalProfile } from "../../db/services/personalProfile/createUserPersonalProfile.db.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function createUserPersonalProfileController(req, res) {
  try {
    const userData = req.body;

    // Validate required fields
    if (!userData.userId) {
      return res
        .status(400)
        .json(new apiError(400, "Bad Request", "userId is required"));
    }

    // Create or update the profile
    const result = await createUserPersonalProfile(userData);

    // Return success response
    const message = result.isNew
      ? "Personal profile created successfully"
      : "Personal profile updated successfully";

    return res.status(201).json(new apiResponse(201, result, message));
  } catch (error) {
    console.error("Error in createUserPersonalProfileController:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
