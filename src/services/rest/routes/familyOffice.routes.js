// routes/familyOfficeRoutes.js
import { Router } from "express";
import multer from "multer";

import { pollJobDetails } from "../controller/familyOfficeDashboard/pollJobDetails.controller.js";
import { familyOfficeDashboard } from "../controller/familyOfficeDashboard/main.js";
import { testTaxAccuracy } from "../controller/familyOfficeDashboard/taxAccuracy.js";

const familyOfficeRoutes = Router();

// Multer config (save uploads to 'uploads/' folder)
const upload = multer({ dest: 'uploads/' });

familyOfficeRoutes.route("/pollJobDetails")
  .post(pollJobDetails);

familyOfficeRoutes.route("/triggerJob")
  .post(
    upload.array('files', 100),  // <<< Multer middleware here
    familyOfficeDashboard                  // <<< Your controller here
  );



familyOfficeRoutes.route('/testTaxAccuracy')
  .post(
    upload.array('files', 100),
    testTaxAccuracy
  );

export { familyOfficeRoutes };
