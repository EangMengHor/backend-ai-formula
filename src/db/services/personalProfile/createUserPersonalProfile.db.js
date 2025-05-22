import { getSupabaseClient } from "../../connectdb.db.js";

export async function createUserPersonalProfile(userData) {
  try {
    const supabaseClient = await getSupabaseClient();

    // Format data for database insertion
    const profileData = {
      userid: userData.userId,
      fullname: userData.fullName || "",
      entityname: userData.entityName || "",
      geographicresidency: userData.geographicResidency || "",
      jurisdictions: userData.jurisdictions || [],
      preferredassetclasses: userData.preferredAssetClasses || [],
      esgpreferences: userData.esgPreferences || [],
      liquidityhorizon: userData.liquidityHorizon || "",
      risktolerance: userData.riskTolerance || "",
      securities: userData.securities || [],
      positionmetrics: userData.positionMetrics || {
        unrealizedGains: 0,
        beta: 0,
        sharpeRatio: 0,
        sortinoRatio: 0,
      },
      portfoliometrics: userData.portfolioMetrics || {
        var: 0,
        cvar: 0,
        maxDrawdown: 0,
        esgWeightedBeta: 0,
      },
      transactions: userData.transactions || [],
      strategicallocation: userData.strategicAllocation || {},
      actualallocation: userData.actualAllocation || {},
      privateequitycommitments: userData.privateEquityCommitments || [],
      jurisdictionalexposure: userData.jurisdictionalExposure || [],
      taxoptimizationstrategies: userData.taxOptimizationStrategies || [],
      crossborderconstraints: userData.crossBorderConstraints || [],
      optimizationgoals: userData.optimizationGoals || [],
      constraints: userData.constraints || {
        liquidity: 0,
        exposureLimits: {
          singleSecurity: "",
          singleSector: "",
          internationalMarkets: "",
          alternativeInvestments: "",
        },
        drawdownCeilings: 0,
      },
    };

    // Check if profile already exists for this user
    const { data: existingProfile, error: fetchError } = await supabaseClient
      .from("personalprofile")
      .select("id")
      .eq("userid", userData.userId)
      .single();

    if (existingProfile) {
      console.log("Profile already exists for this user");
      return { ...existingProfile, isNew: false };
    }

    // Create new profile
    const { data, error } = await supabaseClient
      .from("personalprofile")
      .insert(profileData)
      .select()
      .single();

    if (error) {
      console.error("Error creating personal profile:", error);
      throw new Error("Failed to create personal profile");
    }

    const { data: userUpdateData, error: updateError } = await supabaseClient
      .from("users")
      .update({
        isPersonalProfileCompleted: true,
      })
      .eq("id", userData.userId);

    if (updateError) {
      console.error("Error updating user data:", updateError);
      throw new Error("Failed to update user data");
    }

    const result = { ...data, isNew: true };

    console.log(result);

    return result;
  } catch (error) {
    console.error("Error in createUserPersonalProfile:", error);
    throw error;
  }
}
