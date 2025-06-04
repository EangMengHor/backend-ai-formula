const API_ENDPOINT = {
  CORE: {
    BASE_PATH: "/api/core",
  },
  FAMILY_OFFICE: {
    BASE_PATH: "/api/familyOffice",
  },
  WORKFLOW_DASHBOARD: {
    BASE_PATH: "/api/workflowDashboard",
  },
  PERSONAL_KNOWLEDGE: {
    BASE_PATH: "/api/personalKnowledge",
    READ_COLLECTION_BY_ID: "/collection/:userId",
  },
  PERSONAL_PROFILE: {
    BASE_PATH: "/api/personalProfile",
  },
  USER_SAVED_WORKFLOW: {
    BASE_PATH: "/api/userSavedWorkflow",
  },
  PERSONAL_PROFILE_ON: {
    BASE_PATH: "/api/personalProfileOn",
  },
  CHAT_SESSION_HISTORY: {
    BASE_PATH: "/api/chatSessionHistory",
  },
  RAPID_API_NEWS: {
    BASE_PATH: "/api/rapidApiNews",
  },
};

export default API_ENDPOINT;
